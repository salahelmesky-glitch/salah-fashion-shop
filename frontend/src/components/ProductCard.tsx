'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Heart, ShoppingBag, Eye } from 'lucide-react';
import { motion } from 'framer-motion';
import { Product, useCartStore, useWishlistStore } from '@/lib/store';
import toast from 'react-hot-toast';

interface ProductCardProps {
    product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
    const { addItem } = useCartStore();
    const { addItem: addToWishlist, removeItem: removeFromWishlist, isInWishlist } = useWishlistStore();

    const isWishlisted = isInWishlist(product._id);

    const handleAddToCart = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();

        addItem({
            product,
            quantity: 1,
            size: product.sizes?.[0]?.size,
            color: product.colors?.[0]?.name,
        });

        toast.success('Added to cart!');
    };

    const handleWishlistToggle = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();

        if (isWishlisted) {
            removeFromWishlist(product._id);
            toast.success('Removed from wishlist');
        } else {
            addToWishlist(product);
            toast.success('Added to wishlist!');
        }
    };

    const imageUrl = product.images?.[0]?.url || product.primaryImage || '/placeholder.jpg';
    const displayPrice = product.discountPrice || product.price;
    const hasDiscount = product.discountPrice && product.discountPrice < product.price;

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ y: -5 }}
            transition={{ duration: 0.3 }}
            className="group relative bg-white dark:bg-gray-900 rounded-xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300"
        >
            <Link href={`/products/${product._id}`}>
                {/* Image Container */}
                <div className="relative aspect-[3/4] overflow-hidden bg-gray-100">
                    <Image
                        src={imageUrl.startsWith('/') ? `http://localhost:5000${imageUrl}` : imageUrl}
                        alt={product.name}
                        fill
                        className="object-cover transition-transform duration-500 group-hover:scale-110"
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    />

                    {/* Overlay Actions */}
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors duration-300">
                        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-3 opacity-0 group-hover:opacity-100 translate-y-4 group-hover:translate-y-0 transition-all duration-300">
                            <motion.button
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={handleAddToCart}
                                className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-lg hover:bg-[#800020] hover:text-white transition-colors"
                            >
                                <ShoppingBag size={20} />
                            </motion.button>
                            <motion.button
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={handleWishlistToggle}
                                className={`w-12 h-12 rounded-full flex items-center justify-center shadow-lg transition-colors ${isWishlisted
                                        ? 'bg-[#800020] text-white'
                                        : 'bg-white hover:bg-[#800020] hover:text-white'
                                    }`}
                            >
                                <Heart size={20} fill={isWishlisted ? 'currentColor' : 'none'} />
                            </motion.button>
                            <Link
                                href={`/products/${product._id}`}
                                className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-lg hover:bg-[#800020] hover:text-white transition-colors"
                            >
                                <Eye size={20} />
                            </Link>
                        </div>
                    </div>

                    {/* Badges */}
                    <div className="absolute top-3 left-3 flex flex-col gap-2">
                        {hasDiscount && (
                            <span className="px-2 py-1 bg-[#800020] text-white text-xs font-medium rounded">
                                -{Math.round(((product.price - product.discountPrice!) / product.price) * 100)}%
                            </span>
                        )}
                        {product.isNew && (
                            <span className="px-2 py-1 bg-[#d4af37] text-black text-xs font-medium rounded">
                                NEW
                            </span>
                        )}
                        {product.totalStock === 0 && (
                            <span className="px-2 py-1 bg-gray-800 text-white text-xs font-medium rounded">
                                SOLD OUT
                            </span>
                        )}
                    </div>
                </div>

                {/* Product Info */}
                <div className="p-4">
                    <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">
                        {product.category?.name || 'Category'}
                    </p>
                    <h3 className="font-medium text-lg mb-2 line-clamp-1 group-hover:text-[#800020] transition-colors">
                        {product.name}
                    </h3>

                    <div className="flex items-center gap-2">
                        <span className="text-lg font-bold text-[#800020]">
                            ${displayPrice.toFixed(2)}
                        </span>
                        {hasDiscount && (
                            <span className="text-sm text-gray-400 line-through">
                                ${product.price.toFixed(2)}
                            </span>
                        )}
                    </div>

                    {/* Rating */}
                    {product.ratings?.count > 0 && (
                        <div className="flex items-center gap-2 mt-2">
                            <div className="flex items-center">
                                {[...Array(5)].map((_, i) => (
                                    <svg
                                        key={i}
                                        className={`w-4 h-4 ${i < Math.floor(product.ratings.average)
                                                ? 'text-[#d4af37]'
                                                : 'text-gray-300'
                                            }`}
                                        fill="currentColor"
                                        viewBox="0 0 20 20"
                                    >
                                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                    </svg>
                                ))}
                            </div>
                            <span className="text-xs text-gray-500">({product.ratings.count})</span>
                        </div>
                    )}

                    {/* Colors Preview */}
                    {product.colors && product.colors.length > 0 && (
                        <div className="flex items-center gap-1 mt-3">
                            {product.colors.slice(0, 4).map((color, i) => (
                                <div
                                    key={i}
                                    className="w-4 h-4 rounded-full border border-gray-200"
                                    style={{ backgroundColor: color.hexCode }}
                                    title={color.name}
                                />
                            ))}
                            {product.colors.length > 4 && (
                                <span className="text-xs text-gray-500">+{product.colors.length - 4}</span>
                            )}
                        </div>
                    )}
                </div>
            </Link>
        </motion.div>
    );
}
