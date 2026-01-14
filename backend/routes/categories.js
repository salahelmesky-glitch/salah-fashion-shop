const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const { upload, handleUploadError } = require('../middleware/upload');
const Category = require('../models/Category');

// @route   GET /api/categories
// @desc    Get all categories
// @access  Public
router.get('/', async (req, res) => {
    try {
        const { gender, active = 'true' } = req.query;

        const query = {};

        if (active === 'true') {
            query.isActive = true;
        }

        if (gender && ['men', 'women', 'unisex'].includes(gender)) {
            query.gender = { $in: [gender, 'unisex'] };
        }

        const categories = await Category.find(query)
            .populate('subcategories')
            .sort('displayOrder name');

        res.json({
            success: true,
            data: { categories },
        });
    } catch (error) {
        console.error('Get categories error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching categories',
            error: error.message,
        });
    }
});

// @route   GET /api/categories/:id
// @desc    Get single category
// @access  Public
router.get('/:id', async (req, res) => {
    try {
        const category = await Category.findById(req.params.id)
            .populate('subcategories')
            .populate('parentCategory');

        if (!category) {
            return res.status(404).json({
                success: false,
                message: 'Category not found',
            });
        }

        res.json({
            success: true,
            data: { category },
        });
    } catch (error) {
        console.error('Get category error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching category',
            error: error.message,
        });
    }
});

// @route   POST /api/categories
// @desc    Create a new category
// @access  Private/Admin
router.post(
    '/',
    protect,
    authorize('admin'),
    upload.single('image'),
    handleUploadError,
    async (req, res) => {
        try {
            const categoryData = { ...req.body };

            if (req.file) {
                categoryData.image = `/uploads/categories/${req.file.filename}`;
            }

            const category = await Category.create(categoryData);

            res.status(201).json({
                success: true,
                message: 'Category created successfully',
                data: { category },
            });
        } catch (error) {
            console.error('Create category error:', error);
            res.status(500).json({
                success: false,
                message: 'Error creating category',
                error: error.message,
            });
        }
    }
);

// @route   PUT /api/categories/:id
// @desc    Update a category
// @access  Private/Admin
router.put(
    '/:id',
    protect,
    authorize('admin'),
    upload.single('image'),
    handleUploadError,
    async (req, res) => {
        try {
            let category = await Category.findById(req.params.id);

            if (!category) {
                return res.status(404).json({
                    success: false,
                    message: 'Category not found',
                });
            }

            const updateData = { ...req.body };

            if (req.file) {
                updateData.image = `/uploads/categories/${req.file.filename}`;
            }

            category = await Category.findByIdAndUpdate(req.params.id, updateData, {
                new: true,
                runValidators: true,
            });

            res.json({
                success: true,
                message: 'Category updated successfully',
                data: { category },
            });
        } catch (error) {
            console.error('Update category error:', error);
            res.status(500).json({
                success: false,
                message: 'Error updating category',
                error: error.message,
            });
        }
    }
);

// @route   DELETE /api/categories/:id
// @desc    Delete a category
// @access  Private/Admin
router.delete('/:id', protect, authorize('admin'), async (req, res) => {
    try {
        const category = await Category.findById(req.params.id);

        if (!category) {
            return res.status(404).json({
                success: false,
                message: 'Category not found',
            });
        }

        await category.deleteOne();

        res.json({
            success: true,
            message: 'Category deleted successfully',
        });
    } catch (error) {
        console.error('Delete category error:', error);
        res.status(500).json({
            success: false,
            message: 'Error deleting category',
            error: error.message,
        });
    }
});

module.exports = router;
