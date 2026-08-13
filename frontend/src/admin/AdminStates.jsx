import React from "react";
import { FaExclamationCircle, FaInbox } from "react-icons/fa";

export function LoadingState({ label = "Loading..." }) {
  return (
    <div className="flex items-center justify-center py-16 text-gray-400">
      <div className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mr-3" />
      {label}
    </div>
  );
}

export function ErrorState({ message = "Something went wrong.", onRetry }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <FaExclamationCircle className="text-red-400 text-3xl mb-3" />
      <p className="text-gray-600 mb-3">{message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700"
        >
          Retry
        </button>
      )}
    </div>
  );
}

export function EmptyState({ message = "Nothing here yet." }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center text-gray-400">
      <FaInbox className="text-3xl mb-3" />
      <p>{message}</p>
    </div>
  );
}
