import { useState, useEffect, useRef } from "react";
import {
  Outlet,
  useLocation,
} from "react-router-dom";

import Topbar from "./Topbar";
import Sidebar from "./Sidebar";

function MainLayout() {
  const [collapsed, setCollapsed] = useState(false);

  const location = useLocation();

  // ref for main scroll container
  const mainRef = useRef(null);

  // scroll to top on route change
  useEffect(() => {
    if (mainRef.current) {
      mainRef.current.scrollTo({
        top: 0,
        behavior: "smooth", // remove if you want instant
      });
    }
  }, [location.pathname]);

  return (
    <div className="flex h-screen bg-[#f5f7fb] dark:bg-[#0B1120] overflow-hidden">

      {/* TOPBAR */}
      <Topbar />

      <div className="flex w-full pt-[72px]">

        {/* SIDEBAR */}
        <Sidebar
          collapsed={collapsed}
          setCollapsed={setCollapsed}
        />

        {/* MAIN CONTENT */}
        <main
          ref={mainRef}
          className={`
            flex-1
            overflow-y-auto
            bg-[#f5f7fb]
            dark:bg-[#020617]
            transition-all duration-300
            smooth-scroll hide-scrollbar
            ${collapsed ? "ml-[90px]" : "ml-[280px]"}
          `}
          style={{
            paddingTop: "25.52px",
            paddingLeft: "34.02px",
            paddingRight: "34.02px",
          }}
        >
          <Outlet />
        </main>

      </div>
    </div>
  );
}

export default MainLayout;