// src/pages/MenuPage/MenuItemCard.jsx
// Author: Heschel Fernando | Date: 05/11/2025
// Description: MenuItemCard component that displays a single menu item with its details.
//              Added “Leave a Review” button + modal (star rating + comment).

import React, { useState, useEffect } from "react";
import StarRating from "./StarRating.jsx";
import ReviewModal from "./ReviewModal.jsx";
import ReviewsModal from "./ReviewsModal.jsx";
import { useAuth } from "../../context/authcontext";

export default function MenuItemCard({ item, onAddToCart, disabled }) {
  const { user } = useAuth();

  const {
    _id, // menu item ID
    itemName,
    price,
    category,
    ingredients,
    prepTime,
    vendor,
    isAvailable,
    imageUrl,
  } = item;

  // ─────────────────────────────────────────────────────────────────────────────
  // Review state/hooks
  // ─────────────────────────────────────────────────────────────────────────────
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [isReviewsModalOpen, setIsReviewsModalOpen] = useState(false);
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [reviewText, setReviewText] = useState("");
  const [averageRating, setAverageRating] = useState(0);
  const [totalReviews, setTotalReviews] = useState(0);

  // Fetch average rating when component mounts
  useEffect(() => {
    fetchAverageRating();
  }, []);

  // Modal control functions
  const openReviewModal = () => {
    setIsReviewModalOpen(true);
  };

  const closeReviewModal = () => {
    setIsReviewModalOpen(false);
    setRating(0);
    setHoverRating(0);
    setReviewText("");
  };

  const openReviewsModal = () => {
    setIsReviewsModalOpen(true);
  };

  const closeReviewsModal = () => {
    setIsReviewsModalOpen(false);
  };

  // Fetch the average rating for this menu item
  const fetchAverageRating = async () => {
    try {
      const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";
      const response = await fetch(`${API_URL}/api/reviews/${_id}`);

      if (!response.ok) {
        throw new Error(`Failed to fetch reviews: ${response.status}`);
      }

      const reviews = await response.json();

      if (reviews.length > 0) {
        // Calculate average rating
        const sum = reviews.reduce((acc, review) => acc + review.rating, 0);
        setAverageRating(sum / reviews.length);
        setTotalReviews(reviews.length);
      }
    } catch (err) {
      console.error("Error fetching average rating:", err);
    }
  };

  // Submit review handler
  const handleSubmitReview = async () => {
    if (rating === 0) {
      alert("Please select a star rating before submitting.");
      return;
    }

    if (!user) {
      alert("You must be logged in to leave a review.");
      return;
    }

    const payload = {
      reviewer: user._id,
      menuItem: _id, // Changed from menuItemId to menuItem to match backend model
      rating,
      comment: reviewText.trim(),
    };

    try {
      const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";
      const res = await fetch(`${API_URL}/api/reviews`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error("Failed to submit review");

      // On success, close+reset modal
      closeReviewModal();
      alert("Thank you for your review!");

      // Refresh the average rating display
      fetchAverageRating();
    } catch (err) {
      console.error(err);
      alert("There was a problem submitting your review. Please try again.");
    }
  };

  return (
    <>
      <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-300">
        {/* ─── Product Image ────────────────────────────────────────────────────── */}
        <div className="relative h-48">
          <img
            src={imageUrl || "/images/placeholder-food.jpg"}
            alt={itemName}
            className="w-full h-full object-cover"
          />
          {!isAvailable && (
            <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
              <span className="text-white text-xl font-bold">Unavailable</span>
            </div>
          )}
        </div>

        {/* ─── Details, Price, “Add to Cart” ─────────────────────────────────────── */}
        <div className="p-4">
          <div className="flex justify-between items-start mb-2">
            <h3 className="text-lg font-semibold text-gray-800">{itemName}</h3>
            <span className="text-[#2774AE] font-bold">${price}</span>
          </div>

          {/* Average Rating Display */}
          {averageRating > 0 && (
            <div className="flex items-center mb-2">
              <StarRating rating={averageRating} readOnly={true} size={16} />
              <span className="ml-2 text-sm text-gray-600">
                ({averageRating.toFixed(1)}) {totalReviews}{" "}
                {totalReviews === 1 ? "review" : "reviews"}
              </span>
            </div>
          )}

          <div className="flex items-center text-sm text-gray-600 mb-2">
            <span className="mr-2">{vendor}</span>
            <span className="mx-2">•</span>
            <span>{prepTime}</span>
          </div>

          <div className="mb-3">
            <span className="inline-block bg-[#2774AE]/10 text-[#2774AE] px-2 py-1 rounded-full text-sm">
              {category.charAt(0).toUpperCase() + category.slice(1)}
            </span>
          </div>

          <div className="text-sm text-gray-600 mb-4">
            <p className="font-medium mb-1">Ingredients:</p>
            <p className="line-clamp-2">{ingredients.join(", ")}</p>
          </div>

          <button
            className={`w-full py-2 px-4 rounded-md text-white font-medium transition-colors ${
              !isAvailable || disabled
                ? "bg-gray-400 cursor-not-allowed"
                : "bg-[#2774AE] hover:bg-[#2774AE]/90"
            }`}
            disabled={!isAvailable || disabled}
            onClick={onAddToCart}
          >
            {!isAvailable ? "Unavailable" : disabled ? "Adding..." : "Add to Cart"}
          </button>

          {/* ─── “Leave a Review” button ─────────────────────────────────────────── */}
          <div className="grid grid-cols-2 gap-2 mt-3">
            <button
              onClick={openReviewModal}
              className="py-2 px-4 border border-[#2774AE] rounded-md text-[#2774AE] font-medium hover:bg-[#2774AE]/5 transition"
            >
              Leave a Review
            </button>

            {totalReviews > 0 && (
              <button
                onClick={openReviewsModal}
                className="py-2 px-4 border border-[#2774AE] rounded-md text-[#2774AE] font-medium hover:bg-[#2774AE]/5 transition"
              >
                See All Reviews
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ───────────────────────────────────────────────────────────────────────────
         REVIEW MODAL (renders only if isReviewModalOpen === true)
         ─────────────────────────────────────────────────────────────────────────── */}
      <ReviewModal
        isOpen={isReviewModalOpen}
        rating={rating}
        hoverRating={hoverRating}
        onClickStar={(val) => setRating(val)}
        onMouseEnterStar={(val) => setHoverRating(val)}
        onMouseLeaveStar={() => setHoverRating(0)}
        reviewText={reviewText}
        setReviewText={setReviewText}
        onCancel={closeReviewModal}
        onSubmit={handleSubmitReview}
      />

      {/* ───────────────────────────────────────────────────────────────────────────
         REVIEWS MODAL (renders only if isReviewsModalOpen === true)
         ─────────────────────────────────────────────────────────────────────────── */}
      <ReviewsModal
        isOpen={isReviewsModalOpen}
        menuItemId={_id}
        menuItemName={itemName}
        onClose={closeReviewsModal}
      />
    </>
  );
}
