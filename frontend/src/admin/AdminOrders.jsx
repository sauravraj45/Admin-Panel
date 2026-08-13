import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaSearch, FaBoxOpen } from "react-icons/fa";

import {
  getOrders,
  ORDER_STATUSES,
} from "./adminApi";

import {
  LoadingState,
  ErrorState,
  EmptyState,
} from "./AdminStates";

import StatusBadge from "./StatusBadge";

function AdminOrders() {
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  function loadOrders(filters) {
    setLoading(true);
    setError(null);

    getOrders(filters)
      .then(setOrders)
      .catch(() => setError("Failed to load orders."))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    loadOrders({
      search: "",
      status: "",
    });
  }, []);

  function handleSearchSubmit(e) {
    e.preventDefault();

    loadOrders({
      search,
      status,
    });
  }

  function handleStatusChange(newStatus) {
    setStatus(newStatus);

    loadOrders({
      search,
      status: newStatus,
    });
  }

  function openOrder(orderId) {
    navigate(`/orders/${orderId}`);
  }

  return (
    <div>
      {/* =========================================
          HEADER
      ========================================= */}
      <h1 className="text-xl sm:text-2xl font-bold text-gray-800 mb-4 sm:mb-6">
        Orders
      </h1>

      {/* =========================================
          SEARCH + FILTER
      ========================================= */}
      <form
        onSubmit={handleSearchSubmit}
        className="flex flex-wrap items-center gap-3 mb-5"
      >
        {/* SEARCH */}
        <div className="flex items-center gap-2 bg-white rounded-lg shadow-sm border border-gray-100 px-3 py-2 w-full sm:max-w-md">
          <FaSearch className="text-gray-400 shrink-0" />

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by order ID, customer name or email..."
            className="flex-1 outline-none text-sm min-w-0"
          />

          <button
            type="submit"
            className="text-sm bg-blue-600 text-white px-3 py-1.5 rounded-md hover:bg-blue-700 shrink-0"
          >
            Search
          </button>
        </div>

        {/* STATUS FILTER */}
        <select
          value={status}
          onChange={(e) => handleStatusChange(e.target.value)}
          className="bg-white border border-gray-100 rounded-lg shadow-sm px-3 py-2 text-sm outline-none w-auto min-w-[140px] h-[38px]"
        >
          <option value="">All Statuses</option>

          {ORDER_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </form>

      {/* =========================================
          LOADING
      ========================================= */}
      {loading && (
        <LoadingState label="Loading orders..." />
      )}

      {/* =========================================
          ERROR
      ========================================= */}
      {!loading && error && (
        <ErrorState
          message={error}
          onRetry={() =>
            loadOrders({
              search,
              status,
            })
          }
        />
      )}

      {/* =========================================
          EMPTY
      ========================================= */}
      {!loading &&
        !error &&
        orders.length === 0 && (
          <EmptyState message="No orders found." />
        )}

      {/* =========================================
          ORDERS
      ========================================= */}
      {!loading &&
        !error &&
        orders.length > 0 && (
          <>
            {/* =====================================
                MOBILE / TABLET
            ===================================== */}
            <div className="md:hidden space-y-3">
              {orders.map((order) => (
                <div
                  key={order.id}
                  onClick={() => openOrder(order.id)}
                  className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 hover:border-blue-300 hover:shadow-md transition cursor-pointer"
                >
                  {/* TOP ROW */}
                  <div className="flex items-center justify-between gap-3 mb-3">
                    <div className="min-w-0">
                      <p className="font-semibold text-gray-800">
                        Order #{order.id}
                      </p>

                      <p className="text-xs text-gray-400 mt-1">
                        {new Date(
                          order.created_at
                        ).toLocaleDateString()}
                      </p>
                    </div>

                    <StatusBadge status={order.status} />
                  </div>

                  {/* CUSTOMER */}
                  <div className="mb-3 min-w-0">
                    <p className="text-sm font-medium text-gray-700 truncate">
                      {order.fullName || "Unknown Customer"}
                    </p>

                    <p className="text-xs text-gray-400 truncate">
                      {order.email || "—"}
                    </p>
                  </div>

                  {/* ORDER INFO */}
                  <div className="flex items-center justify-between gap-3 border-t border-gray-100 pt-3">
                    <span className="inline-flex items-center gap-1 text-xs bg-blue-50 text-blue-600 px-2 py-1 rounded-full">
                      <FaBoxOpen size={10} />

                      {order.itemCount ?? 0} item
                      {order.itemCount === 1 ? "" : "s"}
                    </span>

                    <span className="font-semibold text-gray-800">
                      ₹{order.total_amount}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* =====================================
                DESKTOP
            ===================================== */}
            <div className="hidden md:block bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden overflow-x-auto">
              <table className="w-full text-sm min-w-[700px]">
                <thead className="bg-gray-50 text-gray-500 text-left">
                  <tr>
                    <th className="px-4 py-3 font-medium">
                      Order ID
                    </th>

                    <th className="px-4 py-3 font-medium">
                      Customer
                    </th>

                    <th className="px-4 py-3 font-medium">
                      Items
                    </th>

                    <th className="px-4 py-3 font-medium">
                      Total
                    </th>

                    <th className="px-4 py-3 font-medium">
                      Status
                    </th>

                    <th className="px-4 py-3 font-medium">
                      Date
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {orders.map((order) => (
                    <tr
                      key={order.id}
                      onClick={() => openOrder(order.id)}
                      className="border-t border-gray-100 hover:bg-gray-50 cursor-pointer transition"
                    >
                      {/* ORDER ID */}
                      <td className="px-4 py-3 font-medium text-gray-800">
                        #{order.id}
                      </td>

                      {/* CUSTOMER */}
                      <td className="px-4 py-3 text-gray-600">
                        <p className="font-medium">
                          {order.fullName || "—"}
                        </p>

                        <p className="text-xs text-gray-400">
                          {order.email || "—"}
                        </p>
                      </td>

                      {/* ITEMS */}
                      <td className="px-4 py-3 text-gray-500">
                        {order.itemCount ?? 0}
                      </td>

                      {/* TOTAL */}
                      <td className="px-4 py-3 text-gray-800 font-medium">
                        ₹{order.total_amount}
                      </td>

                      {/* STATUS */}
                      <td className="px-4 py-3">
                        <StatusBadge
                          status={order.status}
                        />
                      </td>

                      {/* DATE */}
                      <td className="px-4 py-3 text-gray-500 text-xs">
                        {new Date(
                          order.created_at
                        ).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
    </div>
  );
}

export default AdminOrders;