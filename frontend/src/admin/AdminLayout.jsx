import React from "react";
import { NavLink, Outlet } from "react-router-dom";
import { FaTachometerAlt, FaUsers, FaBoxOpen, FaStore } from "react-icons/fa";

function AdminLayout() {
  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition ${
      isActive
        ? "bg-blue-600 text-white"
        : "text-gray-600 hover:bg-blue-50 hover:text-blue-600"
    }`;

  return (
    <div className="min-h-screen bg-[#f1f3f6] flex flex-col md:flex-row">
      {/* SIDEBAR */}
      <aside className="md:w-64 w-full bg-white border-b md:border-b-0 md:border-r shadow-sm md:min-h-screen">
        {/* TOP NAV / BRAND */}
        <div className="flex items-center gap-2 px-5 py-4 border-b">
          <FaStore className="text-blue-600 text-xl" />
          <div>
            <p className="font-bold text-gray-800 leading-tight">
              APNA Store
            </p>
            <p className="text-xs text-gray-400 leading-tight">
              Admin Panel
            </p>
          </div>
        </div>

        <nav className="flex md:flex-col gap-1 p-3 overflow-x-auto md:overflow-visible">
          <NavLink to="/" end className={linkClass}>
            <FaTachometerAlt />
            Dashboard
          </NavLink>

          <NavLink to="/users" className={linkClass}>
            <FaUsers />
            Users
          </NavLink>

          <NavLink to="/orders" className={linkClass}>
            <FaBoxOpen />
            Orders
          </NavLink>
        </nav>
      </aside>

      {/* MAIN CONTENT */}
      <main className="flex-1 p-4 md:p-8">
        <Outlet />
      </main>
    </div>
  );
}

export default AdminLayout;
