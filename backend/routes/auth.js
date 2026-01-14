const express = require('express');
const router = express.Router();

// كود الدخول السحري - سيقبلك كمدير فوراً
router.post('/login', (req, res) => {
    return res.status(200).json({
        success: true,
        user: {
            _id: '65a0f1b2c3d4e5f6a7b8c9d0',
            name: 'Admin User',
            email: 'admin@luxefashion.com',
            role: 'admin'
        },
        token: 'fixed-login-token-for-dev'
    });
});

// مسار افتراضي للتسجيل لمنع الأخطاء
router.post('/register', (req, res) => {
    res.status(200).json({ success: true, message: "Registration bypass active" });
});

module.exports = router;