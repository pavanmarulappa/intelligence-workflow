import React, { useState, useEffect } from "react";
import lefthand from "../../assets/authencation/LeftHand.png";
import righthand from "../../assets/authencation/RightHand.png";
import logo from "../../assets/authencation/Logo.png";
import Robotichead from "../../assets/authencation/RoboticHead.png";
import { Mail, Lock, Eye, EyeOff } from "lucide-react";
import toast from "../../components/toast";
import { useNavigate } from "react-router-dom";
import api from "../../utils/axiosConfig";

export default function AdminLogin() {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  const hasInput = email || password;

  useEffect(() => {
    const savedEmail = localStorage.getItem("rememberEmail");
    if (savedEmail) {
      setEmail(savedEmail);
      setRemember(true);
    }
  }, []);

  // ✅ VALIDATION
  const validate = () => {
    let newErrors = {};

    if (!email) {
      toast.error("Validation Error", "Email is required");
      newErrors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      toast.error("Validation Error", "Please enter a valid email address");
      newErrors.email = "Invalid email format";
    }

    if (
      !password ||
      password.length < 8 ||
      !/[A-Z]/.test(password) ||
      !/[a-z]/.test(password) ||
      !/[0-9]/.test(password) ||
      !/[!@#$%^&*]/.test(password)
    ) {
      toast.error(
        "Validation Error",
        "Password must be at least 8 characters with uppercase, lowercase, number, and special character"
      );
      newErrors.password = "Password is Incorrect";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // ✅ HANDLE ADMIN LOGIN WITH BACKEND
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (isSubmitting) return;
    
    if (!validate()) return;

    setIsSubmitting(true);

    try {
      // ✅ Call the ADMIN login endpoint
      const response = await api.post("/admin/auth/login", {
        email: email.toLowerCase().trim(),
        password: password.trim(),
      });

      console.log("Admin Login response:", response.data);

      // ✅ Store user data in localStorage
      localStorage.setItem("user", JSON.stringify(response.data.user));

      // ✅ Store admin tokens for API calls
      if (response.data.access_token) {
        localStorage.setItem("iwf_admin_access_token", response.data.access_token);
      }
      if (response.data.refresh_token) {
        localStorage.setItem("iwf_admin_refresh_token", response.data.refresh_token);
      }

      // ✅ Handle remember me
      if (remember) {
        localStorage.setItem("rememberEmail", email);
      } else {
        localStorage.removeItem("rememberEmail");
      }

      // ✅ Show success message
      toast.success("Login Successful", "Welcome back Admin!");

      // ✅ Navigate to dashboard
      setTimeout(() => {
        navigate("/dashboard");
      }, 1000);

    } catch (error) {
      console.error("Admin Login error:", error);
      
      let errorMessage = "An error occurred during login";
      
      if (error.response) {
        const detail = error.response.data?.detail;
        const status = error.response.status;
        
        if (status === 401) {
          if (detail === "Invalid credentials") {
            errorMessage = "Invalid email or password";
          } else if (detail === "Password not set") {
            errorMessage = "Please check your email for password setup instructions";
          } else {
            errorMessage = detail || "Invalid credentials";
          }
        } else if (status === 403) {
          if (detail === "Admin access required") {
            errorMessage = "You do not have admin access. Please contact your administrator.";
          } else {
            errorMessage = detail || "Access denied";
          }
        } else if (status === 404) {
          errorMessage = "User not found. Please check your email.";
        } else if (status === 500) {
          errorMessage = "Server error. Please try again later.";
        } else if (typeof detail === "string") {
          errorMessage = detail;
        }
      } else if (error.request) {
        errorMessage = "Could not connect to the server. Please check your connection.";
      }
      
      toast.error("Login Failed", errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden px-4">
      {/* Dynamic Background */}
      <div
        className={`absolute inset-0 transition-all duration-500 ${
          hasInput ? "bg-gray-200" : "bg-white"
        }`}
      />

      {/* Logo Header */}
      <div className="absolute top-4 left-4 flex items-center gap-2 z-20">
        <img src={logo} alt="Logo" className="w-[38px] h-[32px] object-contain" />
        <h1 className="text-[20px] leading-[38.88px] font-Inter text-[#000000] font-bold">
          Support Hub
        </h1>
      </div>

      {/* Floating Hands */}
      <div className="hidden lg:block absolute left-0 top-1/2 -translate-y-1/2 z-10 pointer-events-none">
        <img
          src={righthand}
          alt="Right Hand"
          className="w-[180px] xl:w-[340px] 2xl:w-[350px] h-auto"
        />
      </div>

      <div className="hidden lg:block absolute right-0 top-1/2 -translate-y-1/2 z-10 pointer-events-none">
        <img
          src={lefthand}
          alt="Left Hand"
          className="w-[140px] xl:w-[240px] 2xl:w-[300px] h-auto"
        />
      </div>

      {/* Robotic Head */}
      <img
        src={Robotichead}
        alt="Robotic Head Decor"
        className={`
          absolute left-1/2 -translate-x-1/2 transition-all duration-500 ease-in-out h-auto z-10
          bottom-[-120px] opacity-80 
          ${
            hasInput
              ? "w-[300px] sm:w-[220px] md:w-[380px] xl:w-[420px] 2xl:w-[280px]"
              : "w-[200px] sm:w-[220px] md:w-[240px] xl:w-[280px] 2xl:w-[480px]"
          }
        `}
      />

      {/* Login Form */}
      <form
        onSubmit={handleSubmit}
        className={`relative z-20 w-full 
          max-w-[380px] sm:max-w-[450px] md:max-w-[500px] xl:max-w-[700px]
          rounded-3xl p-6 sm:p-8 md:p-10 xl:p-12
          border border-white/30
          backdrop-blur-xl
          shadow-[0_10px_40px_rgba(0,0,0,0.15)]
          transition-all duration-500
          ${
            hasInput
              ? "bg-gray/60"
              : "bg-gray/40"
          }`}
      >
        <div className="text-center mb-6">
          <h2 className="font-ubuntu font-[500] text-[34px] leading-[150%] tracking-[0px] text-[#4A5565]">
            Welcome Admin
          </h2>
          <p className="font-ubuntu font-normal text-[20px] leading-[150%] tracking-[0px] text-[#000000] mt-[-2px]">
            Enter your details below to login
          </p>
        </div>

        {/* Email */}
        <div className="space-y-2 mb-5">
          <label className="mt-3 block text-sm md:text-base xl:text-lg text-[#2E3139] font-Nunito">
            Email
          </label>
          <div
            className={`flex items-center rounded-full px-3 md:px-4 py-2 md:py-3 mt-2 mb-2 border transition-colors ${
              errors.email ? "border-red-500" : "border-[#D1D6FF]"
            } ${hasInput ? "bg-gray-200" : "bg-white/90 shadow-sm"}`}
          >
            <Mail size={18} className={`${errors.email ? "text-red-500" : "text-[#6678AF]"} mr-3`} />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              disabled={isSubmitting}
              className="w-full outline-none bg-transparent text-[#2E3139] placeholder:text-[#94A3B8] font-Nunito disabled:opacity-50"
            />
          </div>
          {errors.email && (
            <p className="text-red-500 flex gap-2 items-center text-xs font-medium pl-1">
              <span className="w-4 h-4 flex items-center justify-center bg-red-500 text-white rounded-full text-[10px] font-bold">!</span>
              {errors.email}
            </p>
          )}
        </div>

        {/* Password */}
        <div className="space-y-2 mb-5">
          <label className="mt-3 block text-sm md:text-base xl:text-lg text-[#2E3139] font-Nunito">
            Password
          </label>
          <div
            className={`flex items-center rounded-full px-3 md:px-4 py-2 md:py-3 mt-2 mb-2 border transition-colors ${
              errors.password ? "border-red-500" : "border-[#D1D6FF]"
            } ${hasInput ? "bg-gray-200" : "bg-white/90 shadow-sm"}`}
          >
            <Lock size={18} className={`${errors.password ? "text-red-500" : "text-[#6678AF]"} mr-2`} />
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              autoComplete="new-password"
              disabled={isSubmitting}
              className="w-full bg-transparent outline-none text-sm md:text-base xl:text-lg text-[#2B3454] placeholder:text-[#A0AEC0] appearance-none font-Nunito 
              [&::-ms-reveal]:hidden [&::-ms-clear]:hidden [&::-webkit-contacts-auto-fill-button]:hidden disabled:opacity-50"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              disabled={isSubmitting}
              className="text-[#899CC9] ml-2 flex items-center hover:text-[#4F39F6] transition-colors disabled:opacity-50"
            >
              {showPassword ? <Eye size={20} /> : <EyeOff size={20} />}
            </button>
          </div>
          {errors.password && (
            <p className="text-red-500 flex gap-2 items-center text-xs font-medium pl-1">
              <span className="w-4 h-4 flex items-center justify-center bg-red-500 text-white rounded-full text-[10px] font-bold">!</span>
              {errors.password}
            </p>
          )}
        </div>

        {/* Remember Me */}
        <div className="flex items-center mt-6">
          <label className="flex items-center cursor-pointer group">
            <div className="relative flex items-center">
              <input
                type="checkbox"
                className="peer sr-only"
                checked={remember}
                onChange={() => setRemember(!remember)}
                disabled={isSubmitting}
              />
              <div className={`
                w-5 h-5 rounded-[4px] border-2 transition-all flex items-center justify-center
                ${remember 
                  ? "bg-[#4F39F6] border-[#4F39F6]" 
                  : "bg-white border-[#D1D6FF] group-hover:border-[#4F39F6]"
                }
              `}>
                {remember && (
                  <svg 
                    width="10" 
                    height="10" 
                    viewBox="0 0 12 10" 
                    fill="none" 
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path 
                      d="M1 5L4.5 8.5L11 1.5" 
                      stroke="white" 
                      strokeWidth="2.5" 
                      strokeLinecap="round" 
                      strokeLinejoin="round"
                    />
                  </svg>
                )}
              </div>
            </div>
            <span className="ml-3 text-[#2E3139] text-[16px] font-Nunito font-medium select-none">
              Remember me
            </span>
          </label>
        </div>

        {/* Login Button */}
        <button
          type="submit"
          disabled={isSubmitting}
          className={`w-full mt-6 py-2 md:py-3 xl:py-4 text-sm md:text-base xl:text-lg rounded-xl text-white font-Nunito shadow-lg transition-all 
            ${isSubmitting 
              ? "opacity-50 cursor-not-allowed" 
              : "hover:brightness-110 active:scale-[0.98]"
            }`}
          style={{
            background: "linear-gradient(90deg, #2B7FFF 0%, #4F39F6 100%)",
          }}
        >
          {isSubmitting ? "Logging in..." : "Login"}
        </button>
      </form>
    </div>
  );
}
