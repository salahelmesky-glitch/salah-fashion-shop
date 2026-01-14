'use client';

import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { Filter, X, ChevronDown, Grid, LayoutGrid, Loader2 } from 'lucide-react';
import ProductCard from '@/components/ProductCard';
import { productsAPI, categoriesAPI } from '@/lib/api';
import { Product, useGenderStore } from '@/lib/store';

export default function ProductsPage() {
    const searchParams = useSearchParams();
    const { selectedGender } = useGenderStore();

    const [products, setProducts] = useState<Product[]>([]);
    const [categories, setCategories] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isFilterOpen, setIsFilterOpen] = useState(false);
    const [pagination, setPagination] = useState({ page: 1, totalPages: 1 });

    const [filters, setFilters] = useState({
        gender: searchParams.get('gender') || selectedGender || '',
        category: searchParams.get('category') || '',
        minPrice: '',
        maxPrice: '',
        size: '',
        sort: '-createdAt',
        featured: searchParams.get('featured') === 'true',
        isNew: searchParams.get('isNew') === 'true',
    });

    const sizes = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
    const sortOptions = [
        { value: '-createdAt', label: 'Newest' },
        { value: 'createdAt', label: 'Oldest' },
        { value: 'price', label: 'Price: Low to High' },
        { value: '-price', label: 'Price: High to Low' },
        { value: '-ratings.average', label: 'Top Rated' },
        { value: '-soldCount', label: 'Best Sellers' },
    ];

    useEffect(() => {
        fetchProducts();
        fetchCategories();
    }, [filters, pagination.page]);

    const fetchProducts = async () => {
        setIsLoading(true);
        try {
            const params: any = {
                page: pagination.page,
                limit: 12,
                sort: filters.sort,
            };

            if (filters.gender) params.gender = filters.gender;
            if (filters.category) params.category = filters.category;
            if (filters.minPrice) params.minPrice = filters.minPrice;
            if (filters.maxPrice) params.maxPrice = filters.maxPrice;
            if (filters.size) params.size = filters.size;
            if (filters.featured) params.featured = 'true';
            if (filters.isNew) params.isNew = 'true';

            const response = await productsAPI.getAll(params);
            setProducts(response.data.data.products);
            setPagination({
                page: response.data.data.pagination.currentPage,
                totalPages: response.data.data.pagination.totalPages,
            });
        } catch (error) {
            console.error('Error fetching products:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const fetchCategories = async () => {
        try {
            const response = await categoriesAPI.getAll({ gender: filters.gender });
            setCategories(response.data.data.categories);
        } catch (error) {
            console.error('Error fetching categories:', error);
        }
    };

    const clearFilters = () => {
        setFilters({
            gender: '',
            category: '',
            minPrice: '',
            maxPrice: '',
            size: '',
            sort: '-createdAt',
            featured: false,
            isNew: false,
        });
    };

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-[#0a0a0a]">
            {/* Header */}
            <div className="bg-gradient-to-r from-[#800020] to-[#5c0017] py-16">
                <div className="container mx-auto px-4 text-center text-white">
                    <motion.h1
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-4xl md:text-5xl font-serif font-bold mb-4"
                    >
                        {filters.gender === 'men' ? "Men's" : filters.gender === 'women' ? "Women's" : 'Our'} Collection
                    </motion.h1>
                    <p className="text-white/80">
                        Discover premium fashion pieces crafted for excellence
                    </p>
                </div>
            </div>

            <div className="container mx-auto px-4 py-8">
                <div className="flex gap-8">
                    {/* Desktop Filters Sidebar */}
                    <aside className="hidden lg:block w-64 flex-shrink-0">
                        <div className="sticky top-24 space-y-6 bg-white dark:bg-gray-900 p-6 rounded-xl shadow-sm">
                            <div className="flex items-center justify-between">
                                <h3 className="font-semibold">Filters</h3>
                                <button onClick={clearFilters} className="text-sm text-[#800020]">
                                    Clear All
                                </button>
                            </div>

                            {/* Gender */}
                            <div>
                                <h4 className="font-medium mb-3">Gender</h4>
                                <div className="space-y-2">
                                    {['men', 'women'].map((g) => (
                                        <label key={g} className="flex items-center gap-2 cursor-pointer">
                                            <input
                                                type="radio"
                                                name="gender"
                                                checked={filters.gender === g}
                                                onChange={() => setFilters({ ...filters, gender: g })}
                                                className="accent-[#800020]"
                                            />
                                            <span className="capitalize">{g}</span>
                                        </label>
                                    ))}
                                </div>
                            </div>

                            {/* Categories */}
                            <div>
                                <h4 className="font-medium mb-3">Category</h4>
                                <div className="space-y-2 max-h-48 overflow-y-auto">
                                    {categories.map((cat) => (
                                        <label key={cat._id} className="flex items-center gap-2 cursor-pointer">
                                            <input
                                                type="radio"
                                                name="category"
                                                checked={filters.category === cat._id}
                                                onChange={() => setFilters({ ...filters, category: cat._id })}
                                                className="accent-[#800020]"
                                            />
                                            <span>{cat.name}</span>
                                        </label>
                                    ))}
                                </div>
                            </div>

                            {/* Size */}
                            <div>
                                <h4 className="font-medium mb-3">Size</h4>
                                <div className="flex flex-wrap gap-2">
                                    {sizes.map((size) => (
                                        <button
                                            key={size}
                                            onClick={() => setFilters({ ...filters, size: filters.size === size ? '' : size })}
                                            className={`px-3 py-1 border rounded text-sm transition-colors ${filters.size === size
                                                    ? 'bg-[#800020] text-white border-[#800020]'
                                                    : 'border-gray-300 hover:border-[#800020]'
                                                }`}
                                        >
                                            {size}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Price Range */}
                            <div>
                                <h4 className="font-medium mb-3">Price Range</h4>
                                <div className="flex gap-2">
                                    <input
                                        type="number"
                                        placeholder="Min"
                                        value={filters.minPrice}
                                        onChange={(e) => setFilters({ ...filters, minPrice: e.target.value })}
                                        className="w-full px-3 py-2 border rounded text-sm"
                                    />
                                    <input
                                        type="number"
                                        placeholder="Max"
                                        value={filters.maxPrice}
                                        onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })}
                                        className="w-full px-3 py-2 border rounded text-sm"
                                    />
                                </div>
                            </div>
                        </div>
                    </aside>

                    {/* Main Content */}
                    <div className="flex-1">
                        {/* Toolbar */}
                        <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
                            <button
                                onClick={() => setIsFilterOpen(true)}
                                className="lg:hidden flex items-center gap-2 px-4 py-2 border rounded-lg"
                            >
                                <Filter size={18} />
                                Filters
                            </button>

                            <div className="flex items-center gap-4">
                                <select
                                    value={filters.sort}
                                    onChange={(e) => setFilters({ ...filters, sort: e.target.value })}
                                    className="px-4 py-2 border rounded-lg bg-white dark:bg-gray-900"
                                >
                                    {sortOptions.map((opt) => (
                                        <option key={opt.value} value={opt.value}>
                                            {opt.label}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        {/* Products Grid */}
                        {isLoading ? (
                            <div className="flex items-center justify-center py-20">
                                <Loader2 size={40} className="animate-spin text-[#800020]" />
                            </div>
                        ) : products.length === 0 ? (
                            <div className="text-center py-20">
                                <h3 className="text-xl font-medium mb-2">No products found</h3>
                                <p className="text-gray-500 mb-4">Try adjusting your filters</p>
                                <button onClick={clearFilters} className="text-[#800020]">
                                    Clear all filters
                                </button>
                            </div>
                        ) : (
                            <>
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {products.map((product, i) => (
                                        <motion.div
                                            key={product._id}
                                            initial={{ opacity: 0, y: 20 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ delay: i * 0.05 }}
                                        >
                                            <ProductCard product={product} />
                                        </motion.div>
                                    ))}
                                </div>

                                {/* Pagination */}
                                {pagination.totalPages > 1 && (
                                    <div className="flex justify-center gap-2 mt-12">
                                        {Array.from({ length: pagination.totalPages }, (_, i) => (
                                            <button
                                                key={i}
                                                onClick={() => setPagination({ ...pagination, page: i + 1 })}
                                                className={`w-10 h-10 rounded-lg transition-colors ${pagination.page === i + 1
                                                        ? 'bg-[#800020] text-white'
                                                        : 'bg-white dark:bg-gray-800 hover:bg-gray-100'
                                                    }`}
                                            >
                                                {i + 1}
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                </div>
            </div>

            {/* Mobile Filter Drawer */}
            {isFilterOpen && (
                <div className="fixed inset-0 z-50 lg:hidden">
                    <div className="absolute inset-0 bg-black/50" onClick={() => setIsFilterOpen(false)} />
                    <motion.div
                        initial={{ x: '-100%' }}
                        animate={{ x: 0 }}
                        exit={{ x: '-100%' }}
                        className="absolute inset-y-0 left-0 w-80 bg-white dark:bg-gray-900 p-6"
                    >
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="font-semibold text-lg">Filters</h3>
                            <button onClick={() => setIsFilterOpen(false)}>
                                <X size={24} />
                            </button>
                        </div>
                        {/* Same filter content as sidebar */}
                    </motion.div>
                </div>
            )}
        </div>
    );
}
