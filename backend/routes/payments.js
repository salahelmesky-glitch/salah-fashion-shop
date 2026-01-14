const express = require('express');
const router = express.Router();
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const { protect } = require('../middleware/auth');
const Order = require('../models/Order');
const Payment = require('../models/Payment');

// @route   POST /api/payments/create-intent
// @desc    Create a Stripe payment intent
// @access  Private
router.post('/create-intent', protect, async (req, res) => {
    try {
        const { orderId } = req.body;

        const order = await Order.findById(orderId);

        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Order not found',
            });
        }

        // Check ownership
        if (order.user.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized',
            });
        }

        // Check if already paid
        if (order.paymentStatus === 'paid') {
            return res.status(400).json({
                success: false,
                message: 'Order is already paid',
            });
        }

        // Create payment intent
        const paymentIntent = await stripe.paymentIntents.create({
            amount: Math.round(order.totalAmount * 100), // Stripe expects cents
            currency: 'usd',
            metadata: {
                orderId: order._id.toString(),
                userId: req.user._id.toString(),
                orderNumber: order.orderNumber,
            },
        });

        // Create payment record
        await Payment.create({
            order: order._id,
            user: req.user._id,
            amount: order.totalAmount,
            method: 'card',
            stripePaymentIntentId: paymentIntent.id,
            status: 'pending',
        });

        res.json({
            success: true,
            data: {
                clientSecret: paymentIntent.client_secret,
                paymentIntentId: paymentIntent.id,
            },
        });
    } catch (error) {
        console.error('Create payment intent error:', error);
        res.status(500).json({
            success: false,
            message: 'Error creating payment intent',
            error: error.message,
        });
    }
});

// @route   POST /api/payments/confirm
// @desc    Confirm a payment
// @access  Private
router.post('/confirm', protect, async (req, res) => {
    try {
        const { paymentIntentId, orderId } = req.body;

        // Verify payment with Stripe
        const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);

        if (paymentIntent.status !== 'succeeded') {
            return res.status(400).json({
                success: false,
                message: 'Payment not successful',
                status: paymentIntent.status,
            });
        }

        // Update order
        const order = await Order.findByIdAndUpdate(
            orderId,
            {
                paymentStatus: 'paid',
                status: 'confirmed',
                paymentId: paymentIntentId,
            },
            { new: true }
        );

        // Update payment record
        const payment = await Payment.findOneAndUpdate(
            { stripePaymentIntentId: paymentIntentId },
            {
                status: 'succeeded',
                stripeChargeId: paymentIntent.latest_charge,
                cardLast4: paymentIntent.payment_method_types?.[0] === 'card'
                    ? paymentIntent.charges?.data?.[0]?.payment_method_details?.card?.last4
                    : null,
                cardBrand: paymentIntent.charges?.data?.[0]?.payment_method_details?.card?.brand,
            },
            { new: true }
        );

        res.json({
            success: true,
            message: 'Payment confirmed successfully',
            data: {
                order,
                payment,
            },
        });
    } catch (error) {
        console.error('Confirm payment error:', error);
        res.status(500).json({
            success: false,
            message: 'Error confirming payment',
            error: error.message,
        });
    }
});

// @route   GET /api/payments/history
// @desc    Get user's payment history
// @access  Private
router.get('/history', protect, async (req, res) => {
    try {
        const { page = 1, limit = 10 } = req.query;
        const skip = (Number(page) - 1) * Number(limit);

        const payments = await Payment.find({ user: req.user._id })
            .populate('order', 'orderNumber totalAmount status')
            .sort('-createdAt')
            .skip(skip)
            .limit(Number(limit));

        const total = await Payment.countDocuments({ user: req.user._id });

        res.json({
            success: true,
            data: {
                payments,
                pagination: {
                    currentPage: Number(page),
                    totalPages: Math.ceil(total / Number(limit)),
                    totalPayments: total,
                },
            },
        });
    } catch (error) {
        console.error('Get payment history error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching payment history',
            error: error.message,
        });
    }
});

// @route   GET /api/payments/invoice/:id
// @desc    Get invoice for a payment
// @access  Private
router.get('/invoice/:id', protect, async (req, res) => {
    try {
        const payment = await Payment.findById(req.params.id)
            .populate({
                path: 'order',
                populate: {
                    path: 'items.product',
                    select: 'name images',
                },
            })
            .populate('user', 'name email');

        if (!payment) {
            return res.status(404).json({
                success: false,
                message: 'Payment not found',
            });
        }

        // Check ownership
        if (payment.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to view this invoice',
            });
        }

        res.json({
            success: true,
            data: {
                invoice: {
                    invoiceNumber: payment.invoiceNumber,
                    date: payment.createdAt,
                    customer: {
                        name: payment.user.name,
                        email: payment.user.email,
                    },
                    order: payment.order,
                    amount: payment.amount,
                    status: payment.status,
                    paymentMethod: payment.method,
                    cardLast4: payment.cardLast4,
                    cardBrand: payment.cardBrand,
                },
            },
        });
    } catch (error) {
        console.error('Get invoice error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching invoice',
            error: error.message,
        });
    }
});

// @route   POST /api/payments/webhook
// @desc    Handle Stripe webhook
// @access  Public (Stripe signature verified)
router.post('/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
    const sig = req.headers['stripe-signature'];

    let event;

    try {
        event = stripe.webhooks.constructEvent(
            req.body,
            sig,
            process.env.STRIPE_WEBHOOK_SECRET
        );
    } catch (err) {
        console.error('Webhook signature verification failed:', err.message);
        return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    // Handle the event
    switch (event.type) {
        case 'payment_intent.succeeded':
            const paymentIntent = event.data.object;
            console.log('Payment succeeded:', paymentIntent.id);

            // Update payment and order
            await Payment.findOneAndUpdate(
                { stripePaymentIntentId: paymentIntent.id },
                { status: 'succeeded' }
            );

            if (paymentIntent.metadata.orderId) {
                await Order.findByIdAndUpdate(paymentIntent.metadata.orderId, {
                    paymentStatus: 'paid',
                    status: 'confirmed',
                });
            }
            break;

        case 'payment_intent.payment_failed':
            const failedPayment = event.data.object;
            console.log('Payment failed:', failedPayment.id);

            await Payment.findOneAndUpdate(
                { stripePaymentIntentId: failedPayment.id },
                {
                    status: 'failed',
                    errorMessage: failedPayment.last_payment_error?.message,
                }
            );
            break;

        default:
            console.log(`Unhandled event type ${event.type}`);
    }

    res.json({ received: true });
});

module.exports = router;
