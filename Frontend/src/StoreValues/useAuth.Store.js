import { create } from "zustand";
import { axiosInstance } from "../lib/axios";
import toast from "react-hot-toast";
import { io } from "socket.io-client";
import { jwtDecode } from "jwt-decode";

const SOCKET_URL = import.meta.env.MODE === 'development'
    ? "http://localhost:5001"
    : import.meta.env.VITE_API_URL || "";

export const useAuth = create((set, get) => ({
    authuser: null,
    isSignup: false,
    isLogin: false,
    isSendOtp: false,
    isVerifyOtp: false,
    isUpdateProfile: false,
    isCheckAuth: true,
    onlineUsers: [],
    socket: null,

    checkAuth: async () => {
        try {
            const res = await axiosInstance.get('/auth/check');
            const authuser = res.data.user;

            if (authuser) {
                set({ authuser });
                localStorage.setItem('authuser', JSON.stringify(authuser));
                get().connectSocket();
            }
        } catch (error) {
            set({ authuser: null });
            localStorage.removeItem('authuser');
            console.log("Auth check failed:", error);
        } finally {
            set({ isCheckAuth: false });
        }
    },

    sendOtp: async (email) => {
        try {
            const res = await axiosInstance.post('/auth/send-otp', { email });
            if (res.status === 200) {
                toast.success('OTP sent successfully');
                set({ isSendOtp: true });
                return true;
            }
        } catch (error) {
            toast.error(error.response?.data?.message || "OTP send failed");
            return false;
        }
    },

    verifyOtp: async (email, otp) => {
        try {
            const res = await axiosInstance.post('/auth/verify-otp', { email, otp });
            if (res.status === 200) {
                toast.success('OTP verified successfully');
                set({ isVerifyOtp: true });
                return true;
            } else {
                toast.error('OTP verification failed');
                return false;
            }
        } catch (error) {
            toast.error('Error verifying OTP');
            return false;
        }
    },

    signup: async (email, password, name) => {
        try {
            const res = await axiosInstance.post('/auth/signup', { email, password, name });
            if (res.status === 201) {
                const authuser = res.data.user;
                set({ authuser, isSignup: true });
                localStorage.setItem('authuser', JSON.stringify(authuser));
                toast.success('Signup successful');
                get().connectSocket();
                return true;
            } else {
                toast.error(res.data.message || 'Signup failed');
                return false;
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Signup error');
            return false;
        }
    },

    login: async (email, password) => {
        try {
            const res = await axiosInstance.post('/auth/login', { email, password });
            if (res.status === 200) {
                const authuser = res.data.user;
                set({ authuser });
                localStorage.setItem('authuser', JSON.stringify(authuser));
                toast.success('Login successful');
                get().connectSocket();
                return true;
            } else {
                toast.error('Login failed');
                return false;
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Login error');
            return false;
        }
    },

    // Google OAuth login/signup
    googleAuth: async (credential) => {
        try {
            const decoded = jwtDecode(credential);
            const res = await axiosInstance.post('/auth/google', {
                googleId: decoded.sub,
                email: decoded.email,
                name: decoded.name,
                profilePicture: decoded.picture,
            });

            if (res.data.success) {
                const authuser = res.data.user;
                set({ authuser });
                localStorage.setItem('authuser', JSON.stringify(authuser));
                toast.success('Google login successful');
                get().connectSocket();
                return true;
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Google auth failed');
            return false;
        }
    },

    logout: async () => {
        try {
            await axiosInstance.post('/auth/logout');
            set({ authuser: null, onlineUsers: [] });
            localStorage.removeItem('authuser');
            toast.success("Logged out");
            get().disconnectSocket();
        } catch (error) {
            toast.error("Logout failed");
        }
    },

    forgotPassword: async (email, newPassword) => {
        try {
            const res = await axiosInstance.post('/auth/forgot-password', { email, newPassword });
            if (res.status === 200) {
                toast.success("Password updated");
                return true;
            }
        } catch (error) {
            toast.error(error.response?.data?.message || "Reset error");
            return false;
        }
    },

    updateProfile: async ({ name, profilePicture }) => {
        try {
            const payload = {};
            if (name) payload.name = name;
            if (profilePicture && profilePicture.trim() !== '') payload.profilePicture = profilePicture;

            if (Object.keys(payload).length === 0) return;

            await axiosInstance.put('/auth/update-profile', payload);

            // refresh user
            const check = await axiosInstance.get('/auth/check');
            const freshUser = check.data.user;
            set({ authuser: freshUser });
            localStorage.setItem('authuser', JSON.stringify(freshUser));

            toast.success('Profile updated');
        } catch (error) {
            toast.error('Update failed');
        }
    },

    connectSocket: () => {
        const { authuser, socket } = get();

        if (!authuser) {
            console.log("Cannot connect socket: No authenticated user");
            return;
        }

        // Don't reconnect if already connected
        if (socket?.connected) {
            return;
        }

        const newSocket = io(SOCKET_URL, {
            query: {
                userId: authuser._id
            },
            transports: ['websocket', 'polling'],
            reconnection: true,
            reconnectionAttempts: 5,
            reconnectionDelay: 1000,
        });

        newSocket.on('connect', () => {
            console.log('🔌 Socket connected:', newSocket.id);
        });

        newSocket.on('disconnect', (reason) => {
            console.log('🔌 Socket disconnected:', reason);
        });

        newSocket.on('connect_error', (error) => {
            console.error('Socket connection error:', error);
        });

        // Listen for online users (updated event name)
        newSocket.on('onlineUsers', (userIds) => {
            set({ onlineUsers: userIds });
        });

        // Legacy support for old event name
        newSocket.on('getOnlineUsers', (userIds) => {
            set({ onlineUsers: userIds });
        });

        set({ socket: newSocket });
    },

    disconnectSocket: () => {
        const { socket } = get();
        if (socket) {
            socket.disconnect();
            set({ socket: null, onlineUsers: [] });
        }
    }
}));
