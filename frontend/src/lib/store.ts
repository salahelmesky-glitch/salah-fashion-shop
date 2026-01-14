import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// Types
export interface User {
    id: string;
    name: string;
    email: string;
    phone?: string;
    gender?: 'men' | 'women' | null;
    avatar?: string;
    role: 'user' | 'admin';
    address?: {
        street?: string;
        city?: string;
        state?: string;
        zipCode?: string;
        country?: string;
    };
}

export interface Product {
    _id: string;
    name: string;
    slug: string;
    description: string;
    shortDescription?: string;
    price: number;
    discountPrice?: number;
    images: { url: string; alt?: string; isPrimary?: boolean }[];
    category: { _id: string; name: string; slug: string };
    gender: 'men' | 'women' | 'unisex';
    sizes: { size: string; stock: number }[];
    colors: { name: string; hexCode: string; stock: number }[];
    totalStock: number;
    featured: boolean;
    isNew: boolean;
    ratings: { average: number; count: number };
    primaryImage?: string;
    isOnSale?: boolean;
    salePercentage?: number;
}

export interface CartItem {
    product: Product;
    quantity: number;
    size?: string;
    color?: string;
}

// Auth Store
interface AuthState {
    user: User | null;
    token: string | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    setUser: (user: User | null) => void;
    setToken: (token: string | null) => void;
    login: (user: User, token: string) => void;
    logout: () => void;
    setLoading: (loading: boolean) => void;
}

export const useAuthStore = create<AuthState>()(
    persist(
        (set) => ({
            user: null,
            token: null,
            isAuthenticated: false,
            isLoading: true,
            setUser: (user) => set({ user, isAuthenticated: !!user }),
            setToken: (token) => set({ token }),
            login: (user, token) => set({ user, token, isAuthenticated: true, isLoading: false }),
            logout: () => {
                localStorage.removeItem('token');
                set({ user: null, token: null, isAuthenticated: false });
            },
            setLoading: (isLoading) => set({ isLoading }),
        }),
        {
            name: 'auth-storage',
            partialize: (state) => ({ user: state.user, token: state.token }),
        }
    )
);

// Cart Store
interface CartState {
    items: CartItem[];
    addItem: (item: CartItem) => void;
    removeItem: (productId: string, size?: string, color?: string) => void;
    updateQuantity: (productId: string, quantity: number, size?: string, color?: string) => void;
    clearCart: () => void;
    getTotalItems: () => number;
    getTotalPrice: () => number;
}

export const useCartStore = create<CartState>()(
    persist(
        (set, get) => ({
            items: [],
            addItem: (item) => {
                set((state) => {
                    const existingItemIndex = state.items.findIndex(
                        (i) =>
                            i.product._id === item.product._id &&
                            i.size === item.size &&
                            i.color === item.color
                    );

                    if (existingItemIndex > -1) {
                        const updatedItems = [...state.items];
                        updatedItems[existingItemIndex].quantity += item.quantity;
                        return { items: updatedItems };
                    }

                    return { items: [...state.items, item] };
                });
            },
            removeItem: (productId, size, color) => {
                set((state) => ({
                    items: state.items.filter(
                        (i) =>
                            !(i.product._id === productId && i.size === size && i.color === color)
                    ),
                }));
            },
            updateQuantity: (productId, quantity, size, color) => {
                set((state) => ({
                    items: state.items.map((i) =>
                        i.product._id === productId && i.size === size && i.color === color
                            ? { ...i, quantity }
                            : i
                    ),
                }));
            },
            clearCart: () => set({ items: [] }),
            getTotalItems: () => {
                return get().items.reduce((total, item) => total + item.quantity, 0);
            },
            getTotalPrice: () => {
                return get().items.reduce((total, item) => {
                    const price = item.product.discountPrice || item.product.price;
                    return total + price * item.quantity;
                }, 0);
            },
        }),
        {
            name: 'cart-storage',
        }
    )
);

// Wishlist Store
interface WishlistState {
    items: Product[];
    addItem: (product: Product) => void;
    removeItem: (productId: string) => void;
    isInWishlist: (productId: string) => boolean;
    clearWishlist: () => void;
}

export const useWishlistStore = create<WishlistState>()(
    persist(
        (set, get) => ({
            items: [],
            addItem: (product) => {
                set((state) => {
                    if (state.items.some((p) => p._id === product._id)) {
                        return state;
                    }
                    return { items: [...state.items, product] };
                });
            },
            removeItem: (productId) => {
                set((state) => ({
                    items: state.items.filter((p) => p._id !== productId),
                }));
            },
            isInWishlist: (productId) => {
                return get().items.some((p) => p._id === productId);
            },
            clearWishlist: () => set({ items: [] }),
        }),
        {
            name: 'wishlist-storage',
        }
    )
);

// Theme Store
interface ThemeState {
    isDark: boolean;
    toggleTheme: () => void;
    setTheme: (isDark: boolean) => void;
}

export const useThemeStore = create<ThemeState>()(
    persist(
        (set) => ({
            isDark: false,
            toggleTheme: () => set((state) => ({ isDark: !state.isDark })),
            setTheme: (isDark) => set({ isDark }),
        }),
        {
            name: 'theme-storage',
        }
    )
);

// Gender Preference Store
interface GenderState {
    selectedGender: 'men' | 'women' | null;
    setGender: (gender: 'men' | 'women') => void;
    clearGender: () => void;
}

export const useGenderStore = create<GenderState>()(
    persist(
        (set) => ({
            selectedGender: null,
            setGender: (gender) => set({ selectedGender: gender }),
            clearGender: () => set({ selectedGender: null }),
        }),
        {
            name: 'gender-storage',
        }
    )
);
