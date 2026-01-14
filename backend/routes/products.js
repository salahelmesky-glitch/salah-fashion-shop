const express = require('express');
const router = express.Router();
const { protect, authorize, optionalAuth } = require('../middleware/auth');
const { upload, handleUploadError } = require('../middleware/upload');
const Product = require('../models/Product');

// @route   GET /api/products
// @desc    Get all products with filters
// @access  Public
router.get('/', optionalAuth, async (req, res) => {
    try {
        const {
            page = 1,
            limit = 12,
            gender,
            category,
            minPrice,
            maxPrice,
            size,
            color,
            sort = '-createdAt',
            search,
            featured,
            isNew,
        } = req.query;

        // Build query
        const query = { isActive: true };

        // Gender filter
        if (gender && ['men', 'women', 'unisex'].includes(gender)) {
            query.gender = { $in: [gender, 'unisex'] };
        }

        // Category filter
        if (category) {
            query.category = category;
        }

        // Price range
        if (minPrice || maxPrice) {
            query.price = {};
            if (minPrice) query.price.$gte = Number(minPrice);
            if (maxPrice) query.price.$lte = Number(maxPrice);
        }

        // Size filter
        if (size) {
            query['sizes.size'] = size;
            query['sizes.stock'] = { $gt: 0 };
        }

        // Color filter
        if (color) {
            query['colors.name'] = { $regex: color, $options: 'i' };
        }

        // Featured filter
        if (featured === 'true') {
            query.featured = true;
        }

        // New arrivals filter
        if (isNew === 'true') {
            query.isNew = true;
        }

        // Search
        if (search) {
            query.$text = { $search: search };
        }

        // Calculate pagination
        const skip = (Number(page) - 1) * Number(limit);

        // Execute query
        const products = await Product.find(query)
            .populate('category', 'name slug')
            .sort(sort)
            .skip(skip)
            .limit(Number(limit));

        // Get total count
        const total = await Product.countDocuments(query);

        res.json({
            success: true,
            data: {
                products,
                pagination: {
                    currentPage: Number(page),
                    totalPages: Math.ceil(total / Number(limit)),
                    totalProducts: total,
                    hasMore: skip + products.length < total,
                },
            },
        });
    } catch (error) {
        console.error('Get products error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching products',
            error: error.message,
        });
    }
});

// @route   GET /api/products/featured
// @desc    Get featured products
// @access  Public
router.get('/featured', async (req, res) => {
    try {
        const { limit = 8, gender } = req.query;

        const query = { isActive: true, featured: true };
        if (gender) {
            query.gender = { $in: [gender, 'unisex'] };
        }

        const products = await Product.find(query)
            .populate('category', 'name slug')
            .limit(Number(limit))
            .sort('-createdAt');

        res.json({
            success: true,
            data: { products },
        });
    } catch (error) {
        console.error('Get featured products error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching featured products',
            error: error.message,
        });
    }
});

// @route   GET /api/products/new-arrivals
// @desc    Get new arrival products
// @access  Public
router.get('/new-arrivals', async (req, res) => {
    try {
        const { limit = 8, gender } = req.query;

        const query = { isActive: true, isNew: true };
        if (gender) {
            query.gender = { $in: [gender, 'unisex'] };
        }

        const products = await Product.find(query)
            .populate('category', 'name slug')
            .limit(Number(limit))
            .sort('-createdAt');

        res.json({
            success: true,
            data: { products },
        });
    } catch (error) {
        console.error('Get new arrivals error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching new arrivals',
            error: error.message,
        });
    }
});

// @route   GET /api/products/gender/:gender
// @desc    Get products by gender
// @access  Public
router.get('/gender/:gender', async (req, res) => {
    try {
        const { gender } = req.params;
        const { page = 1, limit = 12, sort = '-createdAt' } = req.query;

        if (!['men', 'women'].includes(gender)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid gender parameter',
            });
        }

        const query = {
            isActive: true,
            gender: { $in: [gender, 'unisex'] },
        };

        const skip = (Number(page) - 1) * Number(limit);

        const products = await Product.find(query)
            .populate('category', 'name slug')
            .sort(sort)
            .skip(skip)
            .limit(Number(limit));

        const total = await Product.countDocuments(query);

        res.json({
            success: true,
            data: {
                products,
                pagination: {
                    currentPage: Number(page),
                    totalPages: Math.ceil(total / Number(limit)),
                    totalProducts: total,
                },
            },
        });
    } catch (error) {
        console.error('Get products by gender error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching products',
            error: error.message,
        });
    }
});

