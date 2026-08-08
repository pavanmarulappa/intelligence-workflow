import React from "react";
import { X } from "lucide-react";

export default function ProductPopup({
  products,
  form,
  setForm,
  setShowProductDropdown,
}) {
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white dark:bg-[#101828] w-[500px] rounded-[20px] overflow-hidden text-gray-900 dark:text-white shadow-2xl">
        
        {/* Header with Cancel Button in Top-Right */}
        <div className="bg-blue-500 text-white p-4 text-lg font-semibold flex justify-between items-center">
          <span>Select Category</span>
          <button
            onClick={() => setShowProductDropdown(false)}
            className="p-1 rounded-lg hover:bg-white/20 transition-colors"
            aria-label="Close popup"
          >
            <X size={22} className="text-white" />
          </button>
        </div>

        {/* Product Options - Keeping your original design */}
        {products.map((item, i) => (
          <div
            key={i}
            onClick={() => {
              setForm({ ...form, product: item });
              setShowProductDropdown(false);
            }}
            className="
              p-4
              text-gray-500
              hover:bg-gray-100
              dark:hover:bg-[#2C2C2E]
              cursor-pointer
              transition
              border-b border-gray-100 dark:border-gray-700
              last:border-b-0
            "
          >
            {item}
          </div>
        ))}
      </div>
    </div>
  );
}