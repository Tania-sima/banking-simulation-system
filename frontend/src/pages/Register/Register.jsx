
import { useState, useContext } from "react";
import { Link, useNavigate } from "react-router";

import api from "../../services/api";

import registerAnimation from "../../assets/animation/register.json";
import {Lottie} from "lottie-react";
import Swal from "sweetalert2";
import { Eye, EyeOff } from "lucide-react";
import { AuthContext } from "../../context/AuthProvider";
import { useBank } from "../../context/BankContext/BankContextProvider";
import { UnityPayLogo } from "../../components/Navbar";

const Register = () => {
    const { createUser, updateUser } = useContext(AuthContext);
    const { refreshUserProfile } = useBank();

    const navigate = useNavigate();

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const handleRegister = async (e) => {
        e.preventDefault();

        const form = e.target;

        const name = form.name.value.trim();
        const email = form.email.value.trim().toLowerCase();
        const password = form.password.value;
        const confirmPassword = form.confirmPassword.value;

        const accountNumber = form.accountNumber.value.trim();
        const nidNumber = form.nidNumber.value.trim();
        const transactionPin = form.transactionPin.value;
        const confirmTransactionPin = form.confirmTransactionPin.value;

        setError("");

        // Password validation
        if (!/[A-Z]/.test(password)) {
            setError("Password must contain at least one uppercase letter!");
            return;
        }

        if (!/[a-z]/.test(password)) {
            setError("Password must contain at least one lowercase letter!");
            return;
        }

        if (password.length < 6) {
            setError("Password must be at least 6 characters!");
            return;
        }

        if (password !== confirmPassword) {
            setError("Passwords do not match!");
            return;
        }

        // Account number validation
        if (!/^\d{12}$/.test(accountNumber)) {
            setError("Bank account number must be exactly 12 digits!");
            return;
        }

        // NID validation
        if (!/^(?:\d{10}|\d{13}|\d{17})$/.test(nidNumber)) {
            setError("NID must be 10, 13 or 17 digits!");
            return;
        }

        // Transaction PIN validation
        if (!/^\d{4}$/.test(transactionPin)) {
            setError("Transaction PIN must be exactly 4 digits!");
            return;
        }

        if (transactionPin !== confirmTransactionPin) {
            setError("Transaction PINs do not match!");
            return;
        }

        let firebaseUser = null;
        let backendRegistrationCompleted = false;

        try {
            setLoading(true);

            // Step 1: Verify existing bank account
            await api.post("/verify-bank-account", {
                accountNumber,
                email,
                nidNumber,
            });

            // Step 2: Create Firebase user
            const result = await createUser(email, password);

            firebaseUser = result.user;

            // Step 3: Update Firebase profile
            await updateUser({
                displayName: name,
            });

            // Step 4: Get Firebase ID token
            const token = await firebaseUser.getIdToken();

            // Step 5: Save user information in MongoDB
            const userData = {
                name,
                accountNumber,
                nidNumber,
                transactionPin,
            };

            const response = await api.post("/users", userData, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            backendRegistrationCompleted = true;

            console.log("Register user:", response.data);

            // Step 6: Refresh user profile and bank account data
            try {
                await refreshUserProfile();
            } catch (profileError) {
                console.error("Profile refresh failed:", profileError);
            }

            // Step 7: Success message
            await Swal.fire({
                icon: "success",
                title: "Registration Successful!",
                text: "Welcome to UnityPay. Your account has been created successfully.",
                confirmButtonColor: "#028090",
                timer: 2200,
                timerProgressBar: true,
            });

            // Step 8: Navigate to Dashboard
            navigate("/");

        } catch (error) {
            console.error("Registration Error:", error);

            // Firebase cleanup if backend registration failed
            if (firebaseUser && !backendRegistrationCompleted) {
                try {
                    await firebaseUser.delete();
                } catch (deleteError) {
                    console.error(
                        "Firebase cleanup failed:",
                        deleteError
                    );
                }
            }

            const errorMessage =
                error.response?.data?.message ||
                (error.code === "auth/email-already-in-use"
                    ? "This email is already registered. Please login."
                    : error.message || "Registration failed. Please try again.");

            setError(errorMessage);

            await Swal.fire({
                icon: "error",
                title: "Registration Failed!",
                text: errorMessage,
                confirmButtonColor: "#028090",
            });

        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#0B2545] via-[#028090] to-[#0B2545] px-4 py-10">

            <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-2 items-center gap-8 lg:gap-12">

                {/* Left Side - Lottie Animation */}
                <div className="flex flex-col items-center justify-center text-center text-white order-1 lg:order-1 py-2 sm:py-4 lg:py-0">

                    <div className="w-full max-w-[160px] sm:max-w-[180px] md:max-w-[250px] lg:max-w-md mx-auto">
                        <Lottie
                            src={registerAnimation}
                            loop
                            autoplay
                        />
                    </div>

                    <h2 className="text-2xl sm:text-3xl font-bold mt-2">
                        Join UnityPay
                    </h2>

                    <p className="text-white/75 text-sm sm:text-base mt-3 max-w-sm leading-relaxed">
                        Create your account and experience secure,
                        seamless and convenient banking with UnityPay.
                        Your financial journey starts here.
                    </p>

                </div>

                {/* Right Side - Registration Form */}
                <div className="w-full max-w-md mx-auto bg-white rounded-3xl shadow-xl p-6 sm:p-8 border border-slate-100 order-2 lg:order-2">

                    {/* UnityPay Logo */}
                    <div className="flex justify-center mb-7">
                        <UnityPayLogo
                            showTagline={true}
                            iconSize={55}
                            textSize="text-2xl"
                        />
                    </div>

                    {/* Header */}
                    <div className="text-center mb-8">
                        <h1 className="text-3xl font-bold text-[#0B2545]">
                            Create Account
                        </h1>

                        <p className="text-slate-500 mt-2 text-sm">
                            Join UnityPay Banking
                        </p>
                    </div>

                    {/* Registration Form */}
                    <form onSubmit={handleRegister} className="space-y-5">

                        {/* Full Name */}
                        <div>
                            <label className="block text-sm font-semibold text-slate-700 mb-2">
                                Full Name
                            </label>

                            <input
                                type="text"
                                name="name"
                                placeholder="Enter your full name"
                                required
                                className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm text-[#0B2545] placeholder:text-slate-400 outline-none transition focus:border-[#028090] focus:ring-2 focus:ring-[#028090]/10"
                            />
                        </div>

                        {/* Email */}
                        <div>
                            <label className="block text-sm font-semibold text-slate-700 mb-2">
                                Email Address
                            </label>

                            <input
                                type="email"
                                name="email"
                                autoComplete="username"
                                placeholder="Enter your email"
                                required
                                className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm text-[#0B2545] placeholder:text-slate-400 outline-none transition focus:border-[#028090] focus:ring-2 focus:ring-[#028090]/10"
                            />
                        </div>

                        {/* Bank Account Number */}
                        <div>
                            <label className="block text-sm font-semibold text-slate-700 mb-2">
                                Bank Account Number
                            </label>

                            <input
                                type="text"
                                name="accountNumber"
                                placeholder="Enter your bank account number"
                                inputMode="numeric"
                                maxLength={12}
                                pattern="[0-9]{12}"
                                required
                                className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm text-[#0B2545] placeholder:text-slate-400 outline-none transition focus:border-[#028090] focus:ring-2 focus:ring-[#028090]/10"
                            />
                        </div>

                        {/* NID Number */}
                        <div>
                            <label className="block text-sm font-semibold text-slate-700 mb-2">
                                NID Number
                            </label>

                            <input
                                type="text"
                                name="nidNumber"
                                placeholder="Enter your NID number"
                                inputMode="numeric"
                                maxLength={17}
                                required
                                className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm text-[#0B2545] placeholder:text-slate-400 outline-none transition focus:border-[#028090] focus:ring-2 focus:ring-[#028090]/10"
                            />
                        </div>

                        {/* Transaction PIN */}
                        <div>
                            <label className="block text-sm font-semibold text-slate-700 mb-2">
                                4-Digit Transaction PIN
                            </label>

                            <input
                                type="password"
                                name="transactionPin"
                                autoComplete="new-password"
                                placeholder="Enter 4-digit PIN"
                                inputMode="numeric"
                                maxLength={4}
                                pattern="[0-9]{4}"
                                required
                                className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm text-[#0B2545] placeholder:text-slate-400 outline-none transition focus:border-[#028090] focus:ring-2 focus:ring-[#028090]/10"
                            />
                        </div>

                        {/* Confirm Transaction PIN */}
                        <div>
                            <label className="block text-sm font-semibold text-slate-700 mb-2">
                                Confirm Transaction PIN
                            </label>

                            <input
                                type="password"
                                name="confirmTransactionPin"
                                autoComplete="new-password"
                                placeholder="Confirm 4-digit PIN"
                                inputMode="numeric"
                                maxLength={4}
                                pattern="[0-9]{4}"
                                required
                                className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm text-[#0B2545] placeholder:text-slate-400 outline-none transition focus:border-[#028090] focus:ring-2 focus:ring-[#028090]/10"
                            />
                        </div>

                        {/* Password */}
                        <div>
                            <label className="block text-sm font-semibold text-slate-700 mb-2">
                                Password
                            </label>

                            <div className="relative">
                                <input
                                    type={showPassword ? "text" : "password"}
                                    name="password"
                                    autoComplete="new-password"
                                    placeholder="Enter password"
                                    required
                                    className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm text-[#0B2545] placeholder:text-slate-400 outline-none transition focus:border-[#028090] focus:ring-2 focus:ring-[#028090]/10"
                                />

                                <button
                                    type="button"

                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#028090] cursor-pointer"
                                >
                                    {showPassword ? (
                                        <EyeOff size={18} />
                                    ) : (
                                        <Eye size={18} />
                                    )}
                                </button>
                            </div>
                        </div>

                        {/* Confirm Password */}
                        <div>
                            <label className="block text-sm font-semibold text-slate-700 mb-2">
                                Confirm Password
                            </label>

                            <div className="relative">
                                <input
                                    type={showConfirmPassword ? "text" : "password"}
                                    name="confirmPassword"
                                    autoComplete="new-password"
                                    placeholder="Confirm password"
                                    required
                                    className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm text-[#0B2545] placeholder:text-slate-400 outline-none transition focus:border-[#028090] focus:ring-2 focus:ring-[#028090]/10"
                                />

                                <button
                                    type="button"
                                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#028090] cursor-pointer"
                                >
                                    {showConfirmPassword ? (
                                        <EyeOff size={18} />
                                    ) : (
                                        <Eye size={18} />
                                    )}
                                </button>
                            </div>
                        </div>

                        {/* Error Message */}
                        {error && (
                            <p className="bg-red-50 border border-red-100 text-red-600 text-sm rounded-xl px-4 py-3">
                                {error}
                            </p>
                        )}

                        {/* Submit Button */}
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-[#028090] hover:bg-[#0077B6] text-white font-semibold py-3 rounded-xl transition duration-300 shadow-sm cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                        >
                            {loading ? "Creating Account..." : "Create Account"}
                        </button>

                    </form>

                    {/* Login Link */}
                    <p className="text-center text-slate-500 text-sm mt-7">
                        Already have an account?{" "}
                        <Link
                            to="/login"
                            className="text-[#028090] font-bold hover:text-[#0077B6] transition"
                        >
                            Login
                        </Link>
                    </p>

                    <p className="text-center text-xs text-slate-400 mt-6">
                        Secure Banking Experience with UnityPay
                    </p>

                </div>

            </div>
        </div>
    );
};

export default Register;
