// src/pages/MenuPage/StarRating.jsx
import React from "react";
import { Star } from "lucide-react";

export default function StarRating({
  rating,
  hoverRating,
  onClickStar,
  onMouseEnterStar,
  onMouseLeaveStar,
  readOnly = false,
  size = 24,
}) {
  return (
    <div className="flex items-center space-x-1">
      {[1, 2, 3, 4, 5].map((value) => {
        // If this star index is ≤ hoverRating (when hovering),
        // else if ≤ rating (locked in), treat as "filled."
        const isFilled = value <= (hoverRating || rating);

        // For read-only mode, just render stars without interactive elements
        if (readOnly) {
          return (
            <div key={value} className="focus:outline-none">
              <Star
                size={size}
                fill={isFilled ? "currentColor" : "none"}
                strokeWidth={2}
                className={isFilled ? "text-yellow-400" : "text-gray-300"}
              />
            </div>
          );
        }

        // Interactive mode with buttons
        return (
          <button
            key={value}
            type="button"
            onClick={() => onClickStar(value)}
            onMouseEnter={() => onMouseEnterStar(value)}
            onMouseLeave={() => onMouseLeaveStar(0)}
            className="focus:outline-none"
          >
            <Star
              size={size}
              fill={isFilled ? "currentColor" : "none"}
              strokeWidth={2}
              className={isFilled ? "text-yellow-400" : "text-gray-300"}
            />
          </button>
        );
      })}
    </div>
  );
}
