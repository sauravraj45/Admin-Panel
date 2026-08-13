import React, { useEffect, useState } from "react";
import {
  FaUsers,
  FaShoppingBag,
  FaClock,
  FaTruck,
  FaShippingFast,
  FaCheckCircle,
  FaTimesCircle,
  FaRupeeSign,
} from "react-icons/fa";

import { getDashboardStats } from "./adminApi";
import { LoadingState, ErrorState } from "./AdminStates";

/* =========================================================
   STAT CARD
========================================================= */

function StatCard({
  icon,
  label,
  value,
  iconStyle,
  description,
  highlight = false,
}) {
  return (
    <div
      className={`
        group
        relative
        bg-white
        rounded-2xl
        border
        border-gray-100
        p-5
        sm:p-6
        transition-all
        duration-200
        hover:-translate-y-0.5
        hover:shadow-md
        ${highlight ? "ring-1 ring-green-100" : ""}
      `}
    >
      <div className="flex items-start justify-between gap-4">
        {/* CONTENT */}
        <div className="min-w-0">
          <p className="text-sm font-medium text-gray-500">
            {label}
          </p>

          <p className="text-2xl sm:text-3xl font-bold text-gray-900 mt-2 tracking-tight">
            {value}
          </p>

          {description && (
            <p className="text-xs text-gray-400 mt-2">
              {description}
            </p>
          )}
        </div>

        {/* ICON */}
        <div
          className={`
            w-11 h-11
            sm:w-12 sm:h-12
            rounded-xl
            flex
            items-center
            justify-center
            text-lg
            shrink-0
            ${iconStyle}
          `}
        >
          {icon}
        </div>
      </div>
    </div>
  );
}

/* =========================================================
   ORDER STATUS CARD
========================================================= */

function OrderStatusCard({
  icon,
  label,
  value,
  iconStyle,
}) {
  return (
    <div className="bg-white rounded-xl border border-gray-100 p-4 hover:shadow-sm transition-shadow">
      <div className="flex items-center gap-3">
        <div
          className={`
            w-10 h-10
            rounded-lg
            flex
            items-center
            justify-center
            shrink-0
            ${iconStyle}
          `}
        >
          {icon}
        </div>

        <div className="min-w-0">
          <p className="text-xs sm:text-sm text-gray-500 truncate">
            {label}
          </p>

          <p className="text-lg sm:text-xl font-bold text-gray-800 mt-0.5">
            {value}
          </p>
        </div>
      </div>
    </div>
  );
}

/* =========================================================
   DASHBOARD
========================================================= */

function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  function loadStats() {
    setLoading(true);
    setError(null);

    getDashboardStats()
      .then(setStats)
      .catch(() =>
        setError(
          "Failed to load dashboard statistics."
        )
      )
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    loadStats();
  }, []);

  if (loading) {
    return (
      <LoadingState label="Loading dashboard..." />
    );
  }

  if (error) {
    return (
      <ErrorState
        message={error}
        onRetry={loadStats}
      />
    );
  }

  if (!stats) {
    return null;
  }

  const revenue = Number(stats.totalRevenue) || 0;

  return (
    <div className="space-y-6">
      {/* =================================================
          HEADER
      ================================================= */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900 tracking-tight">
            Dashboard
          </h1>

          <p className="text-sm text-gray-500 mt-1">
            Overview of your store performance and orders.
          </p>
        </div>
      </div>

      {/* =================================================
          MAIN STATS
      ================================================= */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          icon={<FaUsers />}
          label="Total Users"
          value={Number(stats.totalUsers).toLocaleString(
            "en-IN"
          )}
          iconStyle="bg-blue-50 text-blue-600"
          description="Registered customers"
        />

        <StatCard
          icon={<FaShoppingBag />}
          label="Total Orders"
          value={Number(stats.totalOrders).toLocaleString(
            "en-IN"
          )}
          iconStyle="bg-indigo-50 text-indigo-600"
          description="All orders placed"
        />

        <StatCard
          label="Total Revenue"
          value={`₹${revenue.toLocaleString("en-IN")}`}
          description="Excluding cancelled orders"
          highlight
        />

        <StatCard
          icon={<FaClock />}
          label="Processing Orders"
          value={Number(
            stats.processingOrders
          ).toLocaleString("en-IN")}
          iconStyle="bg-amber-50 text-amber-600"
          description="Orders awaiting processing"
        />
      </div>

      {/* =================================================
          ORDER OVERVIEW
      ================================================= */}
      <div className="bg-gray-50 rounded-2xl border border-gray-100 p-4 sm:p-5">
        <div className="mb-4">
          <h2 className="text-base sm:text-lg font-semibold text-gray-900">
            Order Overview
          </h2>

          <p className="text-xs sm:text-sm text-gray-500 mt-1">
            Current order status across your store.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <OrderStatusCard
            icon={<FaShippingFast />}
            label="Shipped"
            value={Number(
              stats.shippedOrders
            ).toLocaleString("en-IN")}
            iconStyle="bg-blue-50 text-blue-600"
          />

          <OrderStatusCard
            icon={<FaTruck />}
            label="Out for Delivery"
            value={Number(
              stats.outForDeliveryOrders
            ).toLocaleString("en-IN")}
            iconStyle="bg-purple-50 text-purple-600"
          />

          <OrderStatusCard
            icon={<FaCheckCircle />}
            label="Delivered"
            value={Number(
              stats.deliveredOrders
            ).toLocaleString("en-IN")}
            iconStyle="bg-emerald-50 text-emerald-600"
          />

          <OrderStatusCard
            icon={<FaTimesCircle />}
            label="Cancelled"
            value={Number(
              stats.cancelledOrders
            ).toLocaleString("en-IN")}
            iconStyle="bg-red-50 text-red-600"
          />
        </div>
      </div>

      {/* =================================================
          FOOTNOTE
      ================================================= */}
      <div className="flex items-center justify-between border-t border-gray-100 pt-4">
        <p className="text-xs text-gray-400">
          Revenue excludes cancelled orders.
        </p>

        <button
          onClick={loadStats}
          className="text-xs font-medium text-blue-600 hover:text-blue-700 transition"
        >
          Refresh data
        </button>
      </div>
    </div>
  );
}

export default AdminDashboard;