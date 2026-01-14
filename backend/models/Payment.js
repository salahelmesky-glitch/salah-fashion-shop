const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
    order: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Order',
        required: true,
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    amount: {
        type: Number,
        required: true,
    },
    currency: {
        type: String,
        default: 'usd',
    },
    method: {
        type: String,
        enum: ['card', 'paypal', 'cod'],
        required: true,
    },
    stripePaymentIntentId: {
        type: String,
    },
    stripeChargeId: {
        type: String,
    },
    status: {
        type: String,
        enum: ['pending', 'processing', 'succeeded', 'failed', 'refunded', 'cancelled'],
        default: 'pending',
    },
    cardLast4: {
        type: String,
    },
    cardBrand: {
        type: String,
    },
    invoiceNumber: {
        type: String,
        unique: true,
    },
    invoiceUrl: {
        type: String,
    },
    refundedAmount: {
        type: Number,
        default: 0,
    },
    refundReason: {
        type: String,
    },
    metadata: {
        type: Map,
        of: String,
    },
    errorMessage: {
        type: String,
    },
}, {
    timestamps: true,
});

// Generate invoice number
paymentSchema.pre('save', async function (next) {
    if (this.isNew && !this.invoiceNumber) {
        const date = new Date();
        const year = date.getFullYear();
        const month = (date.getMonth() + 1).toString().padStart(2, '0');
        const random = Math.floor(Math.random() * 100000).toString().padStart(5, '0');
        this.invoiceNumber = `INV-${year}${month}-${random}`;
    }
    next();
});

// Index for faster queries
paymentSchema.index({ order: 1 });
paymentSchema.index({ user: 1, createdAt: -1 });
paymentSchema.index({ status: 1 });
paymentSchema.index({ stripePaymentIntentId: 1 });

const Payment = mongoose.model('Payment', paymentSchema);

module.exports = Payment;
