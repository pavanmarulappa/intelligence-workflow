export default function TakeTaskPopup({
  onClose,
  onConfirm,
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#020817]/80 backdrop-blur-sm px-4">

      <div className="w-full max-w-[680px] rounded-[24px] bg-white dark:bg-[#101828] shadow-2xl p-8 relative animate-in fade-in zoom-in duration-200">

        {/* CLOSE */}
        <button
          onClick={onClose}
          className="absolute top-6 right-6 text-[#64748B] hover:text-black dark:hover:text-white transition-all"
        >
          ✕
        </button>

        {/* TITLE */}
        <h2 className="text-[42px] font-bold text-[#3B82F6] leading-none">
          Do you take this task?
        </h2>

        {/* SUBTITLE */}
        <p className="text-[18px] text-[#64748B] dark:text-slate-300 mt-5">
          This action will assign the task to you
        </p>

        {/* BUTTONS */}
        <div className="flex items-center gap-4 mt-10">

          <button
            onClick={onClose}
            className="
              flex-1
              h-[64px]
              rounded-2xl
              border border-[#D1D5DB]
              dark:border-slate-700
              text-[#374151]
              dark:text-white
              text-[28px]
              font-medium
              hover:bg-gray-50
              dark:hover:bg-slate-800
              transition-all
            "
          >
            Cancel
          </button>

          <button
            onClick={onConfirm}
            className="
              flex-1
              h-[64px]
              rounded-2xl
              bg-[#3B82F6]
              text-white
              text-[28px]
              font-medium
              hover:bg-blue-600
              transition-all
            "
          >
            Yes
          </button>

        </div>
      </div>
    </div>
  );
}