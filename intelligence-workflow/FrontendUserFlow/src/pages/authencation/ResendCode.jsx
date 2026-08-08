
import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";

import lefthand from "../../assets/authencation/LeftHand.png";
import righthand from "../../assets/authencation/RightHand.png";
import logo from "../../assets/authencation/Logo.png";
import Robotichead from "../../assets/authencation/RoboticHead.png";

export default function ResendCode() {
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [timeLeft, setTimeLeft] = useState(59);
  const [status, setStatus] = useState("");
   const [isTimerRunning, setIsTimerRunning] = useState(false);

  const inputs = useRef([]);
  const navigate = useNavigate();
const hasInput = otp.some((digit) => digit !== "");
  const correctOtp = "000000";

   useEffect(() => {
    setIsTimerRunning(true);

    // optional: focus first input
    if (inputs.current[0]) {
      inputs.current[0].focus();
    }
  }, []);

  useEffect(() => {
    if (timeLeft === 0 || !isTimerRunning) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, isTimerRunning]);

  const handleChange = (val, i) => {
    if (!/^[0-9]?$/.test(val)) return;

    const copy = [...otp];
    copy[i] = val;
    setOtp(copy);

    if (val && i < 5) inputs.current[i + 1].focus();

    if (copy.join("").length === 6) {
      verifyOtp(copy.join(""));
    }
  };

  const handleKeyDown = (e, i) => {
    if (e.key === "Backspace" && !otp[i] && i > 0) {
      inputs.current[i - 1].focus();
    }
  };

  const handlePaste = (e) => {
    const paste = e.clipboardData.getData("text").slice(0, 6);
    if (!/^\d+$/.test(paste)) return;

    const newOtp = paste.split("");
    setOtp(newOtp);

    newOtp.forEach((val, i) => {
      if (inputs.current[i]) inputs.current[i].value = val;
    });

    verifyOtp(paste);
  };

  const verifyOtp = (enteredOtp) => {
    if (enteredOtp === correctOtp) {
      setStatus("success");
      setIsTimerRunning(false);
      return true;
    } else {
      setStatus("error");
      setIsTimerRunning(false);
      return false;
    }
  };

  const handleVerify = () => {
    const enteredOtp = otp.join("");
    const isValid = verifyOtp(enteredOtp);

    if (isValid) {
      setTimeout(() => {
        navigate("/new-password");
      }, 1000);
    }
  };

  const handleResend = () => {
    setTimeLeft(59);
    setOtp(["", "", "", "", "", ""]);
    setStatus("");
    setIsTimerRunning(true);
    inputs.current[0].focus();
  };

  return (
    <div className="min-h-screen  flex flex-col items-center justify-start md:justify-center relative overflow-hidden px-4 py-10 md:py-12 lg:py-6">
      
      <div
        className={`absolute inset-0 transition-all duration-500 ${
          hasInput ? "bg-gray-200" : "bg-white"
        }`}
      />
      {/* ✅ LOGO FIXED */}
      <div className="relative lg:absolute top-0 lg:top-2 xl:top-2 left-0 lg:left-4 flex items-center justify-center lg:justify-start gap-2 z-20 mb-2 lg:mb-0">
        <img src={logo} className="w-[40px] md:w-[45px] 2xl:w-[90px]" />
        <h2 className="text-sm md:text-base 2xl:text-4xl font-semibold">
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
        w-[280px] sm:w-[200px] md:w-[240px] xl:w-[280px] 2xl:w-[580px]"
      />

      <div className="relative w-full max-w-md lg:max-w-xl xl:max-w-2xl mx-auto h-auto min-h-[450px] sm:min-h-[470px]  border border-gray-300 rounded-2xl px-4 sm:px-8 py-6 sm:py-8 text-center shadow-xl z-20 hover:shadow-2xl transition-all duration-500 group animate-[scale-90_0s,scale-100_0.6s_ease-out_forwards] group-hover:scale-[0.98]">
        {/* BACK ICON */}
        <div className="relative flex flex-col items-center">
          <div
            onClick={() => navigate(-1)}
            className="absolute -left-2 top-2 z-10 cursor-pointer hover:scale-105 transition-transform duration-200"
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

          {/* MAIL ICON */}
          <div className="mt-4 sm:mt-[10px] w-[65px] h-[65px] sm:w-[70px] sm:h-[70px] rounded-full bg-blue-600 flex items-center justify-center  mx-auto hover:scale-105 transition-transform duration-200">
            <svg
              className="w-[28px] sm:w-[30px] text-white"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              viewBox="0 0 24 24"
            >
              <path d="M3 8l9 6 9-6M4 6h16v12H4z" />
            </svg>
          </div>

          <h2 className="text-2xl sm:text-3xl md:text-4xl mt-4 font-bold">
            OTP Verification
          </h2>

          <p className="mt-2 text-sm sm:text-base">
            Check your email to see the verification code
          </p>

          {/* ✅ OTP INPUT FIXED */}
          <div
            className="flex justify-center items-center flex-wrap gap-1 sm:gap-3 md:gap-4 lg:gap-10 mt-8 mb-6"
            onPaste={handlePaste}
          >
            {otp.map((digit, i) => (
              <input
                key={i}
                type="text"
                maxLength={1}
                ref={(el) => (inputs.current[i] = el)}
                value={digit}
                onChange={(e) => handleChange(e.target.value, i)}
                onKeyDown={(e) => handleKeyDown(e, i)}
                className={`w-[38px] h-[38px] sm:w-[44px] sm:h-[40px] md:w-[48px] md:h-[48px] lg:w-[50px] lg:h-[52px]
                text-center text-lg font-semibold bg-transparent outline-none border-2
                ${
                  status === "error"
                    ? "border-red-400"
                    : status === "success"
                    ? "border-green-600"
                    : "border-[#8a7fff]"
                }`}
              />
            ))}
          </div>
<div className="flex justify-between items-center mt-6 sm:mt-4 w-full gap-4">
           <div className="min-w-0">
          {/* MESSAGE */}
          {status === "error" && (
            <p className="text-red-600 flex gap-2 items-center text-sm truncate">
              <span className="w-4 h-4 flex items-center  justify-center bg-red-600 text-white rounded-full text-sm">
                   !
                   </span>Invalid OTP.Please enter valid OTP</p>
          )}
          {status === "success" && (
            <p className="text-green-500 flex gap-2 items-center text-sm truncate">
              <span className="w-4 h-4 flex items-center  justify-center bg-green-600 text-white rounded-full text-xs">
                   !
                   </span>Success</p>
          )}
</div>
          {/* TIMER */}
          <p className="mt-4">
            {timeLeft > 0 && isTimerRunning ? (
              <>Resend in 00:{timeLeft < 10 ? `0${timeLeft}` : timeLeft}</>
            ) : (
              <span onClick={handleResend} className="text-blue-500 cursor-pointer">
                Resend code
              </span>
            )}
          </p>

</div>
          {/* BUTTON */}
          <button
            onClick={handleVerify}
            className="w-full h-12 rounded-xl bg-gradient-to-r from-blue-500 to-indigo-600 text-white font-semibold mt-4"
          >
            Verify
          </button>

        </div>
      </div>
    </div>
  );
}





