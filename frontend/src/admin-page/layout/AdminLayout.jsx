
import React, { useState } from "react";
import { Outlet } from "react-router";
import AdminNavbar from "../components/AdminNavbar";
import AdminSidebar from "../components/AdminSidebar";

const AdminLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleToggleSidebar = () => {
    setSidebarOpen((prev) => !prev);
  };

  const handleCloseSidebar = () => {
    setSidebarOpen(false);
  };

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-hidden bg-[#F5F8FC]">

      <AdminNavbar onToggleSidebar={handleToggleSidebar} />

      <div className="flex w-full min-w-0 items-start">

        <AdminSidebar
          isOpen={sidebarOpen}
          onClose={handleCloseSidebar}
        />

        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>

      </div>
    </div>
  );
};

export default AdminLayout;
