
import {
    createUserWithEmailAndPassword,
    onAuthStateChanged,
    signInWithEmailAndPassword,
    signOut,
    updateProfile,
    signInWithPhoneNumber,
    linkWithPhoneNumber
} from 'firebase/auth';

import React, {
    createContext,
    useEffect,
    useState
} from 'react';
import { auth } from '../Firebase/firebase.config';



export const AuthContext = createContext(null);

const AuthProvider = ({ children }) => {

    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // Register user with email and password
    const createUser = (email, password) => {
        return createUserWithEmailAndPassword(auth, email, password);
    };

    // Login user with email and password
    const loginUser = (email, password) => {
        return signInWithEmailAndPassword(auth, email, password);
    };

    // Logout user
    const logoutUser = () => {
        return signOut(auth);
    };

    // Update user profile
    const updateUser = (updateData) => {
        return updateProfile(auth.currentUser, updateData);
    };

    // Send OTP for standalone wallet registration
    const sendPhoneOtp = (phoneNumber, recaptchaVerifier) => {
        return signInWithPhoneNumber(
            auth,
            phoneNumber,
            recaptchaVerifier
        );
    };

    // Send OTP to link phone with existing bank customer
    const linkPhoneOtp = (phoneNumber, recaptchaVerifier) => {

        if (!auth.currentUser) {
            throw new Error("Please login first.");
        }

        return linkWithPhoneNumber(
            auth.currentUser,
            phoneNumber,
            recaptchaVerifier
        );
    };

    // Observe authentication state
    useEffect(() => {

        const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
            setUser(currentUser);
            setLoading(false);
        });

        return () => unsubscribe();

    }, []);

    const authInfo = {
        user,
        loading,
        loginUser,
        logoutUser,
        createUser,
        updateUser,
        sendPhoneOtp,
        linkPhoneOtp
    };

    return (
        <AuthContext.Provider value={authInfo}>
            {children}
        </AuthContext.Provider>
    );
};

export default AuthProvider;
