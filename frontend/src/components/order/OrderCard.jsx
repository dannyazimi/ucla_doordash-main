import { Link } from "react-router-dom";
import VendorName from "./VendorName";

const formatPrice = (price) => {
  return Number(price).toFixed(2);
};

// src/components/OrderCard.jsx
export default function OrderCard({ order }) {
  const statusStyles = {
    delivered: "bg-[#2774AE]/10 text-[#2774AE]",
    "on-the-way": "bg-[#FFD100]/10 text-[#FFD100]",
    cancelled: "bg-red-100 text-red-600",
    pending: "bg-gray-100 text-gray-700",
    confirmed: "bg-blue-100 text-black",
    preparing: "bg-gray-100 text-gray-700",
    ready: "bg-gray-100 text-gray-700",
  };

  return (
    <Link
      to={`/orders/${order._id}`}
      className="block hover:shadow-lg transition-shadow h-full"
    >
      <div className="bg-white rounded-lg shadow p-4 flex flex-col justify-between h-full">
        <div>
          <VendorName
            restaurantNames={order.restaurantNames}
            items={order.items}
          />
          <p className="text-gray-600 text-sm">
            {new Date(order.createdAt).toLocaleDateString()} &middot;{" "}
            <span className="font-medium">
              ${formatPrice(order.totalAmount)}
            </span>
          </p>
          <ul className="mt-3 list-disc list-inside text-gray-700 space-y-1">
            {order.items.map((item) => (
              <li key={item._id}>
                {item.quantity} x{" "}
                {item.menuItem?.itemName || "Unknown Item"} ($
                {formatPrice(item.price)})
              </li>
            ))}
          </ul>
        </div>
        <div className="mt-4 flex justify-start">
          <span
            className={`inline-block px-3 py-1 text-sm font-medium rounded-full ${
              statusStyles[order.status?.toLowerCase()] ||
              "bg-gray-100 text-gray-700"
            }`}
          >
            {order.status}
          </span>
        </div>
      </div>
    </Link>
  );
}
