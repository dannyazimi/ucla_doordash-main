// Author: Heschel Fernando | Date: 05/11/2025
// Description: MenuPage component that displays a list of menu items with filters for categories and vendors.

import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../../components/Sidebar.jsx";
import MenuItemCard from "./MenuItemCard.jsx";
import Layout from "../../components/layout.jsx";
import { useAuth } from "../../context/AuthContext";

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

export default function MenuPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [catSel, setCatSel] = useState("all");
  const [venSel, setVenSel] = useState("all");
  const [addingToCart, setAddingToCart] = useState(false);
  const { user, token } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchMenuItems();
  }, []);

  const handleAddToCart = async (menuItemId) => {
    if (!user || !token) {
      navigate('/login');
      return;
    }

    if (addingToCart) return;

    try {
      setAddingToCart(true);
      const response = await fetch(`${API_URL}/api/cart/add`, {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ menuItemId, quantity: 1 }),
      });

      if (!response.ok) {
        if (response.status === 401) {
          // Token expired or invalid
          navigate('/login');
          return;
        }
        const error = await response.json();
        throw new Error(error.message || "Failed to add to cart");
      }

      // Show success message
      const successMessage = document.createElement('div');
      successMessage.className = 'fixed top-4 right-4 bg-green-500 text-white px-4 py-2 rounded shadow-lg z-50';
      successMessage.textContent = 'Item added to cart successfully!';
      document.body.appendChild(successMessage);
      setTimeout(() => successMessage.remove(), 3000);
    } catch (error) {
      // Show error message
      const errorMessage = document.createElement('div');
      errorMessage.className = 'fixed top-4 right-4 bg-red-500 text-white px-4 py-2 rounded shadow-lg z-50';
      errorMessage.textContent = error.message || "Failed to add item to cart";
      document.body.appendChild(errorMessage);
      setTimeout(() => errorMessage.remove(), 3000);
    } finally {
      setAddingToCart(false);
    }
  };

  const fetchMenuItems = async () => {
    try {
      const response = await fetch(`${API_URL}/api/menu-items`);
      
      if (!response.ok) {
        throw new Error(`Failed to fetch menu items: ${response.status} ${response.statusText}`);
      }
      
      const data = await response.json();
      setItems(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const vendors = ["all", ...new Set(items.map((i) => i.vendor))];
  const categories = ["all", "drink", "entree", "dessert", "snack", "vegan", "other"];

  const filtered = items.filter(
    (it) =>
      (catSel === "all" || it.category === catSel) &&
      (venSel === "all" || it.vendor === venSel)
  );

  if (loading) {
    return (
      <Layout>
        <div className="flex justify-center items-center h-screen">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#2774AE]"></div>
        </div>
      </Layout>
    );
  }

  if (error) {
    return (
      <Layout>
        <div className="flex flex-col items-center justify-center h-screen">
          <p className="text-red-500 text-xl mb-4">{error}</p>
          <button 
            onClick={fetchMenuItems}
            className="px-4 py-2 bg-[#2774AE] text-white rounded hover:bg-[#2774AE]/90"
          >
            Retry
          </button>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <h1 className="text-4xl font-extrabold text-[#2774AE]">
        Welcome to Bruin Dash
      </h1>
      <hr className="border-gray-300" />

      {/* Categories */}
      <div className="overflow-x-auto -mx-4 px-4 py-2">
        <div className="inline-flex items-center space-x-2">
          <span className="font-medium text-[#2774AE]">Categories:</span>
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => setCatSel(c)}
              className={`flex-shrink-0 px-4 py-2 rounded-full border-2 transition ${
                catSel === c
                  ? "bg-[#2774AE] text-white border-[#2774AE]"
                  : "text-[#2774AE] border-[#2774AE] hover:bg-[#2774AE]/10"
              }`}
            >
              {c.charAt(0).toUpperCase() + c.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Vendors */}
      <div className="overflow-x-auto -mx-4 px-4 py-2">
        <div className="inline-flex items-center space-x-2">
          <span className="font-medium text-[#2774AE]">Vendors:</span>
          {vendors.map((v) => (
            <button
              key={v}
              onClick={() => setVenSel(v)}
              className={`flex-shrink-0 px-4 py-2 rounded-full border-2 transition ${
                venSel === v
                  ? "bg-[#2774AE] text-white border-[#2774AE]"
                  : "text-[#2774AE] border-[#2774AE] hover:bg-[#2774AE]/10"
              }`}
            >
              {v.charAt(0).toUpperCase() + v.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Menu Items Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
        {filtered.map((item) => (
          <MenuItemCard 
            key={item._id} 
            item={item} 
            onAddToCart={() => handleAddToCart(item._id)}
            disabled={addingToCart}
          />
        ))}
      </div>
    </Layout>
  );
}
