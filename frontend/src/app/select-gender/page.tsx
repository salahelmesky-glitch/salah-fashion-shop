'use client';

import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { useGenderStore, useAuthStore } from '@/lib/store';
import { authAPI } from '@/lib/api';
import toast from 'react-hot-toast';

export default function SelectGenderPage() {
    const router = useRouter();
    const { setGender } = useGenderStore();
    const { user, isAuthenticated } = useAuthStore();

    const handleGenderSelect = async (gender: 'men' | 'women') => {
        try {
            setGender(gender);

            // Update gender in backend if authenticated
            if (isAuthenticated) {
                await authAPI.setGender(gender);
            }

            toast.success(`Welcome to ${gender === 'men' ? "Men's" : "Women's"} collection!`);
            router.push('/products');
        } catch (error) {
            console.error('Error setting gender:', error);
            router.push('/products');
        }
    };

    return (
        <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center p-4">
            <div className="w-full max-w-6xl">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-center mb-12"
                >
                    <h1 className="text-4xl md:text-5xl font-serif font-bold text-white mb-4">
                        Choose Your Style
                    </h1>
                    <p className="text-gray-400 text-lg">
                        Select your preference to see personalized collections
                    </p>
                </motion.div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* Men's Option */}
                    <motion.button
                        initial={{ opacity: 0, x: -50 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.2 }}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => handleGenderSelect('men')}
                        className="group relative h-[70vh] rounded-2xl overflow-hidden cursor-pointer"
                    >
                        {/* Background */}
                        <div className="absolute inset-0 bg-gradient-to-br from-gray-900 via-gray-800 to-[#800020]/50 transition-all duration-500 group-hover:from-[#800020]/80 group-hover:via-[#800020]/60 group-hover:to-[#800020]/40" />

                        {/* Pattern */}
                        <div className="absolute inset-0 opacity-10 group-hover:opacity-20 transition-opacity">
                            <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg width=\"40\" height=\"40\" viewBox=\"0 0 40 40\" xmlns=\"http://www.w3.org/2000/svg\"%3E%3Cg fill=\"%23ffffff\" fill-opacity=\"0.4\" fill-rule=\"evenodd\"%3E%3Cpath d=\"M0 40L40 0H20L0 20M40 40V20L20 40\"/%3E%3C/g%3E%3C/svg%3E')] bg-repeat" />
                        </div>

                        {/* Content */}
                        <div className="relative z-10 h-full flex flex-col items-center justify-center text-white p-8">
                            <motion.div
                                initial={{ scale: 0.9 }}
                                whileHover={{ scale: 1.1 }}
                                className="mb-8"
                            >
                                <div className="w-32 h-32 border-4 border-white/30 rounded-full flex items-center justify-center group-hover:border-white transition-colors">
                                    <svg className="w-16 h-16" fill="currentColor" viewBox="0 0 24 24">
                                        <path d="M12 2C9.38 2 7.25 4.13 7.25 6.75C7.25 9.37 9.38 11.5 12 11.5C14.62 11.5 16.75 9.37 16.75 6.75C16.75 4.13 14.62 2 12 2ZM12 14C7.58 14 4 15.79 4 18V20H20V18C20 15.79 16.42 14 12 14Z" />
                                    </svg>
                                </div>
                            </motion.div>

                            <h2 className="text-5xl font-serif font-bold mb-4">MEN</h2>
                            <p className="text-white/70 text-lg mb-8 max-w-xs text-center">
                                Sophisticated style for the modern gentleman
                            </p>

                            <div className="flex items-center gap-2 text-sm uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity">
                                <span>Explore Collection</span>
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                                </svg>
                            </div>
                        </div>

                        {/* Border Animation */}
                        <div className="absolute inset-0 border-2 border-transparent group-hover:border-white/30 rounded-2xl transition-colors" />
                    </motion.button>

                    {/* Women's Option */}
                    <motion.button
                        initial={{ opacity: 0, x: 50 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.3 }}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => handleGenderSelect('women')}
                        className="group relative h-[70vh] rounded-2xl overflow-hidden cursor-pointer"
                    >
                        {/* Background */}
                        <div className="absolute inset-0 bg-gradient-to-br from-gray-900 via-gray-800 to-[#d4af37]/30 transition-all duration-500 group-hover:from-[#d4af37]/60 group-hover:via-[#d4af37]/40 group-hover:to-[#d4af37]/20" />

                        {/* Pattern */}
                        <div className="absolute inset-0 opacity-10 group-hover:opacity-20 transition-opacity">
                            <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg width=\"40\" height=\"40\" viewBox=\"0 0 40 40\" xmlns=\"http://www.w3.org/2000/svg\"%3E%3Cg fill=\"%23ffffff\" fill-opacity=\"0.4\" fill-rule=\"evenodd\"%3E%3Ccircle cx=\"20\" cy=\"20\" r=\"3\"/%3E%3C/g%3E%3C/svg%3E')] bg-repeat" />
                        </div>

                        {/* Content */}
                        <div className="relative z-10 h-full flex flex-col items-center justify-center text-white p-8">
                            <motion.div
                                initial={{ scale: 0.9 }}
                                whileHover={{ scale: 1.1 }}
                                className="mb-8"
                            >
                                <div className="w-32 h-32 border-4 border-white/30 rounded-full flex items-center justify-center group-hover:border-[#d4af37] transition-colors">
                                    <svg className="w-16 h-16" fill="currentColor" viewBox="0 0 24 24">
                                        <path d="M12 2C9.38 2 7.25 4.13 7.25 6.75C7.25 9.37 9.38 11.5 12 11.5C14.62 11.5 16.75 9.37 16.75 6.75C16.75 4.13 14.62 2 12 2ZM12 14C7.58 14 4 15.79 4 18V20H20V18C20 15.79 16.42 14 12 14Z" />
                                    </svg>
                                </div>
                            </motion.div>

                            <h2 className="text-5xl font-serif font-bold mb-4">WOMEN</h2>
                            <p className="text-white/70 text-lg mb-8 max-w-xs text-center">
                                Timeless elegance meets contemporary design
                            </p>

                            <div className="flex items-center gap-2 text-sm uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity">
                                <span>Explore Collection</span>
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                                </svg>
                            </div>
                        </div>

                        {/* Border Animation */}
                        <div className="absolute inset-0 border-2 border-transparent group-hover:border-[#d4af37]/50 rounded-2xl transition-colors" />
                    </motion.button>
                </div>
            </div>
        </div>
    );
}
