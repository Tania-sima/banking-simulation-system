
import { useState, useContext } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { AuthContext } from "../../context/AuthProvider";
import { UnityPayLogo } from "../../components/Navbar";
import { Lottie } from "lottie-react";
import loginAnimation from '../../assets/animation/login2.json';
import Swal from "sweetalert2";
import api from "../../services/api";


const Login = () => {
    const { loginUser } = useContext(AuthContext);
    const navigate = useNavigate();
    const location = useLocation();

    const from = location.state?.from?.pathname || '/';

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
               

    const handleLogin = async (e) => {
        e.preventDefault();

        const form = e.target;
        const email = form.email.value.trim();
        const password = form.password.value;

        setError("");

        try {
            setLoading(true);

            const result = await loginUser(email, password);

            const token = await result.user.getIdToken();

            console.log("Login successful");
            const response = await api.get("/protected",{
                headers:{
                    Authorization:`Bearer ${token}`
                }
            });

            

            console.log("Logged in user:", result.user);
            await Swal.fire({
            icon: "success",
            title: "Login Successful!",
            text: "Welcome back to UnityPay.",
            confirmButtonColor: "#028090",
            timer: 1800,
            timerProgressBar: true
        });
            

          const role = response.data.user?.role;
          console.log("Logged in user role:", role);

            if (role === "admin") {
                navigate("/admin", { replace: true });
            } else {
                navigate("/", { replace: true });
}

        } catch (error) {
           if (error.code === "auth/invalid-credential") {
            setError("Invalid email or password!");
        } else {
            setError(error.message);
        }
         Swal.fire({
            icon: "error",
            title: "Login Failed!",
            text: error.code === "auth/invalid-credential"
                ? "Please check your email and password."
                : error.message,
            confirmButtonColor: "#028090"
        });

        } 
        finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#0B2545] via-[#028090] to-[#0B2545] px-4 py-10">

            <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-2 items-center gap-8 lg:gap-12">

                {/* Left Side - Lottie Animation */}
                 <div className="flex flex-col items-center justify-center text-center text-white order-1 lg:order-1 py-2 sm:py-4 lg:py-0">

                    <div className="w-full max-w-[160px] sm:max-w-[180px] md:max-w-[250x] lg:max-w-md mx-auto">
                    <Lottie src={loginAnimation} loop autoplay></Lottie>
                    </div>

                    <h2 className="text-2xl sm:text-3xl font-bold mt-2">
                        Welcome to UnityPay
                    </h2>

                    <p className="text-white/75 text-sm sm:text-base mt-3 max-w-sm leading-relaxed">
                        Experience secure, seamless and convenient banking
                        with UnityPay. Your money, your control.
                    </p>

                </div>

                {/* Right Side - Login Form */}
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
                            Welcome Back
                        </h1>

                        <p className="text-slate-500 mt-2 text-sm">
                            Login to your UnityPay account
                        </p>

                    </div>

                    {/* Login Form */}
                    <form onSubmit={handleLogin} className="space-y-5">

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

                        <div>
                            <label className="block text-sm font-semibold text-slate-700 mb-2">
                                Password
                            </label>

                            <input
                                type="password"
                                name="password"
                                autoComplete="current-password"
                                placeholder="Enter your password"
                                required
                                className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm text-[#0B2545] placeholder:text-slate-400 outline-none transition focus:border-[#028090] focus:ring-2 focus:ring-[#028090]/10"
                            />
                        </div>

                        {error && (
                            <p className="bg-red-50 border border-red-100 text-red-600 text-sm rounded-xl px-4 py-3">
                                {error}
                            </p>
                        )}

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-[#028090] hover:bg-[#0077B6] text-white font-semibold py-3 rounded-xl transition duration-300 shadow-sm cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                        >
                            {loading ? "Logging in..." : "Login"}
                        </button>

                    </form>

                    {/* Register Link */}
                    <p className="text-center text-slate-500 text-sm mt-7">
                        Don't have an account?{" "}
                        <Link
                            to="/register"
                            className="text-[#028090] font-bold hover:text-[#0077B6] transition"
                        >
                            Register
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

export default Login;
