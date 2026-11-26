
import axios from "axios";
import { auth } from "../Firebase/firebase.config";

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL,
});

// Automatically attach Firebase ID token
api.interceptors.request.use(
    async (config) => {
        const currentUser = auth.currentUser;

        if (currentUser) {
            const token = await currentUser.getIdToken();

            config.headers = config.headers || {};
            config.headers.Authorization = `Bearer ${token}`;
        }

        return config;
    },
    (error) => Promise.reject(error)
);

export default api;
