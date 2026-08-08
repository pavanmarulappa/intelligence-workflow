import { X } from "lucide-react";

export default function CancelPopup({
  setShowCancelModal,
  setForm,
}) {
  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50">

      <div className="relative w-[720px] bg-white dark:bg-[#1C1C1E] rounded-[32px] p-12 shadow-2xl">

        {/* CLOSE */}
        <button
          onClick={() => setShowCancelModal(false)}
          className="absolute top-8 right-8"
        >
          <X size={34} className="text-gray-400" />
        </button>

        {/* TITLE */}
        <h2 className="text-[30px] font-semibold text-center text-black dark:text-white mt-6">
          Do you want to discard this ticket ?
        </h2>

        {/* BUTTONS */}
        <div className="flex justify-center gap-6 mt-16">

          {/* NO */}
          <button
            onClick={() => setShowCancelModal(false)}
            className="
              w-[220px] h-[62px]
              rounded-[14px]
              border-2 border-red-400
              text-red-500
              text-[30px]
              font-medium
              bg-white
            "
          >
            No
          </button>

          {/* YES */}
          <button
            onClick={() => {
              setShowCancelModal(false);

              setForm({
                product: "",
                priority: "low",
                title: "",
                tag: "",
                description: "",
                file: null,
              });
            }}
            className="
              w-[220px] h-[62px]
              rounded-[14px]
              bg-[#FF3131]
              text-white
              text-[30px]
              font-medium
              shadow-[0_12px_30px_rgba(255,49,49,0.35)]
            "
          >
            Yes
          </button>

        </div>
      </div>
    </div>
  );
}