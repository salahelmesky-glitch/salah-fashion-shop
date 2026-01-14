const User = require('../models/User');
const Category = require('../models/Category');
const Product = require('../models/Product');

// Seed initial admin user
const seedAdmin = async () => {
    try {
        const adminExists = await User.findOne({ email: process.env.ADMIN_EMAIL });

        if (!adminExists) {
            await User.create({
                name: 'Admin',
                email: process.env.ADMIN_EMAIL || 'admin@luxefashion.com',
                password: process.env.ADMIN_PASSWORD || 'َAdmin@123456',
                role: 'admin',
                isActive: true,
            });
            console.log('✅ Admin user created');
        }
    } catch (error) {
        console.error('Error seeding admin:', error);
    }
};

// Seed initial categories
const seedCategories = async () => {
    try {
        const count = await Category.countDocuments();
        if (count > 0) return;

        const categories = [
            { name: 'Shirts', gender: 'men', description: 'Premium men\'s shirts' },
            { name: 'Pants', gender: 'men', description: 'Elegant men\'s pants' },
            { name: 'Jackets', gender: 'men', description: 'Luxury men\'s jackets' },
            { name: 'Suits', gender: 'men', description: 'Designer men\'s suits' },
            { name: 'Accessories', gender: 'men', description: 'Men\'s accessories' },
            { name: 'Dresses', gender: 'women', description: 'Elegant women\'s dresses' },
            { name: 'Blouses', gender: 'women', description: 'Premium women\'s blouses' },
            { name: 'Skirts', gender: 'women', description: 'Designer women\'s skirts' },
            { name: 'Coats', gender: 'women', description: 'Luxury women\'s coats' },
            { name: 'Accessories', gender: 'women', description: 'Women\'s accessories' },
        ];

        await Category.insertMany(categories);
        console.log('✅ Categories seeded');
    } catch (error) {
        console.error('Error seeding categories:', error);
    }
};

// Run all seeds
const runSeeds = async () => {
    await seedAdmin();
    await seedCategories();
};

module.exports = { seedAdmin, seedCategories, runSeeds };
