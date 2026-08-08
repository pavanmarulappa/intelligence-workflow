import React, { useState } from "react";
import { Lock, Eye, EyeOff, Check } from "lucide-react";
import { Toaster, toast } from "react-hot-toast";
import { useNavigate } from "react-router-dom";

import logo from "../../assets/authencation/Logo.png";
import lefthand from "../../assets/authencation/LeftHand.png";
import righthand from "../../assets/authencation/RightHand.png";
import Robotichead from "../../assets/authencation/RoboticHead.png";

export default function NewPassword() {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errors, setErrors] = useState({}); // ✅ added

  const navigate = useNavigate();
  const hasInput = password || confirmPassword;
  // ✅ Strong password regex
  const passwordRegex =
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).{8,}$/;

  const handleSubmit = (e) => {
    e.preventDefault();

    let newErrors = {};

    // ✅ Empty check
    if (!password) {
      newErrors.password = "Enter your password";
    } else if (!passwordRegex.test(password)) {
      newErrors.password =
        "Password must be 8+ chars, include A-Z, a-z, number & symbol";
    }

    if (!confirmPassword) {
      newErrors.confirmPassword = "Confirm your password";
    } else if (password !== confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }

    setErrors(newErrors);

    // ❌ If error stop
    if (Object.keys(newErrors).length > 0) {
      toast.error("Please fix errors ❌");
      return;
    }

    // ✅ Success
    toast.success("Password changed successfully ✅");

    setTimeout(() => {
      setIsSuccess(true);
    }, 1000);
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden bg-[#f3f4f8] px-4 pt-20">

      <Toaster position="top-right" />

      <div
        className={`absolute inset-0 transition-all duration-500 ${
          hasInput ? "bg-gray-200" : "bg-white"
        }`}
      />
      {/* LOGO */}
      <div className="absolute top-4 left-4 flex items-center gap-2 z-30">
        <img src={logo} className="w-[40px] md:w-[50px] 2xl:w-[90px]" />
        <h2 className="text-sm md:text-lg 2xl:text-4xl font-semibold">
          Support Hub
        </h2>
      </div>

      {/* SIDE IMAGES */}
      <div className="hidden lg:block absolute left-[-10px] top-1/2 -translate-y-1/2 opacity-90">
        <img src={righthand} className="w-[250px] xl:w-[350px] 2xl:w-[700px]" />
      </div>

      <div className="hidden lg:block absolute right-0 top-1/2 -translate-y-1/2 opacity-90 rotate-[-20deg]">
        <img src={lefthand} className="w-[230px] xl:w-[330px] pt-20 2xl:w-[680px]" />
      </div>

      <img
        src={Robotichead}
        className="absolute bottom-[-20px] left-1/2 -translate-x-1/2
        w-[280px] sm:w-[200px] md:w-[260px] xl:w-[280px] 2xl:w-[580px]"
      />

      {!isSuccess ? (
        <form
          onSubmit={handleSubmit}
          className="relative z-10 w-full max-w-[658px] mb-10 
          rounded-[30px] border border-gray-300
          p-[30px] shadow-xl"
        >
          {/* BACK */}
               <div className="relative flex flex-col items-center">
           <div
            onClick={() => navigate(-1)}
            className="absolute left-0 top-0 cursor-pointer"
          >
            <svg
              width="50"
              height="50"
              viewBox="0 0 50 50"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M39.583 22.9167H14.8747L22.4372 13.8333C22.7908 13.4079 22.9609 12.8594 22.9101 12.3085C22.8593 11.7576 22.5918 11.2495 22.1663 10.8958C21.7409 10.5422 21.1924 10.3721 20.6415 10.4229C20.0906 10.4737 19.5825 10.7412 19.2288 11.1667L8.81217 23.6667C8.74067 23.7652 8.67793 23.8697 8.62467 23.9792C8.62467 24.0833 8.62467 24.1458 8.47884 24.25C8.38441 24.4889 8.33497 24.7432 8.33301 25C8.33497 25.2569 8.38441 25.5111 8.47884 25.75C8.47884 25.8542 8.47884 25.9167 8.62467 26.0208C8.67793 26.1303 8.74067 26.2348 8.81217 26.3333L19.2288 38.8333C19.4247 39.0685 19.67 39.2576 19.9473 39.3873C20.2245 39.5169 20.5269 39.5838 20.833 39.5833C21.3198 39.5843 21.7915 39.4148 22.1663 39.1042C22.3773 38.9293 22.5517 38.7145 22.6795 38.4721C22.8073 38.2297 22.8861 37.9645 22.9112 37.6916C22.9364 37.4187 22.9074 37.1436 22.8261 36.8819C22.7448 36.6202 22.6126 36.3772 22.4372 36.1667L14.8747 27.0833H39.583C40.1355 27.0833 40.6654 26.8638 41.0561 26.4731C41.4468 26.0824 41.6663 25.5525 41.6663 25C41.6663 24.4475 41.4468 23.9176 41.0561 23.5269C40.6654 23.1362 40.1355 22.9167 39.583 22.9167Z"
                fill="#4045EF"
              />
            </svg>
          </div>
          </div>
          {/* ICON */}
          <div className="flex justify-center mb-6">
            <div className="h-14 w-14 flex items-center justify-center rounded-full bg-[#4045EF] shadow-lg">
              <Lock className="text-white" size={22} />
            </div>
          </div>

          <h2 className="text-center text-[28px] md:text-[34px] font-bold">
            Set New Password
          </h2>

          <p className="text-center text-sm md:text-lg mt-2 mb-8">
            Enter the new password to complete the reset process
          </p>

          {/* PASSWORD */}
          <div className="mb-3">
            <label className="text-sm mb-2 block">New Password</label>

            <div className="flex items-center border rounded-full px-4 bg-white/70 focus-within:ring-2 focus-within:ring-[#4045EF]">
              <Lock size={16} className="text-[#899CC9]" />

              <input
                type={showPass ? "text" : "password"}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setErrors({ ...errors, password: "" }); // ✅ clear error
                }}
                placeholder="Enter new password"
                className="flex-1 px-3 py-3 outline-none text-sm bg-transparent"
              />

              <button type="button" className="text-[#899CC9]" onClick={() => setShowPass(!showPass)}>
                {showPass ? <Eye size={18} /> : <EyeOff size={18} />}
              </button>
            </div>
          </div>

          {/* ✅ PASSWORD ERROR */}
          {errors.password && (
            <p className="text-red-600 text-sm mb-3 flex items-center gap-2">
              <span className="w-5 h-5 flex items-center justify-center bg-red-600 text-white rounded-full text-xs">
                !
              </span>
              {errors.password}
            </p>
          )}

          {/* CONFIRM */}
          <div className="mb-3">
            <label className="text-sm mb-2 block">Confirm Password</label>

            <div className="flex items-center border rounded-full px-4 bg-white/70 focus-within:ring-2 focus-within:ring-[#4045EF]">
              <Lock size={16} className="text-[#899CC9]" />

              <input
                type={showConfirm ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  setErrors({ ...errors, confirmPassword: "" }); // ✅ clear error
                }}
                placeholder="Confirm password"
                className="flex-1 px-3 py-3 outline-none text-sm bg-transparent"
              />

              <button
                type="button" 
                className="text-[#899CC9]"
                onClick={() => setShowConfirm(!showConfirm)}
              >
                {showConfirm ? <Eye size={18} /> : <EyeOff size={18} />}
              </button>
            </div>
          </div>

          {/* ✅ CONFIRM ERROR */}
          {errors.confirmPassword && (
            <p className="text-red-600 text-sm mb-4 flex items-center gap-2">
              <span className="w-5 h-5 flex items-center justify-center bg-red-600 text-white rounded-full text-xs">
                !
              </span>
              {errors.confirmPassword}
            </p>
          )}

          <button className="w-full h-[50px] rounded-full  bg-gradient-to-r from-blue-500 to-indigo-600 text-white font-semibold">
            Save New Password
          </button>
        </form>
      ) : (
        <div className="relative border border-gray-200 rounded-[30px] px-8 py-12 w-full max-w-[620px] text-center shadow-xl z-10">

  {/* BACK ARROW */}
  <div className="relative flex flex-col items-center">
           <div
            onClick={() => navigate(-1)}
            className="absolute left-0 top-0 cursor-pointer"
          >
            <svg
              width="50"
              height="50"
              viewBox="0 0 50 50"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M39.583 22.9167H14.8747L22.4372 13.8333C22.7908 13.4079 22.9609 12.8594 22.9101 12.3085C22.8593 11.7576 22.5918 11.2495 22.1663 10.8958C21.7409 10.5422 21.1924 10.3721 20.6415 10.4229C20.0906 10.4737 19.5825 10.7412 19.2288 11.1667L8.81217 23.6667C8.74067 23.7652 8.67793 23.8697 8.62467 23.9792C8.62467 24.0833 8.62467 24.1458 8.47884 24.25C8.38441 24.4889 8.33497 24.7432 8.33301 25C8.33497 25.2569 8.38441 25.5111 8.47884 25.75C8.47884 25.8542 8.47884 25.9167 8.62467 26.0208C8.67793 26.1303 8.74067 26.2348 8.81217 26.3333L19.2288 38.8333C19.4247 39.0685 19.67 39.2576 19.9473 39.3873C20.2245 39.5169 20.5269 39.5838 20.833 39.5833C21.3198 39.5843 21.7915 39.4148 22.1663 39.1042C22.3773 38.9293 22.5517 38.7145 22.6795 38.4721C22.8073 38.2297 22.8861 37.9645 22.9112 37.6916C22.9364 37.4187 22.9074 37.1436 22.8261 36.8819C22.7448 36.6202 22.6126 36.3772 22.4372 36.1667L14.8747 27.0833H39.583C40.1355 27.0833 40.6654 26.8638 41.0561 26.4731C41.4468 26.0824 41.6663 25.5525 41.6663 25C41.6663 24.4475 41.4468 23.9176 41.0561 23.5269C40.6654 23.1362 40.1355 22.9167 39.583 22.9167Z"
                fill="#4045EF"
              />
            </svg>
          </div>
          </div>

  {/* SUCCESS ICON */}
  <div className="flex justify-center mb-6">
    <div className="h-16 w-16 flex items-center justify-center rounded-full bg-[#17A31A]">
      <Check className="text-white text-bold" size={38} />
    </div>
  </div>

  {/* TITLE */}
  <h2 className="text-[24px] md:text-[30px] font-bold text-black leading-snug">
    Your Password Has Been <br /> Changed Successfully
  </h2>

  {/* SUBTEXT */}
  <p className="text-black mt-4 mb-8 text-sm md:text-base">
    Login to your account with your new password
  </p>

  {/* BUTTON */}
  <button
    onClick={() => navigate("/login")}
    className="w-full h-[50px] rounded-full 
    bg-gradient-to-r from-blue-500 to-indigo-600 
    text-white font-semibold shadow-md 
    hover:scale-[1.02] transition"
  >
    Go Back To Login
  </button>

</div>
      )}
    </div>
  );
}