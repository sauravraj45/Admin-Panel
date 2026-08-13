import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { FaArrowLeft } from "react-icons/fa";
import { getOrderDetails, updateOrderStatus, ORDER_STATUSES } from "./adminApi";
import { LoadingState, ErrorState } from "./AdminStates";
import StatusBadge from "./StatusBadge";

function AdminOrderDetails() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [updating, setUpdating] = useState(false);
  const [updateError, setUpdateError] = useState(null);
  const [updateSuccess, setUpdateSuccess] = useState(false);

  function load() {
    setLoading(true);
    setError(null);

    getOrderDetails(id)
      .then(setOrder)
      .catch((err) => {
        if (err?.response?.status === 404) {
          setError("Order not found.");
        } else {
          setError("Failed to load order details.");
        }
      })
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  function handleStatusChange(e) {
    const newStatus = e.target.value;
    setUpdating(true);
    setUpdateError(null);
    setUpdateSuccess(false);

    updateOrderStatus(id, newStatus)
      .then((res) => {
        setOrder((prev) => ({ ...prev, status: res.order.status }));
        setUpdateSuccess(true);
        setTimeout(() => setUpdateSuccess(false), 2500);
      })
      .catch(() => {
        setUpdateError("Failed to update order status. Please try again.");
      })
      .finally(() => setUpdating(false));
  }

  if (loading) return <LoadingState label="Loading order..." />;
  if (error) return <ErrorState message={error} onRetry={load} />;
  if (!order) return null;

  return (
    <div>
      <Link
        to="/orders"
        className="inline-flex items-center gap-2 text-sm text-blue-600 hover:underline mb-5"
      >
        <FaArrowLeft /> Back to Orders
      </Link>

      <div className="flex flex-wrap justify-between items-start gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Order #{order.id}
          </h1>
          <p className="text-sm text-gray-400">
            Placed on {new Date(order.created_at).toLocaleString()}
          </p>
        </div>

        <div className="text-right">
          <div className="flex items-center gap-2 mb-1">
            <StatusBadge status={order.status} />
          </div>

          <select
            value={order.status}
            onChange={handleStatusChange}
            disabled={updating}
            className="bg-white border border-gray-200 rounded-lg shadow-sm px-3 py-2 text-sm outline-none disabled:opacity-50"
          >
            {ORDER_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          {updating && (
            <p className="text-xs text-gray-400 mt-1">Updating...</p>
          )}
          {updateSuccess && (
            <p className="text-xs text-green-600 mt-1">Status updated ✓</p>
          )}
          {updateError && (
            <p className="text-xs text-red-500 mt-1">{updateError}</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* LEFT: ITEMS */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-100 p-5">
          <h2 className="font-semibold text-gray-800 mb-4">Ordered Items</h2>

          <div className="space-y-3">
            {order.items.map((item) => (
              <div
                key={item.id}
                className="flex justify-between items-center border-b border-gray-100 pb-3 last:border-0 last:pb-0"
              >
                <div>
                  <p className="font-medium text-gray-800">{item.title}</p>
                  <p className="text-xs text-gray-400">
                    Qty: {item.quantity} &middot; ₹{item.price} each
                  </p>
                </div>
                <p className="font-medium text-gray-800">
                  ₹{(item.price * item.quantity).toFixed(2)}
                </p>
              </div>
            ))}
          </div>

          <div className="flex justify-between items-center mt-5 pt-4 border-t border-gray-100">
            <p className="font-semibold text-gray-800">Total Amount</p>
            <p className="text-lg font-bold text-gray-800">
              ₹{order.total_amount}
            </p>
          </div>

          <p className="text-sm text-gray-500 mt-2">
            Payment Method:{" "}
            <span className="font-medium text-gray-700">
              {order.payment_method}
            </span>
          </p>
        </div>

        {/* RIGHT: CUSTOMER + DELIVERY */}
        <div className="space-y-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
            <h2 className="font-semibold text-gray-800 mb-3">Customer</h2>
            <p className="text-sm text-gray-700">{order.fullName}</p>
            <p className="text-sm text-gray-500">{order.email}</p>
            <p className="text-xs text-gray-400 mt-1">
              User ID: #{order.user_id}
            </p>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
            <h2 className="font-semibold text-gray-800 mb-3">
              Delivery Address
            </h2>
            {order.address ? (
              <div className="text-sm text-gray-600 space-y-1">
                <p className="font-medium text-gray-800">
                  {order.address.name}
                </p>
                <p>{order.address.phone}</p>
                <p>{order.address.address}</p>
                <p>
                  {order.address.city}, {order.address.state} -{" "}
                  {order.address.pincode}
                </p>
              </div>
            ) : (
              <p className="text-sm text-gray-400">
                No address on file for this order.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminOrderDetails;
