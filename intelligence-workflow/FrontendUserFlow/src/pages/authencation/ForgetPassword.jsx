import React, { useState } from "react";
import { Lock, Mail } from "lucide-react";
import { Toaster, toast } from "react-hot-toast";
import { useNavigate } from "react-router-dom";

import logo from "../../assets/authencation/Logo.png";
import lefthand from "../../assets/authencation/LeftHand.png";
import righthand from "../../assets/authencation/RightHand.png";
import Robotichead from "../../assets/authencation/RoboticHead.png";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [errors, setErrors] = useState({});
  const navigate = useNavigate();

  const validateEmail = (email) =>
    /^[A-Z0-9._%+-]+@gmail\.com$/i.test(email);

  const isValid = validateEmail(email);
  const hasInput = email.length > 0;
  const handleSubmit = (e) => {
    e.preventDefault();
    let newErrors = {};

    if (!email) {
      newErrors.email = "Enter your email";
      toast.error("Email is required ❌");
    } else if (!validateEmail(email)) {
      newErrors.email = "Enter valid email";
      toast.error("Only @gmail.com allowed ❌");
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length === 0) {
      toast.success("Password reset link sent ✅");

      setTimeout(() => {
        navigate("/resend-code");
      }, 1000);
    }
  };

  return (
    <div className="relative min-h-screen bg-gray-100 flex items-center justify-center overflow-hidden px-4">

      <Toaster position="top-right" />

      <div
        className={`absolute inset-0 transition-all duration-500 ${
          hasInput ? "bg-gray-200" : "bg-white"
        }`}
      />
        {/* LOGO */}
        <div className="flex items-center gap-2 absolute top-4 left-4 md:left-6 z-20">
          <img src={logo} alt="logo" className="w-10 md:w-12 2xl:w-20" />
          <h2 className="text-base md:text-lg 2xl:text-5xl font-semibold">
            Support Hub
          </h2>
        </div>

        {/* SIDE IMAGES */}
        <div className="hidden lg:block absolute left-[-10px] top-1/2 -translate-y-1/2 opacity-90">
          <img src={righthand} className="w-[250px] xl:w-[350px] 2xl:w-[700px]" />
        </div>

        <div className="hidden lg:block absolute right-[10px] top-1/2 -translate-y-1/2 opacity-90 rotate-[-20deg]">
          <img src={lefthand} className="w-[230px] xl:w-[330px] pt-20 2xl:w-[680px]" />
        </div>

        <img
          src={Robotichead}
          className="absolute bottom-[-20px] left-1/2 -translate-x-1/2
          w-[280px] sm:w-[200px] md:w-[260px] xl:w-[280px] 2xl:w-[580px]"
        />

        {/* FORM */}
        <form
          onSubmit={handleSubmit}
          className="relative z-20 w-full 
          max-w-md sm:max-w-lg lg:max-w-xl 2xl:max-w-4xl
          rounded-3xl border border-[#cfcfe4] 
          px-6 sm:px-8 lg:px-10 2xl:px-12
          py-8 sm:py-10 2xl:py-12
          text-center shadow-xl"
        >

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
          <div className="flex justify-center mb-5">
            <div className="h-12 w-12 sm:h-14 sm:w-14 flex items-center justify-center rounded-full bg-[#4045EF] shadow-lg">
              <Lock className="text-white" size={22} />
            </div>
          </div>

          {/* TITLE */}
          <h2 className="mb-2 text-2xl sm:text-3xl lg:text-4xl font-bold ">
            Forgot Password?
          </h2>

          <p className="mb-6 text-lg text-black">
            Enter your email to reset your password
          </p>

          {/* EMAIL */}
          <div className="mb-2 text-left">
            <label className="text-sm font-semibold text-gray-700">
              Email
            </label>
          </div>

          <div className="relative mb-2">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-[#899CC9]" size={18} />

            <input
              type="email"
              value={email}
              onChange={(e) => {
                const value = e.target.value;
                setEmail(value);

                if (!value) {
                  setErrors({}); // ✅ EMPTY → NO ERROR
                } else if (!validateEmail(value)) {
                  setErrors({ email: "Enter valid email" });
                } else {
                  setErrors({}); // ✅ VALID → REMOVE ERROR
                }
              }}
              placeholder="demo@gmail.com"
              className={`h-11 w-full rounded-full border 
              pl-10 pr-4 text-sm outline-none
              ${
                email
                  ? isValid
                    ? "border-gray-400 "
                    : "border-red-400"
                  : "border-gray-300"
              }
              `}
            />
          </div>

          {/* ERROR */}
          {errors.email && (
            <div className="flex items-center gap-3 mt-3 text-red-600 px-4 py-3 rounded-lg">
              <div className="w-6 h-6 flex items-center justify-center bg-red-600 text-white rounded-full font-bold">
                !
              </div>
              <p className="text-base font-medium">{errors.email}</p>
            </div>
          )}

          {/* BUTTON */}
          <button
            type="submit"
            disabled={!isValid}
            className="h-11 w-full rounded-[14px] mt-4 font-semibold text-white transition"
             style={{
              background:
                "linear-gradient(90deg, #2B7FFF 0%, #4F39F6 100%)",
            }}
          >
            Submit
          </button>

        </form>
      </div>

  );
}