import Sidebar from "./Sidebar";
import Topbar from "./Topbar";
import { Outlet, useLocation } from "react-router-dom";
import { useEffect, useRef, useState } from "react";

export default function MainLayout() {
  const location = useLocation();
  const contentRef = useRef(null);
  

  //  Load from localStorage
  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem("theme") === "dark";
  });

  const toggleTheme = () => {
    setDarkMode((prev) => !prev);
  };

  //  Scroll reset
  useEffect(() => {
    if (contentRef.current) {
      contentRef.current.scrollTop = 0;
    }
  }, [location.pathname]);

  //  Apply theme + persist
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  }, [darkMode]);

  return (
    <div className="flex h-screen bg-[#f5f7fb] dark:bg-[#101828] overflow-hidden">

      {/* SIDEBAR */}
      <div className="w-[260px] shrink-0">
        <Sidebar />
      </div>

      {/* RIGHT */}
      <div className="flex-1 flex flex-col">

        {/* TOPBAR */}
        <div className="h-[81px] shrink-0">
          <Topbar darkMode={darkMode} toggleTheme={toggleTheme} />
        </div>

        {/* CONTENT */}
        <div
  ref={contentRef}
  className="flex-1 overflow-y-auto bg-[#f5f7fb] dark:bg-[#101828] transition-colors duration-300 hide-scrollbar smooth-scroll border-l border-gray-200 dark:border-transparent"
  style={{
    paddingTop: "25.52px",
    paddingLeft: "34.02px",
    paddingRight: "34.02px",
  }}
>
          <Outlet context={{ darkMode, toggleTheme }} />
        </div>

      </div>
    </div>
  );
}