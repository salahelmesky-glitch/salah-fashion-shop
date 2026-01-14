import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
    withCredentials: true,
});

// Request interceptor to add auth token
api.interceptors.request.use(
    (config) => {
        const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Response interceptor for error handling
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            if (typeof window !== 'undefined') {
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                window.location.href = '/login';
            }
        }
        return Promise.reject(error);
    }
);

// Auth API
export const authAPI = {
    register: (data: { name: string; email: string; password: string; phone?: string }) =>
        api.post('/auth/register', data),
    login: (data: { email: string; password: string }) =>
        api.post('/auth/login', data),
    getMe: () => api.get('/auth/me'),
    updateProfile: (data: any) => api.put('/auth/update', data),
    updatePassword: (data: { currentPassword: string; newPassword: string }) =>
        api.put('/auth/password', data),
    setGender: (gender: 'men' | 'women') => api.put('/auth/gender', { gender }),
    logout: () => api.post('/auth/logout'),
};

// Products API
export const productsAPI = {
    getAll: (params?: {
        page?: number;
        limit?: number;
        gender?: string;
        category?: string;
        minPrice?: number;
        maxPrice?: number;
        size?: string;
        color?: string;
        sort?: string;
        search?: string;
        featured?: boolean;
    }) => api.get('/products', { params }),
    getById: (id: string) => api.get(`/products/${id}`),
    getByGender: (gender: string, params?: any) =>
        api.get(`/products/gender/${gender}`, { params }),
    getFeatured: (params?: { limit?: number; gender?: string }) =>
        api.get('/products/featured', { params }),
    getNewArrivals: (params?: { limit?: number; gender?: string }) =>
        api.get('/products/new-arrivals', { params }),
    addReview: (id: string, data: { rating: number; comment: string }) =>
        api.post(`/products/${id}/reviews`, data),
};

// Categories API
export const categoriesAPI = {
    getAll: (params?: { gender?: string }) => api.get('/categories', { params }),
    getById: (id: string) => api.get(`/categories/${id}`),
};

// Orders API
export const ordersAPI = {
    getAll: (params?: { page?: number; limit?: number; status?: string }) =>
        api.get('/orders', { params }),
    getById: (id: string) => api.get(`/orders/${id}`),
    create: (data: any) => api.post('/orders', data),
    cancel: (id: string) => api.put(`/orders/${id}/cancel`),
};

// Payments API
export const paymentsAPI = {
    createPaymentIntent: (orderId: string) =>
        api.post('/payments/create-intent', { orderId }),
    confirmPayment: (paymentIntentId: string, orderId: string) =>
        api.post('/payments/confirm', { paymentIntentId, orderId }),
    getHistory: (params?: { page?: number; limit?: number }) =>
        api.get('/payments/history', { params }),
    getInvoice: (id: string) => api.get(`/payments/invoice/${id}`),
};

// Wishlist API
export const wishlistAPI = {
    get: () => api.get('/users/wishlist'),
    add: (productId: string) => api.post(`/users/wishlist/${productId}`),
    remove: (productId: string) => api.delete(`/users/wishlist/${productId}`),
};

export default api;
