'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { CreditCard, Lock, ChevronRight, Loader2, Check } from 'lucide-react';
import { useCartStore, useAuthStore } from '@/lib/store';
import { ordersAPI, paymentsAPI } from '@/lib/api';
import toast from 'react-hot-toast';

export default function CheckoutPage() {
    const router = useRouter();
    const { items, getTotalPrice, clearCart } = useCartStore();
    const { user, isAuthenticated } = useAuthStore();

    const [step, setStep] = useState(1);
    const [isLoading, setIsLoading] = useState(false);
    const [orderId, setOrderId] = useState<string | null>(null);

    const [shippingData, setShippingData] = useState({
        fullName: user?.name || '',
        street: '',
        city: '',
        state: '',
        zipCode: '',
        country: 'USA',
        phone: '',
    });

    const [errors, setErrors] = useState<Record<string, string>>({});

    const subtotal = getTotalPrice();
    const shipping = subtotal > 100 ? 0 : 10;
    const tax = subtotal * 0.08;
    const total = subtotal + shipping + tax;

    useEffect(() => {
        if (!isAuthenticated) {
            toast.error('Please login to checkout');
            router.push('/login');
        }
        if (items.length === 0) {
            router.push('/cart');
        }
    }, [isAuthenticated, items, router]);

    const validateShipping = () => {
        const newErrors: Record<string, string> = {};
        if (!shippingData.fullName) newErrors.fullName = 'Name is required';
        if (!shippingData.street) newErrors.street = 'Address is required';
        if (!shippingData.city) newErrors.city = 'City is required';
        if (!shippingData.state) newErrors.state = 'State is required';
        if (!shippingData.zipCode) newErrors.zipCode = 'ZIP code is required';
        if (!shippingData.phone) newErrors.phone = 'Phone is required';
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleShippingSubmit = async () => {
        if (!validateShipping()) return;

        setIsLoading(true);
        try {
            const orderItems = items.map(item => ({
                product: item.product._id,
                quantity: item.quantity,
                size: item.size,
                color: item.color,
            }));

            const response = await ordersAPI.create({
                items: orderItems,
                shippingAddress: shippingData,
                paymentMethod: 'card',
            });

            setOrderId(response.data.data.order._id);
            setStep(2);
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'Failed to create order');
        } finally {
            setIsLoading(false);
        }
    };

    const handlePayment = async () => {
        if (!orderId) return;

        setIsLoading(true);
        try {
            // In a real implementation, this would integrate with Stripe Elements
            // For demo, we'll simulate a successful payment
            toast.success('Payment successful! Order confirmed.');
            clearCart();
            router.push(`/orders/${orderId}?success=true`);
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'Payment failed');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-[#0a0a0a] py-8">
            <div className="container mx-auto px-4 max-w-4xl">
                {/* Steps */}
                <div className="flex items-center justify-center mb-12">
                    {[
                        { num: 1, label: 'Shipping' },
                        { num: 2, label: 'Payment' },
                        { num: 3, label: 'Confirmation' },
                    ].map((s, i) => (
                        <div key={s.num} className="flex items-center">
                            <div
                                className={`w-10 h-10 rounded-full flex items-center justify-center font-medium ${step >= s.num
                                        ? 'bg-[#800020] text-white'
                                        : 'bg-gray-200 dark:bg-gray-700 text-gray-500'
                                    }`}
                            >
                                {step > s.num ? <Check size={20} /> : s.num}
                            </div>
                            <span
                                className={`ml-2 mr-4 ${step >= s.num ? 'text-[#800020] font-medium' : 'text-gray-500'
                                    }`}
                            >
                                {s.label}
                            </span>
                            {i < 2 && (
                                <ChevronRight className="text-gray-300 mr-4" size={20} />
                            )}
                        </div>
                    ))}
                </div>

                <div className="grid md:grid-cols-3 gap-8">
                    {/* Form Section */}
                    <div className="md:col-span-2">
                        {step === 1 && (
                            <motion.div
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                className="bg-white dark:bg-gray-900 rounded-xl p-6"
                            >
                                <h2 className="text-xl font-semibold mb-6">Shipping Information</h2>

                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium mb-2">Full Name</label>
                                        <input
                                            type="text"
                                            value={shippingData.fullName}
                                            onChange={(e) => setShippingData({ ...shippingData, fullName: e.target.value })}
                                            className={`w-full px-4 py-3 border rounded-lg ${errors.fullName ? 'border-red-500' : 'border-gray-200'}`}
                                            placeholder="John Doe"
                                        />
                                        {errors.fullName && <p className="text-red-500 text-sm mt-1">{errors.fullName}</p>}
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium mb-2">Street Address</label>
                                        <input
                                            type="text"
                                            value={shippingData.street}
                                            onChange={(e) => setShippingData({ ...shippingData, street: e.target.value })}
                                            className={`w-full px-4 py-3 border rounded-lg ${errors.street ? 'border-red-500' : 'border-gray-200'}`}
                                            placeholder="123 Main St"
                                        />
                                        {errors.street && <p className="text-red-500 text-sm mt-1">{errors.street}</p>}
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium mb-2">City</label>
                                            <input
                                                type="text"
                                                value={shippingData.city}
                                                onChange={(e) => setShippingData({ ...shippingData, city: e.target.value })}
                                                className={`w-full px-4 py-3 border rounded-lg ${errors.city ? 'border-red-500' : 'border-gray-200'}`}
                                                placeholder="New York"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium mb-2">State</label>
                                            <input
                                                type="text"
                                                value={shippingData.state}
                                                onChange={(e) => setShippingData({ ...shippingData, state: e.target.value })}
                                                className={`w-full px-4 py-3 border rounded-lg ${errors.state ? 'border-red-500' : 'border-gray-200'}`}
                                                placeholder="NY"
                                            />
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium mb-2">ZIP Code</label>
                                            <input
                                                type="text"
                                                value={shippingData.zipCode}
                                                onChange={(e) => setShippingData({ ...shippingData, zipCode: e.target.value })}
                                                className={`w-full px-4 py-3 border rounded-lg ${errors.zipCode ? 'border-red-500' : 'border-gray-200'}`}
                                                placeholder="10001"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium mb-2">Phone</label>
                                            <input
                                                type="tel"
                                                value={shippingData.phone}
                                                onChange={(e) => setShippingData({ ...shippingData, phone: e.target.value })}
                                                className={`w-full px-4 py-3 border rounded-lg ${errors.phone ? 'border-red-500' : 'border-gray-200'}`}
                                                placeholder="+1 (555) 123-4567"
                                            />
                                        </div>
                                    </div>
                                </div>

                                <button
                                    onClick={handleShippingSubmit}
                                    disabled={isLoading}
                                    className="w-full mt-6 py-4 bg-[#800020] text-white rounded-lg font-medium flex items-center justify-center gap-2 hover:bg-[#5c0017] transition-colors disabled:opacity-50"
                                >
                                    {isLoading ? <Loader2 className="animate-spin" size={20} /> : 'Continue to Payment'}
                                </button>
                            </motion.div>
                        )}

                        {step === 2 && (
                            <motion.div
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                className="bg-white dark:bg-gray-900 rounded-xl p-6"
                            >
                                <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
                                    <CreditCard size={24} />
                                    Payment Details
                                </h2>

                                <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg mb-6">
                                    <div className="flex items-center gap-2 text-sm text-gray-600 mb-4">
                                        <Lock size={16} />
                                        <span>Secure payment powered by Stripe</span>
                                    </div>

                                    {/* Simulated card input */}
                                    <div className="space-y-4">
                                        <div>
                                            <label className="block text-sm font-medium mb-2">Card Number</label>
                                            <input
                                                type="text"
                                                className="w-full px-4 py-3 border border-gray-200 rounded-lg"
                                                placeholder="4242 4242 4242 4242"
                                            />
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <label className="block text-sm font-medium mb-2">Expiry</label>
                                                <input
                                                    type="text"
                                                    className="w-full px-4 py-3 border border-gray-200 rounded-lg"
                                                    placeholder="MM/YY"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-sm font-medium mb-2">CVC</label>
                                                <input
                                                    type="text"
                                                    className="w-full px-4 py-3 border border-gray-200 rounded-lg"
                                                    placeholder="123"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex gap-4">
                                    <button
                                        onClick={() => setStep(1)}
                                        className="flex-1 py-4 border border-gray-300 rounded-lg font-medium"
                                    >
                                        Back
                                    </button>
                                    <button
                                        onClick={handlePayment}
                                        disabled={isLoading}
                                        className="flex-1 py-4 bg-[#800020] text-white rounded-lg font-medium flex items-center justify-center gap-2 hover:bg-[#5c0017] transition-colors disabled:opacity-50"
                                    >
                                        {isLoading ? <Loader2 className="animate-spin" size={20} /> : `Pay $${total.toFixed(2)}`}
                                    </button>
                                </div>
                            </motion.div>
                        )}
                    </div>

                    {/* Order Summary */}
                    <div className="md:col-span-1">
                        <div className="bg-white dark:bg-gray-900 rounded-xl p-6 sticky top-24">
                            <h3 className="font-semibold mb-4">Order Summary</h3>

                            <div className="space-y-3 max-h-48 overflow-y-auto mb-4">
                                {items.map((item) => (
                                    <div key={`${item.product._id}-${item.size}`} className="flex justify-between text-sm">
                                        <span className="text-gray-600">
                                            {item.product.name} x{item.quantity}
                                        </span>
                                        <span>${((item.product.discountPrice || item.product.price) * item.quantity).toFixed(2)}</span>
                                    </div>
                                ))}
                            </div>

                            <div className="border-t pt-4 space-y-2">
                                <div className="flex justify-between text-sm text-gray-600">
                                    <span>Subtotal</span>
                                    <span>${subtotal.toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between text-sm text-gray-600">
                                    <span>Shipping</span>
                                    <span>{shipping === 0 ? 'FREE' : `$${shipping.toFixed(2)}`}</span>
                                </div>
                                <div className="flex justify-between text-sm text-gray-600">
                                    <span>Tax</span>
                                    <span>${tax.toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between font-bold text-lg pt-2 border-t mt-2">
                                    <span>Total</span>
                                    <span className="text-[#800020]">${total.toFixed(2)}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
