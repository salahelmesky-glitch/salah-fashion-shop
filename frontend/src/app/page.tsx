'use client';

import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles, Crown, Star, TrendingUp } from 'lucide-react';
import { useGenderStore, useAuthStore } from '@/lib/store';

export default function Home() {
  const { isAuthenticated } = useAuthStore();
  const { selectedGender } = useGenderStore();

  // Redirect to gender selection if authenticated but no gender selected
  const getStartedLink = isAuthenticated
    ? (selectedGender ? '/products' : '/select-gender')
    : '/login';

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative h-screen flex items-center justify-center overflow-hidden">
        {/* Background Gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-[#0a0a0a] via-[#1a0a10] to-[#0a0a0a]" />

        {/* Animated Background Elements */}
        <div className="absolute inset-0 overflow-hidden">
          <motion.div
            animate={{
              rotate: 360,
              scale: [1, 1.2, 1],
            }}
            transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
            className="absolute -top-1/2 -right-1/2 w-full h-full bg-gradient-radial from-[#800020]/20 to-transparent rounded-full blur-3xl"
          />
          <motion.div
            animate={{
              rotate: -360,
            }}
            transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
            className="absolute -bottom-1/2 -left-1/2 w-full h-full bg-gradient-radial from-[#d4af37]/10 to-transparent rounded-full blur-3xl"
          />
        </div>

        {/* Hero Content */}
        <div className="relative z-10 text-center text-white px-4 max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <span className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 backdrop-blur-sm rounded-full text-sm mb-8 border border-white/20">
              <Sparkles size={16} className="text-[#d4af37]" />
              New Collection 2024
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-5xl md:text-7xl lg:text-8xl font-serif font-bold mb-6 leading-tight"
          >
            Redefine Your
            <span className="block bg-gradient-to-r from-[#800020] via-[#d4af37] to-[#800020] bg-clip-text text-transparent">
              Elegance
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="text-lg md:text-xl text-gray-300 mb-10 max-w-2xl mx-auto"
          >
            Discover our curated selection of premium fashion pieces crafted for those who appreciate the finer things in life.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Link
              href={getStartedLink}
              className="group px-8 py-4 bg-[#800020] text-white rounded-full font-medium flex items-center gap-2 hover:bg-[#5c0017] transition-all hover:gap-4"
            >
              Shop Now
              <ArrowRight size={20} className="transition-transform group-hover:translate-x-1" />
            </Link>
            <Link
              href="/products"
              className="px-8 py-4 border-2 border-white/30 text-white rounded-full font-medium hover:bg-white/10 transition-colors"
            >
              Explore Collection
            </Link>
          </motion.div>
        </div>

        {/* Scroll Indicator */}
        <motion.div
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="absolute bottom-10 left-1/2 -translate-x-1/2"
        >
          <div className="w-6 h-10 border-2 border-white/30 rounded-full flex items-start justify-center p-2">
            <motion.div
              animate={{ y: [0, 16, 0] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="w-1.5 h-1.5 bg-white rounded-full"
            />
          </div>
        </motion.div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white dark:bg-[#0a0a0a]">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { icon: Crown, title: 'Premium Quality', desc: 'Crafted with the finest materials' },
              { icon: TrendingUp, title: 'Latest Trends', desc: 'Stay ahead of fashion' },
              { icon: Star, title: 'Exclusive Designs', desc: 'Unique pieces for you' },
            ].map((feature, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.2 }}
                className="text-center p-8"
              >
                <div className="w-16 h-16 mx-auto mb-6 bg-gradient-to-br from-[#800020] to-[#d4af37] rounded-2xl flex items-center justify-center">
                  <feature.icon size={28} className="text-white" />
                </div>
                <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                <p className="text-gray-500">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Gender Selection CTA */}
      <section className="py-20 bg-gray-50 dark:bg-[#111]">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-serif font-bold mb-4">
              Shop by Category
            </h2>
            <p className="text-gray-500 text-lg">
              Explore our exclusive collections designed for you
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
            {/* Men's Collection */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              whileHover={{ y: -10 }}
              className="relative h-[500px] rounded-2xl overflow-hidden group cursor-pointer"
            >
              <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/80 z-10" />
              <div className="absolute inset-0 bg-[#800020]/0 group-hover:bg-[#800020]/20 transition-colors z-10" />
              <div className="absolute inset-0 bg-gray-900 flex items-center justify-center">
                <span className="text-8xl font-serif text-gray-800">MEN</span>
              </div>
              <div className="absolute bottom-0 left-0 right-0 p-8 z-20">
                <h3 className="text-3xl font-serif font-bold text-white mb-2">Men&apos;s Collection</h3>
                <p className="text-gray-300 mb-4">Sophisticated style for the modern gentleman</p>
                <Link
                  href="/products?gender=men"
                  className="inline-flex items-center gap-2 text-white group-hover:text-[#d4af37] transition-colors"
                >
                  Explore <ArrowRight size={18} />
                </Link>
              </div>
            </motion.div>

            {/* Women's Collection */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              whileHover={{ y: -10 }}
              className="relative h-[500px] rounded-2xl overflow-hidden group cursor-pointer"
            >
              <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/80 z-10" />
              <div className="absolute inset-0 bg-[#d4af37]/0 group-hover:bg-[#d4af37]/20 transition-colors z-10" />
              <div className="absolute inset-0 bg-gray-800 flex items-center justify-center">
                <span className="text-8xl font-serif text-gray-700">WOMEN</span>
              </div>
              <div className="absolute bottom-0 left-0 right-0 p-8 z-20">
                <h3 className="text-3xl font-serif font-bold text-white mb-2">Women&apos;s Collection</h3>
                <p className="text-gray-300 mb-4">Timeless elegance meets contemporary design</p>
                <Link
                  href="/products?gender=women"
                  className="inline-flex items-center gap-2 text-white group-hover:text-[#d4af37] transition-colors"
                >
                  Explore <ArrowRight size={18} />
                </Link>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Brand Story */}
      <section className="py-24 bg-[#0a0a0a] text-white relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-0 w-96 h-96 bg-[#800020] rounded-full filter blur-[100px]" />
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-[#d4af37] rounded-full filter blur-[100px]" />
        </div>

        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <span className="text-[#d4af37] tracking-widest text-sm uppercase">Our Story</span>
              <h2 className="text-4xl md:text-6xl font-serif font-bold mt-4 mb-8">
                Crafting Excellence Since 2020
              </h2>
              <p className="text-xl text-gray-400 leading-relaxed mb-8">
                At LUXE FASHION, we believe that luxury is not just about the price tag—it&apos;s about the experience.
                Every piece in our collection is carefully curated to deliver unparalleled quality,
                timeless design, and the confidence that comes with wearing something extraordinary.
              </p>
              <div className="flex flex-wrap justify-center gap-12 mt-12">
                {[
                  { number: '10K+', label: 'Happy Customers' },
                  { number: '500+', label: 'Premium Products' },
                  { number: '50+', label: 'Countries' },
                  { number: '99%', label: 'Satisfaction' },
                ].map((stat, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.1 }}
                  >
                    <div className="text-4xl font-bold bg-gradient-to-r from-[#800020] to-[#d4af37] bg-clip-text text-transparent">
                      {stat.number}
                    </div>
                    <div className="text-gray-500 mt-1">{stat.label}</div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-gradient-to-r from-[#800020] to-[#5c0017]">
        <div className="container mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-4xl md:text-5xl font-serif font-bold text-white mb-6">
              Ready to Elevate Your Style?
            </h2>
            <p className="text-xl text-white/80 mb-10 max-w-2xl mx-auto">
              Join thousands of fashion enthusiasts who trust LUXE FASHION for their wardrobe essentials.
            </p>
            <Link
              href={getStartedLink}
              className="inline-flex items-center gap-2 px-10 py-4 bg-white text-[#800020] rounded-full font-semibold hover:bg-gray-100 transition-colors"
            >
              Start Shopping
              <ArrowRight size={20} />
            </Link>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
