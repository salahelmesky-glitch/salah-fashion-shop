const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Product name is required'],
        trim: true,
        maxlength: [100, 'Name cannot exceed 100 characters'],
    },
    slug: {
        type: String,
        unique: true,
        lowercase: true,
    },
    description: {
        type: String,
        required: [true, 'Product description is required'],
        maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    shortDescription: {
        type: String,
        maxlength: [200, 'Short description cannot exceed 200 characters'],
    },
    price: {
        type: Number,
        required: [true, 'Price is required'],
        min: [0, 'Price cannot be negative'],
    },
    discountPrice: {
        type: Number,
        min: [0, 'Discount price cannot be negative'],
        default: null,
    },
    discountPercentage: {
        type: Number,
        min: [0, 'Discount percentage cannot be negative'],
        max: [100, 'Discount percentage cannot exceed 100'],
        default: 0,
    },
    images: [{
        url: {
            type: String,
            required: true,
        },
        alt: String,
        isPrimary: {
            type: Boolean,
            default: false,
        },
    }],
    category: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Category',
        required: [true, 'Category is required'],
    },
    gender: {
        type: String,
        enum: ['men', 'women', 'unisex'],
        required: [true, 'Gender is required'],
    },
    sizes: [{
        size: {
            type: String,
            enum: ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL'],
        },
        stock: {
            type: Number,
            default: 0,
            min: [0, 'Stock cannot be negative'],
        },
    }],
    colors: [{
        name: {
            type: String,
            required: true,
        },
        hexCode: {
            type: String,
            required: true,
        },
        stock: {
            type: Number,
            default: 0,
            min: [0, 'Stock cannot be negative'],
        },
    }],
    totalStock: {
        type: Number,
        default: 0,
        min: [0, 'Total stock cannot be negative'],
    },
    material: {
        type: String,
        trim: true,
    },
    careInstructions: {
        type: String,
    },
    tags: [String],
    featured: {
        type: Boolean,
        default: false,
    },
    isNew: {
        type: Boolean,
        default: true,
    },
    isActive: {
        type: Boolean,
        default: true,
    },
    ratings: {
        average: {
            type: Number,
            default: 0,
            min: 0,
            max: 5,
        },
        count: {
            type: Number,
            default: 0,
        },
    },
    reviews: [{
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
        },
        rating: {
            type: Number,
            required: true,
            min: 1,
            max: 5,
        },
        comment: String,
        createdAt: {
            type: Date,
            default: Date.now,
        },
    }],
    soldCount: {
        type: Number,
        default: 0,
    },
    viewCount: {
        type: Number,
        default: 0,
    },
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
});

// Create slug from name
productSchema.pre('save', function (next) {
    if (this.isModified('name')) {
        this.slug = this.name
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/(^-|-$)/g, '');
    }

    // Calculate total stock
    let total = 0;
    if (this.sizes && this.sizes.length > 0) {
        total = this.sizes.reduce((acc, size) => acc + (size.stock || 0), 0);
    } else if (this.colors && this.colors.length > 0) {
        total = this.colors.reduce((acc, color) => acc + (color.stock || 0), 0);
    }
    this.totalStock = total;

    next();
});

// Virtual for checking if product is on sale
productSchema.virtual('isOnSale').get(function () {
    return this.discountPrice !== null && this.discountPrice < this.price;
});

// Virtual for sale percentage
productSchema.virtual('salePercentage').get(function () {
    if (!this.isOnSale) return 0;
    return Math.round(((this.price - this.discountPrice) / this.price) * 100);
});

// Virtual for primary image
productSchema.virtual('primaryImage').get(function () {
    if (!this.images || this.images.length === 0) return null;
    const primary = this.images.find(img => img.isPrimary);
    return primary ? primary.url : this.images[0].url;
});

// Index for search
productSchema.index({ name: 'text', description: 'text', tags: 'text' });
productSchema.index({ gender: 1, category: 1 });
productSchema.index({ price: 1 });
productSchema.index({ featured: 1 });
productSchema.index({ createdAt: -1 });

const Product = mongoose.model('Product', productSchema);

module.exports = Product;