// @route   GET /api/products/:id
// @desc    Get single product
// @access  Public
router.get('/:id', optionalAuth, async (req, res) => {
    try {
        const product = await Product.findById(req.params.id)
            .populate('category', 'name slug')
            .populate('reviews.user', 'name avatar');

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found',
            });
        }

        // Increment view count
        product.viewCount += 1;
        await product.save({ validateBeforeSave: false });

        // Get related products
        const relatedProducts = await Product.find({
            _id: { $ne: product._id },
            category: product.category,
            gender: product.gender,
            isActive: true,
        })
            .limit(4)
            .select('name price images slug');

        res.json({
            success: true,
            data: {
                product,
                relatedProducts,
            },
        });
    } catch (error) {
        console.error('Get product error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching product',
            error: error.message,
        });
    }
});

// @route   POST /api/products
// @desc    Create a new product
// @access  Private/Admin
router.post(
    '/',
    protect,
    authorize('admin'),
    upload.array('images', 5),
    handleUploadError,
    async (req, res) => {
        try {
            const productData = { ...req.body };

            // Parse JSON fields
            if (typeof req.body.sizes === 'string') {
                productData.sizes = JSON.parse(req.body.sizes);
            }
            if (typeof req.body.colors === 'string') {
                productData.colors = JSON.parse(req.body.colors);
            }
            if (typeof req.body.tags === 'string') {
                productData.tags = JSON.parse(req.body.tags);
            }

            // Handle uploaded images
            if (req.files && req.files.length > 0) {
                productData.images = req.files.map((file, index) => ({
                    url: `/uploads/products/${file.filename}`,
                    alt: productData.name,
                    isPrimary: index === 0,
                }));
            }

            const product = await Product.create(productData);

            res.status(201).json({
                success: true,
                message: 'Product created successfully',
                data: { product },
            });
        } catch (error) {
            console.error('Create product error:', error);
            res.status(500).json({
                success: false,
                message: 'Error creating product',
                error: error.message,
            });
        }
    }
);

// @route   PUT /api/products/:id
// @desc    Update a product
// @access  Private/Admin
router.put(
    '/:id',
    protect,
    authorize('admin'),
    upload.array('images', 5),
    handleUploadError,
    async (req, res) => {
        try {
            let product = await Product.findById(req.params.id);

            if (!product) {
                return res.status(404).json({
                    success: false,
                    message: 'Product not found',
                });
            }

            const updateData = { ...req.body };

            // Parse JSON fields
            if (typeof req.body.sizes === 'string') {
                updateData.sizes = JSON.parse(req.body.sizes);
            }
            if (typeof req.body.colors === 'string') {
                updateData.colors = JSON.parse(req.body.colors);
            }
            if (typeof req.body.tags === 'string') {
                updateData.tags = JSON.parse(req.body.tags);
            }

            // Handle new uploaded images
            if (req.files && req.files.length > 0) {
                const newImages = req.files.map((file, index) => ({
                    url: `/uploads/products/${file.filename}`,
                    alt: updateData.name || product.name,
                    isPrimary: false,
                }));

                // Append new images or replace
                if (req.body.replaceImages === 'true') {
                    updateData.images = newImages;
                    if (newImages.length > 0) {
                        newImages[0].isPrimary = true;
                    }
                } else {
                    updateData.images = [...(product.images || []), ...newImages];
                }
            }

            product = await Product.findByIdAndUpdate(req.params.id, updateData, {
                new: true,
                runValidators: true,
            });

            res.json({
                success: true,
                message: 'Product updated successfully',
                data: { product },
            });
        } catch (error) {
            console.error('Update product error:', error);
            res.status(500).json({
                success: false,
                message: 'Error updating product',
                error: error.message,
            });
        }
    }
);

// @route   DELETE /api/products/:id
// @desc    Delete a product
// @access  Private/Admin
router.delete('/:id', protect, authorize('admin'), async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found',
            });
        }

        await product.deleteOne();

        res.json({
            success: true,
            message: 'Product deleted successfully',
        });
    } catch (error) {
        console.error('Delete product error:', error);
        res.status(500).json({
            success: false,
            message: 'Error deleting product',
            error: error.message,
        });
    }
});

// @route   POST /api/products/:id/reviews
// @desc    Add a review to a product
// @access  Private
router.post('/:id/reviews', protect, async (req, res) => {
    try {
        const { rating, comment } = req.body;

        const product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found',
            });
        }

        // Check if user already reviewed
        const alreadyReviewed = product.reviews.find(
            (r) => r.user.toString() === req.user._id.toString()
        );

        if (alreadyReviewed) {
            return res.status(400).json({
                success: false,
                message: 'You have already reviewed this product',
            });
        }

        // Add review
        product.reviews.push({
            user: req.user._id,
            rating: Number(rating),
            comment,
        });

        // Update ratings
        product.ratings.count = product.reviews.length;
        product.ratings.average =
            product.reviews.reduce((acc, r) => acc + r.rating, 0) /
            product.reviews.length;

        await product.save();

        res.status(201).json({
            success: true,
            message: 'Review added successfully',
            data: { product },
        });
    } catch (error) {
        console.error('Add review error:', error);
        res.status(500).json({
            success: false,
            message: 'Error adding review',
            error: error.message,
        });
    }
});

module.exports = router;
