import React, { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { FaArrowLeft, FaUserCircle, FaTrash } from "react-icons/fa";
import { getUserDetails, deleteUser } from "./adminApi";
import { LoadingState, ErrorState, EmptyState } from "./AdminStates";
import StatusBadge from "./StatusBadge";

function AdminUserDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState(null);

  function load() {
    setLoading(true);
    setError(null);

    getUserDetails(id)
      .then(setData)
      .catch((err) => {
        if (err?.response?.status === 404) {
          setError("User not found.");
        } else {
          setError("Failed to load user details.");
        }
      })
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  function handleDelete() {
    setDeleting(true);
    setDeleteError(null);

    deleteUser(id)
      .then(() => {
        navigate("/users");
      })
      .catch(() => {
        setDeleteError("Failed to delete user. Please try again.");
        setDeleting(false);
      });
  }

  if (loading) return <LoadingState label="Loading user..." />;
  if (error) return <ErrorState message={error} onRetry={load} />;
  if (!data) return null;

  const { user, orders } = data;

  return (
    <div>
      <Link
        to="/users"
        className="inline-flex items-center gap-2 text-sm text-blue-600 hover:underline mb-5"
      >
        <FaArrowLeft /> Back to Users
      </Link>

      {/* USER CARD */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 flex items-center justify-between gap-4 mb-6 flex-wrap">
        <div className="flex items-center gap-4">
          <FaUserCircle className="text-5xl text-blue-500" />
          <div>
            <p className="text-lg font-bold text-gray-800">{user.fullName}</p>
            <p className="text-sm text-gray-500">{user.email}</p>
            <p className="text-xs text-gray-400 mt-1">User ID: #{user.id}</p>
          </div>
        </div>

        <div className="text-right">
          {confirmingDelete ? (
            <div className="flex items-center gap-3">
              <span className="text-xs text-gray-500">
                Delete this user and their order history?
              </span>
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="text-xs bg-red-600 text-white px-3 py-1.5 rounded-md hover:bg-red-700 disabled:opacity-50"
              >
                {deleting ? "Deleting..." : "Confirm Delete"}
              </button>
              <button
                onClick={() => setConfirmingDelete(false)}
                disabled={deleting}
                className="text-xs text-gray-500 hover:underline"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              onClick={() => setConfirmingDelete(true)}
              className="inline-flex items-center gap-1.5 text-sm text-red-600 hover:underline"
            >
              <FaTrash size={12} /> Delete User
            </button>
          )}

          {deleteError && (
            <p className="text-xs text-red-500 mt-1">{deleteError}</p>
          )}
        </div>
      </div>

      <h2 className="text-lg font-bold text-gray-800 mb-3">
        Orders ({orders.length})
      </h2>

      {orders.length === 0 && <EmptyState message="This user has no orders yet." />}

      <div className="space-y-4">
        {orders.map((order) => (
          <Link
            key={order.id}
            to={`/orders/${order.id}`}
            className="block bg-white rounded-xl shadow-sm border border-gray-100 p-4 hover:border-blue-300 transition"
          >
            <div className="flex flex-wrap justify-between items-center gap-2 mb-2">
              <p className="font-semibold text-gray-800">
                Order #{order.id}
              </p>
              <StatusBadge status={order.status} />
            </div>

            <p className="text-sm text-gray-500">
              {order.items?.length || 0} item(s) &middot; ₹{order.total_amount}{" "}
              &middot; {order.payment_method}
            </p>

            <p className="text-xs text-gray-400 mt-1">
              {new Date(order.created_at).toLocaleString()}
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
}

export default AdminUserDetails;