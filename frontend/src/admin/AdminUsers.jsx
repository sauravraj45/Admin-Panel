import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaSearch, FaBoxOpen } from "react-icons/fa";
import { getUsers } from "./adminApi";
import { LoadingState, ErrorState, EmptyState } from "./AdminStates";

function AdminUsers() {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  function loadUsers(searchTerm) {
    setLoading(true);
    setError(null);

    getUsers(searchTerm)
      .then(setUsers)
      .catch(() => setError("Failed to load users."))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    loadUsers("");
  }, []);

  function handleSearchSubmit(e) {
    e.preventDefault();
    loadUsers(search);
  }

  return (
    <div>
      <h1 className="text-xl sm:text-2xl font-bold text-gray-800 mb-4 sm:mb-6">
        Users
      </h1>

      <form
        onSubmit={handleSearchSubmit}
        className="flex items-center gap-2 mb-5 bg-white rounded-lg shadow-sm border border-gray-100 px-3 py-2 w-full sm:max-w-md"
      >
        <FaSearch className="text-gray-400 shrink-0" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name or email..."
          className="flex-1 outline-none text-sm min-w-0"
        />
        <button
          type="submit"
          className="text-sm bg-blue-600 text-white px-3 py-1.5 rounded-md hover:bg-blue-700 shrink-0"
        >
          Search
        </button>
      </form>

      {loading && <LoadingState label="Loading users..." />}

      {!loading && error && (
        <ErrorState message={error} onRetry={() => loadUsers(search)} />
      )}

      {!loading && !error && users.length === 0 && (
        <EmptyState message="No users found." />
      )}

      {!loading && !error && users.length > 0 && (
        <>
          {/* MOBILE / TABLET: stacked cards */}
          <div className="md:hidden space-y-3">
            {users.map((user) => (
              <div
                key={user.id}
                onClick={() => navigate(`/users/${user.id}`)}
                className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 hover:border-blue-300 transition cursor-pointer"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-medium text-gray-800 truncate">
                      {user.fullName}
                    </p>
                    <p className="text-sm text-gray-500 truncate">
                      {user.email}
                    </p>
                    <p className="text-xs text-gray-400 mt-1">#{user.id}</p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs bg-blue-50 text-blue-600 px-2 py-1 rounded-full shrink-0">
                    <FaBoxOpen size={10} />
                    {user.orderCount} orders
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* DESKTOP: table, whole row clickable */}
          <div className="hidden md:block bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden overflow-x-auto">
            <table className="w-full text-sm min-w-[600px]">
              <thead className="bg-gray-50 text-gray-500 text-left">
                <tr>
                  <th className="px-4 py-3 font-medium">ID</th>
                  <th className="px-4 py-3 font-medium">Name</th>
                  <th className="px-4 py-3 font-medium">Email</th>
                  <th className="px-4 py-3 font-medium">Total Orders</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr
                    key={user.id}
                    onClick={() => navigate(`/users/${user.id}`)}
                    className="border-t border-gray-100 hover:bg-gray-50 cursor-pointer"
                  >
                    <td className="px-4 py-3 text-gray-500">#{user.id}</td>
                    <td className="px-4 py-3 font-medium text-gray-800">
                      {user.fullName}
                    </td>
                    <td className="px-4 py-3 text-gray-600">{user.email}</td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center gap-1 text-sm bg-blue-50 text-blue-600 px-2 py-1 rounded-full">
                        <FaBoxOpen size={10} />
                        {user.orderCount ?? 0}
                      </span>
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

export default AdminUsers;