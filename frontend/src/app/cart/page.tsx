'use client';

import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { Minus, Plus, X, ShoppingBag, ArrowRight, Trash2 } from 'lucide-react';
import { useCartStore } from '@/lib/store';

export default function CartPage() {
    const { items, removeItem, updateQuantity, clearCart, getTotalPrice } = useCartStore();

    const subtotal = getTotalPrice();
    const shipping = subtotal > 100 ? 0 : 10;
    const tax = subtotal * 0.08;
    const total = subtotal + shipping + tax;

    if (items.length === 0) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-[#0a0a0a] p-4">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-center"
                >
                    <div className="w-24 h-24 mx-auto mb-6 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center">
                        <ShoppingBag size={40} className="text-gray-400" />
                    </div>
                    <h1 className="text-2xl font-serif font-bold mb-4">Your Cart is Empty</h1>
                    <p className="text-gray-500 mb-8">Looks like you haven&apos;t added anything to your cart yet.</p>
                    <Link
                        href="/products"
                        className="inline-flex items-center gap-2 px-6 py-3 bg-[#800020] text-white rounded-lg hover:bg-[#5c0017] transition-colors"
                    >
                        Continue Shopping <ArrowRight size={18} />
                    </Link>
                </motion.div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-[#0a0a0a] py-8">
            <div className="container mx-auto px-4">
                <motion.h1
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-3xl font-serif font-bold mb-8"
                >
                    Shopping Cart ({items.length} {items.length === 1 ? 'item' : 'items'})
                </motion.h1>

                <div className="grid lg:grid-cols-3 gap-8">
                    {/* Cart Items */}
                    <div className="lg:col-span-2 space-y-4">
                        {items.map((item, index) => {
                            const imageUrl = item.product.images?.[0]?.url || '/placeholder.jpg';
                            const price = item.product.discountPrice || item.product.price;

                            return (
                                <motion.div
                                    key={`${item.product._id}-${item.size}-${item.color}`}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: index * 0.1 }}
                                    className="bg-white dark:bg-gray-900 rounded-xl p-4 flex gap-4"
                                >
                                    {/* Image */}
                                    <div className="relative w-24 h-32 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                                        <Image
                                            src={imageUrl.startsWith('/') ? `http://localhost:5000${imageUrl}` : imageUrl}
                                            alt={item.product.name}
                                            fill
                                            className="object-cover"
                                        />
                                    </div>

                                    {/* Details */}
                                    <div className="flex-1 min-w-0">
                                        <div className="flex justify-between">
                                            <div>
                                                <Link
                                                    href={`/products/${item.product._id}`}
                                                    className="font-medium hover:text-[#800020] line-clamp-1"
                                                >
                                                    {item.product.name}
                                                </Link>
                                                <p className="text-sm text-gray-500 mt-1">
                                                    {item.size && `Size: ${item.size}`}
                                                    {item.size && item.color && ' | '}
                                                    {item.color && `Color: ${item.color}`}
                                                </p>
                                            </div>
                                            <button
                                                onClick={() => removeItem(item.product._id, item.size, item.color)}
                                                className="p-1 text-gray-400 hover:text-red-500"
                                            >
                                                <X size={18} />
                                            </button>
                                        </div>

                                        <div className="flex items-center justify-between mt-4">
                                            {/* Quantity Controls */}
                                            <div className="flex items-center border rounded-lg">
                                                <button
                                                    onClick={() => {
                                                        if (item.quantity > 1) {
                                                            updateQuantity(item.product._id, item.quantity - 1, item.size, item.color);
                                                        }
                                                    }}
                                                    className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800"
                                                    disabled={item.quantity <= 1}
                                                >
                                                    <Minus size={16} />
                                                </button>
                                                <span className="px-4 py-2 font-medium">{item.quantity}</span>
                                                <button
                                                    onClick={() => updateQuantity(item.product._id, item.quantity + 1, item.size, item.color)}
                                                    className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800"
                                                >
                                                    <Plus size={16} />
                                                </button>
                                            </div>

                                            {/* Price */}
                                            <div className="text-right">
                                                <p className="font-bold text-[#800020]">${(price * item.quantity).toFixed(2)}</p>
                                                {item.quantity > 1 && (
                                                    <p className="text-xs text-gray-500">${price.toFixed(2)} each</p>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </motion.div>
                            );
                        })}

                        {/* Clear Cart */}
                        <button
                            onClick={clearCart}
                            className="flex items-center gap-2 text-red-500 hover:text-red-600 mt-4"
                        >
                            <Trash2 size={18} />
                            Clear Cart
                        </button>
                    </div>

                    {/* Order Summary */}
                    <div className="lg:col-span-1">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2 }}
                            className="bg-white dark:bg-gray-900 rounded-xl p-6 sticky top-24"
                        >
                            <h2 className="text-xl font-semibold mb-6">Order Summary</h2>

                            <div className="space-y-4 border-b pb-4 mb-4">
                                <div className="flex justify-between text-gray-600">
                                    <span>Subtotal</span>
                                    <span>${subtotal.toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between text-gray-600">
                                    <span>Shipping</span>
                                    <span>{shipping === 0 ? 'FREE' : `$${shipping.toFixed(2)}`}</span>
                                </div>
                                <div className="flex justify-between text-gray-600">
                                    <span>Tax (8%)</span>
                                    <span>${tax.toFixed(2)}</span>
                                </div>
                            </div>

                            <div className="flex justify-between text-lg font-bold mb-6">
                                <span>Total</span>
                                <span className="text-[#800020]">${total.toFixed(2)}</span>
                            </div>

                            {shipping > 0 && (
                                <p className="text-sm text-gray-500 mb-4">
                                    Add ${(100 - subtotal).toFixed(2)} more for free shipping!
                                </p>
                            )}

                            <Link
                                href="/checkout"
                                className="block w-full py-4 bg-[#800020] text-white text-center rounded-lg font-medium hover:bg-[#5c0017] transition-colors"
                            >
                                Proceed to Checkout
                            </Link>

                            <Link
                                href="/products"
                                className="block w-full py-3 mt-3 text-center text-[#800020] hover:underline"
                            >
                                Continue Shopping
                            </Link>

                            {/* Payment Methods */}
                            <div className="mt-6 pt-6 border-t">
                                <p className="text-xs text-gray-500 text-center mb-3">Secure Payment</p>
                                <div className="flex justify-center gap-2">
                                    {['Visa', 'Mastercard', 'Amex', 'PayPal'].map((method) => (
                                        <div
                                            key={method}
                                            className="w-10 h-6 bg-gray-100 dark:bg-gray-800 rounded flex items-center justify-center text-[8px] font-medium"
                                        >
                                            {method}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </motion.div>
                    </div>
                </div>
            </div>
        </div>
    );
}
