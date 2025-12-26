// Author: Heschel Fernando | Date: 05/11/2025
// Description: ProductPage component that displays a detailed view of a menu item, including options for quantity, toppings, and priority delivery.
// src/pages/ProductPage.jsx

import React, { useState } from "react";
import { useParams, useLocation, useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar.jsx";

export default function ProductPage() {
  const { id } = useParams();
  const { state } = useLocation();
  const navigate = useNavigate();

  // Grab the item passed via Link.state
  const item = state?.item;
  if (!item || String(item.id) !== id) {
    return (
      <div className="flex items-center justify-center h-screen">
        <p className="text-red-500">Item not found.</p>
        <button onClick={() => navigate("/")} className="mt-4 px-4 py-2 bg-gray-200 rounded">
          Back to Menu
        </button>
      </div>
    );
  }

  // local UI state
  const [qty, setQty] = useState(1);
  const [selected, setSelected] = useState([]);
  const [priority, setPriority] = useState(false);
  const [idx, setIdx] = useState(0);

  // compute totals
  const toppingsCost = selected.length * 0.5;
  const priorityCost = priority ? 2.0 : 0;
  const total = (item.price * qty + toppingsCost + priorityCost).toFixed(2);

  function toggleTop(t) {
    setSelected((prev) => (prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]));
  }

  return (
    <div className="flex bg-gray-100 min-h-screen">
      <Sidebar />

      <main className="flex-1 max-w-4xl mx-auto p-8 space-y-8">
        {/* Back */}
        <button onClick={() => navigate(-1)} className="text-gray-600 hover:text-gray-800">
          ← Back to Menu
        </button>

        {/* Title */}
        <h1 className="text-4xl font-bold text-[#2774AE]">{item.itemName}</h1>

        {/* Carousel */}
        <div className="relative">
          <img
            src={item.images ? item.images[idx] : item.imageUrl}
            alt={item.itemName}
            className="w-full h-72 object-cover rounded-lg"
          />
          {item.images && (
            <>
              <button
                onClick={() => setIdx((i) => (i - 1 + item.images.length) % item.images.length)}
                className="absolute left-3 top-1/2 bg-white p-2 rounded-full shadow"
              >
                ‹
              </button>
              <button
                onClick={() => setIdx((i) => (i + 1) % item.images.length)}
                className="absolute right-3 top-1/2 bg-white p-2 rounded-full shadow"
              >
                ›
              </button>
            </>
          )}
        </div>

        {/* Options */}
        <div className="space-y-6">
          {/* Quantity */}
          <div className="flex items-center space-x-4">
            <span className="font-medium">Quantity:</span>
            <button
              onClick={() => setQty((q) => Math.max(1, q - 1))}
              className="px-3 py-1 bg-gray-200 rounded"
            >
              –
            </button>
            <span className="w-6 text-center">{qty}</span>
            <button onClick={() => setQty((q) => q + 1)} className="px-3 py-1 bg-gray-200 rounded">
              +
            </button>
          </div>

          {/* Toppings */}
          {item.toppings && (
            <fieldset className="space-y-2">
              <legend className="font-medium">Toppings ($0.50 each):</legend>
              <div className="flex flex-wrap gap-3">
                {item.toppings.map((t) => (
                  <label key={t} className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      checked={selected.includes(t)}
                      onChange={() => toggleTop(t)}
                      className="form-checkbox"
                    />
                    <span>{t}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          )}

          {/* Priority */}
          <label className="flex items-center space-x-2">
            <input
              type="checkbox"
              checked={priority}
              onChange={() => setPriority((p) => !p)}
              className="form-checkbox"
            />
            <span>Priority Delivery (+$2.00)</span>
          </label>
        </div>

        {/* Total & CTA */}
        <div className="flex items-center justify-between mt-8">
          <span className="text-2xl font-bold">${total}</span>
          <button className="px-6 py-3 bg-[#2774AE] text-white rounded-lg hover:bg-[#1f5e96] transition">
            Add to Cart
          </button>
        </div>
      </main>
    </div>
  );
}
