const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const User = require('../models/User');
const Product = require('../models/Product');
const Order = require('../models/Order');
const Payment = require('../models/Payment');

// @route   GET /api/admin/dashboard
// @desc    Get dashboard statistics
// @access  Private/Admin
router.get('/dashboard', protect, authorize('admin'), async (req, res) => {
    try {
        const today = new Date();
        const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);

        const totalUsers = await User.countDocuments({ role: 'user' });
        const totalProducts = await Product.countDocuments();
        const totalOrders = await Order.countDocuments();

        const monthlyRevenue = await Order.aggregate([
            { $match: { createdAt: { $gte: startOfMonth }, paymentStatus: 'paid' } },
            { $group: { _id: null, total: { $sum: '$totalAmount' }, count: { $sum: 1 } } },
        ]);

        const recentOrders = await Order.find()
            .populate('user', 'name email')
            .sort('-createdAt')
            .limit(10);

        const lowStockProducts = await Product.find({ totalStock: { $lte: 10 } })
            .select('name totalStock images')
            .limit(10);

        const topProducts = await Product.find()
            .sort('-soldCount')
            .limit(5)
            .select('name soldCount price images');

        res.json({
            success: true,
            data: {
                stats: { totalUsers, totalProducts, totalOrders, monthlyRevenue: monthlyRevenue[0]?.total || 0 },
                recentOrders,
                lowStockProducts,
                topProducts,
            },
        });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Error fetching dashboard', error: error.message });
    }
});

// @route   GET /api/admin/users
router.get('/users', protect, authorize('admin'), async (req, res) => {
    try {
        const { page = 1, limit = 20, search } = req.query;
        const query = search ? { $or: [{ name: { $regex: search, $options: 'i' } }, { email: { $regex: search, $options: 'i' } }] } : {};
        const skip = (Number(page) - 1) * Number(limit);
        const users = await User.find(query).sort('-createdAt').skip(skip).limit(Number(limit));
        const total = await User.countDocuments(query);
        res.json({ success: true, data: { users, pagination: { currentPage: Number(page), totalPages: Math.ceil(total / Number(limit)), totalUsers: total } } });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Error fetching users', error: error.message });
    }
});

// @route   PUT /api/admin/users/:id
router.put('/users/:id', protect, authorize('admin'), async (req, res) => {
    try {
        const user = await User.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
        if (!user) return res.status(404).json({ success: false, message: 'User not found' });
        res.json({ success: true, message: 'User updated', data: { user } });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Error updating user', error: error.message });
    }
});

// @route   GET /api/admin/orders
router.get('/orders', protect, authorize('admin'), async (req, res) => {
    try {
        const { page = 1, limit = 20, status } = req.query;
        const query = status ? { status } : {};
        const skip = (Number(page) - 1) * Number(limit);
        const orders = await Order.find(query).populate('user', 'name email').sort('-createdAt').skip(skip).limit(Number(limit));
        const total = await Order.countDocuments(query);
        res.json({ success: true, data: { orders, pagination: { currentPage: Number(page), totalPages: Math.ceil(total / Number(limit)), totalOrders: total } } });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Error fetching orders', error: error.message });
    }
});

// @route   GET /api/admin/payments
router.get('/payments', protect, authorize('admin'), async (req, res) => {
    try {
        const { page = 1, limit = 20 } = req.query;
        const skip = (Number(page) - 1) * Number(limit);
        const payments = await Payment.find().populate('user', 'name email').populate('order', 'orderNumber').sort('-createdAt').skip(skip).limit(Number(limit));
        const total = await Payment.countDocuments();
        res.json({ success: true, data: { payments, pagination: { currentPage: Number(page), totalPages: Math.ceil(total / Number(limit)), totalPayments: total } } });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Error fetching payments', error: error.message });
    }
});

module.exports = router;
