import { create } from 'zustand';
import api from '@/lib/api';

interface User {
    id: string;
    name: string | null;
    email: string;
}

interface AuthState {
    user: User | null;
    token: string | null;
    isAuthenticated: boolean;
    login: (credentials: any) => Promise<void>;
    register: (details: any) => Promise<void>;
    logout: () => void;
    checkAuth: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
    user: null,
    token: null,
    isAuthenticated: false,

    login: async (credentials) => {
        const response = await api.post('/auth/login', credentials);
        const { token, ...user } = response.data;
        localStorage.setItem('marvedge_token', token);
        set({ user, token, isAuthenticated: true });
    },

    register: async (details) => {
        const response = await api.post('/auth/register', details);
        const { token, ...user } = response.data;
        localStorage.setItem('marvedge_token', token);
        set({ user, token, isAuthenticated: true });
    },

    logout: () => {
        localStorage.removeItem('marvedge_token');
        set({ user: null, token: null, isAuthenticated: false });
    },

    checkAuth: async () => {
        const token = localStorage.getItem('marvedge_token');
        if (token && !get().isAuthenticated) {
            try {
                const response = await api.get('/auth/me');
                set({ user: response.data, token, isAuthenticated: true });
            } catch (error) {
                get().logout();
            }
        }
    }
}));