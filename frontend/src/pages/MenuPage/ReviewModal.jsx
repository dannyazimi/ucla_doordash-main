// src/pages/MenuPage/ReviewModal.jsx
import React, { useEffect } from "react";
import StarRating from "./StarRating.jsx";

/**
 * ReviewModal displays a modal (popup) for submitting a star‐rating + comment.
 */

export default function ReviewModal({
  isOpen,
  rating,
  hoverRating,
  onClickStar,
  onMouseEnterStar,
  onMouseLeaveStar,
  reviewText,
  setReviewText,
  onCancel,
  onSubmit,
}) {
  // Trap focus when the modal opens, optionally
  useEffect(() => {
    if (isOpen) {
      document.body.classList.add("overflow-hidden");
    } else {
      document.body.classList.remove("overflow-hidden");
    }
    return () => {
      document.body.classList.remove("overflow-hidden");
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Semi-transparent backdrop */}
      <div className="absolute inset-0 bg-black bg-opacity-50" onClick={onCancel} />

      {/* Modal Card (white box) */}
      <div className="relative bg-white rounded-lg shadow-xl w-11/12 max-w-md mx-auto p-6 z-10">
        {/* Close “X” in top-right corner */}
        <button
          onClick={onCancel}
          className="absolute top-3 right-3 text-gray-500 hover:text-gray-700 focus:outline-none"
          aria-label="Close review modal"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="w-5 h-5"
            viewBox="0 0 20 20"
            fill="currentColor"
          >
            <path
              fillRule="evenodd"
              d="M6.293 6.293a1 1 0 011.414 0L10 
                 8.586l2.293-2.293a1 1 0 
                 111.414 1.414L11.414 10l2.293 
                 2.293a1 1 0 01-1.414 1.414L10 
                 11.414l-2.293 2.293a1 1 0 
                 01-1.414-1.414L8.586 10 6.293 
                 7.707a1 1 0 010-1.414z"
              clipRule="evenodd"
            />
          </svg>
        </button>

        <h2 className="text-xl font-semibold text-gray-800 mb-4">Write a Review</h2>

        {/* Star Rating Row */}
        <StarRating
          rating={rating}
          hoverRating={hoverRating}
          onClickStar={onClickStar}
          onMouseEnterStar={onMouseEnterStar}
          onMouseLeaveStar={onMouseLeaveStar}
        />

        {/* Comment Textarea */}
        <textarea
          value={reviewText}
          onChange={(e) => setReviewText(e.target.value)}
          rows={4}
          placeholder="Write your comments..."
          className="mt-4 w-full border border-gray-300 rounded-md p-2 text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#2774AE]/50 resize-none"
        />

        {/* Cancel + Submit Buttons */}
        <div className="mt-6 flex justify-end space-x-2">
          <button
            onClick={onCancel}
            className="px-4 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 transition"
          >
            Cancel
          </button>
          <button
            onClick={onSubmit}
            className="px-4 py-2 bg-[#2774AE] text-white rounded-md hover:bg-[#2774AE]/90 transition"
          >
            Submit
          </button>
        </div>
      </div>
    </div>
  );
}
