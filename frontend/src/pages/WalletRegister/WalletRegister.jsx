
import React, { useContext, useEffect, useState } from "react";
import { AuthContext } from "../../context/AuthProvider";
import PhoneRecaptcha from "../../components/PhoneRecaptcha";
import api from "../../services/api";
import { updateProfile } from "firebase/auth";
import { Link, useNavigate } from "react-router-dom";
import { useBank } from "../../context/BankContext/BankContextProvider";

const WalletRegister = () => {
    const {
        user,
        sendPhoneOtp,
        linkPhoneOtp
    } = useContext(AuthContext);

    const { refreshUserProfile } = useBank();

    const navigate = useNavigate();

    const isBankCustomer = Boolean(user);

    const [formData, setFormData] = useState({
        name: "",
        phoneNumber: "",
        nidNumber: "",
        dateOfBirth: "",
        transactionPin: "",
        confirmPin: ""
    });

    const [otp, setOtp] = useState("");
    const [verifier, setVerifier] = useState(null);
    const [confirmation, setConfirmation] = useState(null);

    const [loading, setLoading] = useState(false);
    const [registrationComplete, setRegistrationComplete] = useState(false);

    const [message, setMessage] = useState({
        type: "",
        text: ""
    });

    // Set existing bank customer name
    useEffect(() => {
        if (isBankCustomer) {
            setFormData(prev => ({
                ...prev,
                name: user.displayName || ""
            }));
        }
    }, [user, isBankCustomer]);

    const inputClass =
        "w-full px-4 py-3 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500";

    // Handle input changes
    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    // reCAPTCHA verifier
    const handleVerifierReady = (recaptchaVerifier) => {
        setVerifier(recaptchaVerifier);
    };

    // Validate form
    const validateForm = () => {
        if (!formData.phoneNumber.trim()) {
            setMessage({
                type: "error",
                text: "Please enter your phone number."
            });
            return false;
        }

        if (!/^\+8801[3-9]\d{8}$/.test(formData.phoneNumber.trim())) {
            setMessage({
                type: "error",
                text: "Enter a valid Bangladesh phone number. Example: +8801XXXXXXXXX"
            });
            return false;
        }

        if (!isBankCustomer) {
            if (!formData.name.trim()) {
                setMessage({
                    type: "error",
                    text: "Please enter your full name."
                });
                return false;
            }

            if (!/^(?:\d{10}|\d{13}|\d{17})$/.test(formData.nidNumber)) {
                setMessage({
                    type: "error",
                    text: "NID number must contain 10, 13 or 17 digits."
                });
                return false;
            }

            if (!formData.dateOfBirth) {
                setMessage({
                    type: "error",
                    text: "Please select your date of birth."
                });
                return false;
            }

            if (!/^\d{4}$/.test(formData.transactionPin)) {
                setMessage({
                    type: "error",
                    text: "Transaction PIN must be exactly 4 digits."
                });
                return false;
            }

            if (formData.transactionPin !== formData.confirmPin) {
                setMessage({
                    type: "error",
                    text: "Transaction PIN does not match."
                });
                return false;
            }
        }

        return true;
    };

    // Send OTP
    const handleSendOtp = async () => {
        setMessage({
            type: "",
            text: ""
        });

        if (!validateForm()) return;

        if (!verifier) {
            setMessage({
                type: "error",
                text: "Please complete the reCAPTCHA verification."
            });
            return;
        }

        try {
            setLoading(true);

            const phoneNumber = formData.phoneNumber.trim();

            let confirmationResult;

            if (isBankCustomer) {
                // Link phone with existing Firebase user
                confirmationResult = await linkPhoneOtp(
                    phoneNumber,
                    verifier
                );
            } else {
                // Standalone wallet customer
                confirmationResult = await sendPhoneOtp(
                    phoneNumber,
                    verifier
                );
            }

            setConfirmation(confirmationResult);

            setMessage({
                type: "success",
                text: "OTP sent successfully. Please check your phone."
            });

        } catch (error) {
            console.error("Send OTP Error:", error);

            setMessage({
                type: "error",
                text: error.message || "Failed to send OTP."
            });

        } finally {
            setLoading(false);
        }
    };

    // Create wallet in MongoDB
    const createWallet = async (firebaseUser) => {
        try {
            if (!firebaseUser) {
                throw new Error("Firebase authentication failed.");
            }

            // Set display name for standalone customers
            if (!isBankCustomer && !firebaseUser.displayName) {
                await updateProfile(firebaseUser, {
                    displayName: formData.name.trim()
                });
            }

            // Get updated Firebase ID token
            const token = await firebaseUser.getIdToken(true);

            // Create wallet in backend
            const response = await api.post(
                "/wallet-register",
                {
                    name: formData.name.trim(),
                    nidNumber: formData.nidNumber,
                    dateOfBirth: formData.dateOfBirth,
                    transactionPin: formData.transactionPin
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            console.log("Wallet Registration:", response.data);

            // Refresh profile after successful wallet creation
            try {
                await refreshUserProfile(firebaseUser);
            } catch (refreshError) {
                console.error(
                    "Wallet profile refresh failed:",
                    refreshError
                );
            }

            setRegistrationComplete(true);

            setMessage({
                type: "success",
                text: response.data.message ||
                    "UnityPay Wallet created successfully!"
            });

        } catch (error) {
            console.error("Wallet Creation Error:", error);

            setRegistrationComplete(false);

            setMessage({
                type: "error",
                text:
                    error.response?.data?.message ||
                    error.message ||
                    "Failed to create wallet."
            });
        }
    };

    // Verify OTP
    const handleVerifyOtp = async (e) => {
        e.preventDefault();

        if (!confirmation) {
            setMessage({
                type: "error",
                text: "Please request an OTP first."
            });
            return;
        }

        if (!otp || !/^\d{6}$/.test(otp)) {
            setMessage({
                type: "error",
                text: "Please enter a valid 6-digit OTP."
            });
            return;
        }

        try {
            setLoading(true);

            const userCredential = await confirmation.confirm(otp);

            const firebaseUser = userCredential.user;

            setMessage({
                type: "success",
                text: "Phone number verified successfully."
            });

            await createWallet(firebaseUser);

        } catch (error) {
            console.error("OTP Verification Error:", error);

            setMessage({
                type: "error",
                text:
                    error.response?.data?.message ||
                    error.message ||
                    "Invalid OTP. Please try again."
            });

        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4 py-10">

            <div className="w-full max-w-xl bg-white rounded-2xl shadow-lg p-6 md:p-8">

                <div className="text-center mb-8">
                    <h2 className="text-3xl font-bold text-[#0B2545]">
                        Create UnityPay Wallet
                    </h2>

                    <p className="text-slate-500 mt-2">
                        Create your digital wallet with UnityPay.
                    </p>
                </div>

                {registrationComplete ? (

                    // Wallet Success Screen
                    <div className="text-center py-8">

                        <div className="text-5xl text-green-500 mb-4">
                            ✓
                        </div>

                        <h3 className="text-2xl font-bold text-[#0B2545]">
                            Wallet Created Successfully!
                        </h3>

                        <p className="text-slate-500 mt-3">
                            Your UnityPay wallet is ready to use.
                        </p>

                        <button
                            type="button"
                            onClick={() => navigate("/")}
                            className="mt-6 px-6 py-3 bg-[#028090] hover:bg-[#026b78] text-white rounded-lg font-semibold transition"
                        >
                            Go to Dashboard
                        </button>

                    </div>

                ) : (

                    <form onSubmit={handleVerifyOtp}>

                        {/* Full Name */}
                        <div className="mb-5">
                            <label className="block text-sm font-semibold text-slate-700 mb-2">
                                Full Name
                            </label>

                            <input
                                type="text"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                placeholder="Enter your full name"
                                readOnly={isBankCustomer}
                                disabled={Boolean(confirmation)}
                                className={`${inputClass} ${
                                    isBankCustomer
                                        ? "bg-slate-100 text-slate-500 cursor-not-allowed"
                                        : "bg-white"
                                }`}
                            />

                            {isBankCustomer && (
                                <p className="text-xs text-slate-400 mt-1">
                                    Your registered bank account name cannot be changed.
                                </p>
                            )}
                        </div>

                        {/* Phone Number */}
                        <div className="mb-5">
                            <label className="block text-sm font-semibold text-slate-700 mb-2">
                                Phone Number
                            </label>

                            <input
                                type="tel"
                                name="phoneNumber"
                                value={formData.phoneNumber}
                                onChange={handleChange}
                                placeholder="+8801XXXXXXXXX"
                                disabled={Boolean(confirmation)}
                                className={inputClass}
                            />
                        </div>

                        {/* Standalone Wallet Customer Fields */}
                        {!isBankCustomer && (
                            <>
                                <div className="mb-5">
                                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                                        NID Number
                                    </label>

                                    <input
                                        type="text"
                                        name="nidNumber"
                                        value={formData.nidNumber}
                                        onChange={handleChange}
                                        placeholder="Enter your NID number"
                                        maxLength={17}
                                        inputMode="numeric"
                                        disabled={Boolean(confirmation)}
                                        className={inputClass}
                                    />
                                </div>

                                <div className="mb-5">
                                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                                        Date of Birth
                                    </label>

                                    <input
                                        type="date"
                                        name="dateOfBirth"
                                        value={formData.dateOfBirth}
                                        onChange={handleChange}
                                        disabled={Boolean(confirmation)}
                                        className={inputClass}
                                    />
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5">

                                    <div>
                                        <label className="block text-sm font-semibold text-slate-700 mb-2">
                                            Transaction PIN
                                        </label>

                                        <input
                                            type="password"
                                            name="transactionPin"
                                            value={formData.transactionPin}
                                            onChange={handleChange}
                                            placeholder="4-digit PIN"
                                            maxLength={4}
                                            inputMode="numeric"
                                            autoComplete="new-password"
                                            disabled={Boolean(confirmation)}
                                            className={inputClass}
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-semibold text-slate-700 mb-2">
                                            Confirm PIN
                                        </label>

                                        <input
                                            type="password"
                                            name="confirmPin"
                                            value={formData.confirmPin}
                                            onChange={handleChange}
                                            placeholder="Confirm PIN"
                                            maxLength={4}
                                            inputMode="numeric"
                                            autoComplete="new-password"
                                            disabled={Boolean(confirmation)}
                                            className={inputClass}
                                        />
                                    </div>

                                </div>
                            </>
                        )}

                        {/* reCAPTCHA and Send OTP */}
                        {!confirmation && (
                            <>
                                <div className="mb-5">
                                    <label className="block text-sm font-semibold text-slate-700 mb-3">
                                        Verify reCAPTCHA
                                    </label>

                                    <PhoneRecaptcha
                                        onVerifierReady={handleVerifierReady}
                                    />
                                </div>

                                <button
                                    type="button"
                                    onClick={handleSendOtp}
                                    disabled={loading || !verifier}
                                    className="w-full py-3 bg-[#028090] hover:bg-[#026b78] disabled:bg-slate-400 text-white font-semibold rounded-lg transition"
                                >
                                    {loading ? "Sending OTP..." : "Send OTP"}
                                </button>
                            </>
                        )}

                        {/* OTP Input */}
                        {confirmation && (
                            <div className="mt-6 w-full">

                                <label className="block text-sm font-semibold text-slate-700 mb-4">
                                    Enter Your OTP
                                </label>

                                <div className="flex justify-center">
                                    <label className="otp otp-xl">
                                        <span></span>
                                        <span></span>
                                        <span></span>
                                        <span></span>
                                        <span></span>
                                        <span></span>

                                        <input
                                            type="text"
                                            name="otp"
                                            value={otp}
                                            onChange={(e) =>
                                                setOtp(
                                                    e.target.value
                                                        .replace(/\D/g, "")
                                                        .slice(0, 6)
                                                )
                                            }
                                            autoComplete="one-time-code"
                                            inputMode="numeric"
                                            maxLength={6}
                                            pattern="[0-9]{6}"
                                            required
                                        />
                                    </label>
                                </div>

                                <button
                                    type="submit"
                                    disabled={loading || otp.length !== 6}
                                    className="w-full mt-6 py-3 bg-[#028090] hover:bg-[#026b78] disabled:bg-slate-400 text-white font-semibold rounded-lg transition"
                                >
                                    {loading
                                        ? "Verifying..."
                                        : "Verify OTP & Create Wallet"}
                                </button>

                            </div>
                        )}

                        {/* Message */}
                        {message.text && (
                            <div
                                className={`mt-5 p-3 rounded-lg text-sm ${
                                    message.type === "success"
                                        ? "bg-green-50 text-green-700"
                                        : "bg-red-50 text-red-600"
                                }`}
                            >
                                {message.text}
                            </div>
                        )}

                    </form>
                )}

                {/* Show Back link only before successful registration */}
                {!registrationComplete && (
                    <div className="text-center mt-6">
                        <Link
                            to="/"
                            className="text-teal-700 hover:underline text-sm font-medium"
                        >
                            Back to Dashboard
                        </Link>
                    </div>
                )}

            </div>
        </div>
    );
};

export default WalletRegister;
