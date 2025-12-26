import React, { useEffect, useState } from "react";
import Layout from "../../components/Layout";
import OrderCard from "../../components/order/OrderCard";
import Sidebar from "../../components/Sidebar";

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await fetch(
          `${import.meta.env.VITE_API_URL}/api/orders/my-orders`,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem(
                "token"
              )}`,
            },
          }
        );
        if (!res.ok) throw new Error("Network response was not ok");
        const data = await res.json();
        setOrders(data);
      } catch {
        setError("Failed to load orders");
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  if (loading) return null;
  if (error) return <div>{error}</div>;

  return (
    <Layout>
      <h2>My Orders</h2>
      {orders.length === 0 ? (
        <div>No orders found.</div>
      ) : (
        <ul>
          {orders.map((order) => (
            <li
              key={order._id}
              style={{
                marginBottom: 20,
                padding: 10,
              }}
            >
              <OrderCard key={order._id} order={order} />
            </li>
          ))}
        </ul>
      )}
    </Layout>
  );
}
