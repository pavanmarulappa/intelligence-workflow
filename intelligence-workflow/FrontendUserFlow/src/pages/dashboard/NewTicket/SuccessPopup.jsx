import { Check } from "lucide-react";

export default function SuccessPopup({ setShowSuccess }) {
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">

      <div className="bg-white dark:bg-[#1C1C1E] text-gray-900 dark:text-white w-[420px] rounded-[24px] p-8 text-center shadow-2xl">

        <div className="w-[90px] h-[90px] mx-auto rounded-full bg-green-100 flex items-center justify-center mb-5">

          <div className="w-[60px] h-[60px] rounded-full bg-green-500 flex items-center justify-center">
            <Check size={30} className="text-white" />
          </div>

        </div>

        <h2 className="text-[20px] font-semibold">
          Submitted Successfully!
        </h2>

        <p className="text-gray-500 text-sm mt-2">
          Your ticket has been created successfully.
        </p>

        <button
          onClick={() => setShowSuccess(false)}
          className="
            mt-6
            w-full
            py-3
            bg-green-500
            text-white
            rounded-[12px]
          "
        >
          Done
        </button>

      </div>
    </div>
  );
}