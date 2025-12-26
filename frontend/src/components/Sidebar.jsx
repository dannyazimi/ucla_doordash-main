// Description: MenuPage component that displays a list of menu items with filters for categories and vendors.
// Author: Heschel Fernando | Date: 05/11/2025
// src/components/Sidebar.jsx

import React from "react";
import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Sidebar() {
  const { user } = useAuth();

  const navItems = user?.role === 'restaurant_owner'
    ? [{ label: "Business Profile", to: "/business-profile" }]
    : [
        { label: "Home", to: "/" },
        { label: "Orders", to: "/orders" },
        { label: "Cart", to: "/cart" },
        { label: "Account", to: "/profile" }
      ];

  return (
    <aside className="hidden lg:flex lg:w-64 flex-col bg-white border-r border-gray-200 p-6">
      <h2 className="text-2xl font-semibold text-[#2774AE] mb-6">Bruin Dash</h2>
      <nav className="flex flex-col space-y-4">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `transition-colors ${
                isActive ? "text-[#2774AE] font-bold" : "text-gray-700 hover:text-[#2774AE]"
              }`
            }
          >
            {item.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
