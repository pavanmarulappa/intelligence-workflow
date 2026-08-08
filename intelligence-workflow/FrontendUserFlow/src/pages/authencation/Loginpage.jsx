// src/pages/LoginPage.jsx
import React, { useState, useEffect } from "react";
import lefthand from "../../assets/authencation/LeftHand.png";
import righthand from "../../assets/authencation/RightHand.png";
import logo from "../../assets/authencation/Logo.png";
import Robotichead from "../../assets/authencation/RoboticHead.png";
import { Mail, Lock, Eye, EyeOff } from "lucide-react";
import { useToast } from "../../components/Toast";
import { useNavigate } from "react-router-dom";
import api from "../../utils/axiosConfig";

export default function LoginPage() {
  const [showEmail, setShowEmail] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const toast = useToast(); // ✅ Default position is already 'bottom-right'

  const hasInput = email || password;

  useEffect(() => {
    const savedEmail = localStorage.getItem("rememberEmail");

    if (savedEmail) {
      setEmail(savedEmail);
      setRemember(true);
    }
  }, []);

  const validate = () => {
    let newErrors = {};

    if (!email) {
      toast.error("Email is required", {
        title: "Validation Error",
        duration: 4000,
        // ✅ No position needed - defaults to bottom-right
      });
      newErrors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+$/.test(email)) {
      toast.error("Please enter a valid email address", {
        title: "Invalid Email",
        duration: 4000,
        // ✅ No position needed - defaults to bottom-right
      });
      newErrors.email = "Enter valid email";
    }

    if (!password) {
      toast.error("Password is required", {
        title: "Validation Error",
        duration: 4000,
        // ✅ No position needed - defaults to bottom-right
      });
      newErrors.password = "Password is required";
    } else if (
      password.length < 8 ||
      !/[A-Z]/.test(password) ||
      !/[a-z]/.test(password) ||
      !/[0-9]/.test(password) ||
      !/[!@#$%^&*]/.test(password)
    ) {
      toast.error(
        "Password must be at least 8 characters with uppercase, lowercase, number, and special character",
        {
          title: "Invalid Password",
          duration: 5000,
          // ✅ No position needed - defaults to bottom-right
        } 
      );
      newErrors.password = "Password is Incorrect";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    console.log("LOGIN STARTED");

    if (!validate()) {
      setIsLoading(false);
      return;
    }

    try {
      const response = await api.post(
        "/auth/login",
        {
          email: email.toLowerCase().trim(),
          password: password.trim(),
        },
        {
          withCredentials: true,
        }
      );

      console.log("LOGIN RESPONSE:", response.data);

      // ✅ STORE USER DATA
      localStorage.setItem(
        "user",
        JSON.stringify(response.data.user)
      );

      // ✅ REMEMBER EMAIL
      if (remember) {
        localStorage.setItem("rememberEmail", email);
      } else {
        localStorage.removeItem("rememberEmail");
      }

      // ✅ Show success toast (auto at bottom-right)
      toast.success("Login Successfully! 🎉", {
        title: `Welcome back, ${response.data.user.full_name || "User"}!`,
        duration: 4000,
        // ✅ No position needed - defaults to bottom-right
      });

      // ✅ Show device alert if new device (auto at bottom-right)
      if (response.data.is_new_device) {
        toast.info("New device detected! Check your email for security alert.", {
          title: "🔐 Security Notice",
          duration: 6000,
          action: true,
          actionLabel: "View Details",
          onActionClick: () => {
            console.log("Security alert clicked");
          },
          // ✅ No position needed - defaults to bottom-right
        });
      }

      setTimeout(() => {
        navigate("/dashboard");
      }, 1500);

    } catch (error) {
      console.log("LOGIN ERROR:", error);

      // ✅ Show error toast with retry option (auto at bottom-right)
      toast.error(
        error.response?.data?.detail || "Login failed. Please try again.",
        {
          title: "Login Failed",
          duration: 5000,
          action: true,
          actionLabel: "Retry",
          onActionClick: () => {
            handleSubmit(e);
          },
          // ✅ No position needed - defaults to bottom-right
        }
      );

      // ✅ Specific error messages (auto at bottom-right)
      if (error.response?.status === 400) {
        if (error.response?.data?.detail === "User not found") {
          toast.error("No account found with this email", {
            title: "Account Not Found",
            duration: 4000,
            // ✅ No position needed - defaults to bottom-right
          });
        } else if (error.response?.data?.detail === "Invalid password") {
          toast.error("Incorrect password. Please try again.", {
            title: "Invalid Credentials",
            duration: 4000,
            // ✅ No position needed - defaults to bottom-right
          });
        }
      }

      setIsLoading(false);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden px-4">
      <div
        className={`absolute inset-0 transition-all duration-500 ${
          hasInput ? "bg-gray-200" : "bg-white"
        }`}
      />

      {/* LOGO */}
      <div className="absolute top-4 left-4 flex items-center gap-2 z-20">
        <img
          src={logo}
          className="w-[40px] md:w-[50px] 2xl:w-[90px]"
          alt="Logo"
        />
        <h2 className="text-sm md:text-lg 2xl:text-4xl font-semibold">
          Support Hub
        </h2>
      </div>

      {/* LEFT HAND */}
      <div className="hidden lg:block absolute left-[-10px] top-1/2 -translate-y-1/2 opacity-90">
        <img
          src={righthand}
          className="w-[250px] xl:w-[350px] 2xl:w-[700px]"
          alt="Left Hand"
        />
      </div>

      {/* RIGHT HAND */}
      <div className="hidden lg:block absolute right-[-0px] top-1/2 -translate-y-1/2 opacity-90 rotate-[-20deg]">
        <img
          src={lefthand}
          className="w-[230px] xl:w-[330px] pt-20 2xl:w-[680px]"
          alt="Right Hand"
        />
      </div>

      {/* ROBOT */}
      <img
        src={Robotichead}
        className={`absolute left-1/2 -translate-x-1/2 transition-all duration-500
        ${
          hasInput
            ? "bottom-[-20px] w-[280px] sm:w-[260px] md:w-[300px] xl:w-[350px] 2xl:w-[580px]"
            : "bottom-[-120px] w-[220px] sm:w-[200px] md:w-[220px] xl:w-[250px] 2xl:w-[400px] opacity-80"
        }`}
        alt="Robot"
      />

      {/* FORM */}
      <form
        onSubmit={handleSubmit}
        className="
          relative z-20 w-full 
          max-w-[380px] sm:max-w-[450px] md:max-w-[450px] 
          xl:max-w-[600px] 2xl:max-w-[800px]
          border border-white/30
          rounded-2xl md:rounded-3xl
          p-5 sm:p-6 md:p-8 xl:p-10 2xl:p-12 shadow-2xl
          backdrop-blur-sm bg-white/10
        "
      >
        <h2 className="text-center text-2xl sm:text-2xl md:text-3xl xl:text-5xl font-bold text-gray-700">
          Welcome Back
        </h2>

        <p className="text-center text-sm sm:text-base md:text-lg xl:text-xl text-gray-900 mt-2 mb-6">
          Login to Support Hub
        </p>

        {/* EMAIL */}
        <label className="text-sm md:text-base xl:text-lg text-gray-700">
          Email
        </label>

        <div className="flex items-center border rounded-full px-3 md:px-4 py-2 border border-gray-400 md:py-3 mt-2 mb-2 bg-white/50">
          <Mail size={18} className="text-[#899CC9] mr-2" />
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email"
            className="w-full bg-transparent outline-none text-sm md:text-base xl:text-lg"
            disabled={isLoading}
          />
        </div>

        {errors.email && (
          <p className="text-red-600 flex gap-2 items-center text-sm truncate">
            <span className="w-4 h-4 flex items-center justify-center bg-red-600 text-white rounded-full text-sm">
              !
            </span>
            {errors.email}
          </p>
        )}

        {/* PASSWORD */}
        <label className="mt-3 block text-sm md:text-base xl:text-lg text-gray-700">
          Password
        </label>

        <div className="flex items-center text-black rounded-full px-3 md:px-4 py-2 md:py-3 mt-2 mb-2 border border-gray-400 bg-white/50">
          <Lock size={18} className="text-[#899CC9] mr-2" />
          <input
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
            autoComplete="current-password"
            className="w-full bg-transparent outline-none text-sm md:text-base xl:text-lg appearance-none"
            disabled={isLoading}
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="text-[#899CC9] ml-2 flex items-center"
            disabled={isLoading}
          >
            {showPassword ? <Eye size={18} /> : <EyeOff size={18} />}
          </button>
        </div>

        {errors.password && (
          <p className="text-red-600 flex gap-2 items-center text-sm truncate">
            <span className="w-4 h-4 flex items-center justify-center bg-red-600 text-white rounded-full text-sm">
              !
            </span>
            {errors.password}
          </p>
        )}

        {/* REMEMBER + FORGOT */}
        <div className="flex justify-between mt-3 text-xs sm:text-sm md:text-base">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={remember}
              onChange={() => setRemember(!remember)}
              disabled={isLoading}
              className="w-4 h-4"
            />
            Remember me
          </label>

          <span
            onClick={() => navigate("/forgot-password")}
            className="text-blue-700 cursor-pointer hover:underline"
          >
            Forgot Password?
          </span>
        </div>

        {/* LOGIN BUTTON */}
        <button
          type="submit"
          className="
            w-full mt-4 py-2 md:py-3 xl:py-4 
            text-sm md:text-base xl:text-lg 
            rounded-xl text-white font-semibold
            transition-all duration-200
            hover:opacity-90 hover:scale-[1.02]
            disabled:opacity-50 disabled:cursor-not-allowed
          "
          style={{
            background: "linear-gradient(90deg, #2B7FFF 0%, #4F39F6 100%)",
          }}
          disabled={isLoading}
        >
          {isLoading ? (
            <div className="flex items-center justify-center gap-2">
              <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Logging in...
            </div>
          ) : (
            "Login"
          )}
        </button>

        {/* ❌ REMOVED: Social Login Section */}
      </form>
    </div>
  );
}