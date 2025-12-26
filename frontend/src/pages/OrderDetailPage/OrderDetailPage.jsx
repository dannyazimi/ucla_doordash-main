import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
} from "../../components/ui/card";
import TransportTimeline from "../../components/order/TransportTimeline";
import { Button } from "../../components/ui/button";
import UclaMap from "../../components/UclaMap";
import Layout from "../../components/Layout";
import VendorName from "../../components/order/VendorName";

const statusStepMap = {
  pending: "Order received! We're getting things ready.",
  confirmed: "Your order has been confirmed by the restaurant.",
  preparing: "The restaurant is preparing your delicious meal.",
  ready: "Your order is ready and on its way to you!",
  delivered: "Enjoy your meal! Your order has been delivered.",
};

const ORDER_POLLING_INTERVAL = 30_00; // 30 seconds
const STATUS_UPDATE_INTERVAL = 5000; // 5 seconds for demo

const statusProgression = [
  "pending",
  "confirmed",
  "preparing",
  "ready",
  "delivered",
];

export default function OrderDetailPage() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // TODO: Enable polling for order updates disabled for demo purposes
  // useEffect(() => {
  //   let intervalId;
  //   let statusUpdateInterval;

  //   const fetchOrder = async () => {
  //     try {
  //       const res = await fetch(
  //         `${import.meta.env.VITE_API_URL}/api/orders/${id}`,
  //         {
  //           headers: {
  //             Authorization: `Bearer ${localStorage.getItem(
  //               "token"
  //             )}`,
  //           },
  //         }
  //       );
  //       if (!res.ok) throw new Error("Network response was not ok");
  //       const data = await res.json();
  //       console.log("Fetched order data:", data);
  //       setOrder(data);

  //       // Stop polling if order is delivered
  //       if (data.status === "delivered" && intervalId) {
  //         clearInterval(intervalId);
  //       }
  //     } catch {
  //       setError("Failed to load order");
  //     } finally {
  //       setLoading(false);
  //     }
  //   };

  //   // Set up polling - fetch every 30 seconds
  //   intervalId = setInterval(fetchOrder, ORDER_POLLING_INTERVAL);

  //   // Cleanup intervals on unmount
  //   return () => {
  //     clearInterval(intervalId);
  //   };
  // }, [id]);

  useEffect(() => {
    let statusUpdateInterval;

    const fetchOrder = async () => {
      try {
        const res = await fetch(
          `${import.meta.env.VITE_API_URL}/api/orders/${id}`,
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
        setOrder(data);

        if (data && data.status !== "delivered") {
          startStatusProgression(data);
        }
      } catch {
        setError("Failed to load order");
      } finally {
        setLoading(false);
      }
    };

    const updateOrderStatus = async (newStatus) => {
      try {
        await fetch(
          `${import.meta.env.VITE_API_URL}/api/orders/${id}/status`,
          {
            method: "PATCH",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${localStorage.getItem(
                "token"
              )}`,
            },
            body: JSON.stringify({ status: newStatus }),
          }
        );
        // After updating status, fetch the order again
        fetchOrder();
      } catch (error) {
        console.error("Failed to update order status:", error);
      }
    };

    const startStatusProgression = (currentOrder) => {
      // Don't start progression if already delivered
      if (currentOrder?.status === "delivered") return;

      // Find current status index, default to 0 if not found
      let currentStatusIndex =
        statusProgression.indexOf(currentOrder?.status) || 0;
      statusUpdateInterval = setInterval(() => {
        currentStatusIndex++;
        if (currentStatusIndex < statusProgression.length) {
          updateOrderStatus(statusProgression[currentStatusIndex]);
        } else {
          // Stop progression when delivered
          clearInterval(statusUpdateInterval);
        }
      }, STATUS_UPDATE_INTERVAL);
    };

    // Initial fetch
    fetchOrder();

    return () => {
      // Cleanup intervals on unmount
      if (statusUpdateInterval) clearInterval(statusUpdateInterval);
    };
  }, []);

  if (loading) return null;
  if (error) return <div>{error}</div>;
  if (!order) return <div>No order found.</div>;

  return (
    <Layout>
      <div className="w-full h-full flex flex-1 gap-8">
        <div className="flex flex-col flex-[1]">
          <Card className="p-4 flex flex-col gap-3">
            <CardHeader className="flex-1">
              <TransportTimeline status={order.status} />
              <CardDescription className="min-h-[2rem] flex text-xs">
                {statusStepMap[order.status.toLowerCase()] ||
                  "Unknown Status"}
              </CardDescription>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col gap-4">
              <VendorName
                className="text-2xl font-bold"
                restaurantNames={order.restaurantNames}
                items={order.items}
              />

              <p className="text-lg">{order.vendorName}</p>

              <div>
                <h2 className="text-xl font-semibold">Items:</h2>
                <ul className="list-disc pl-5">
                  {order.items.map((item, index) => (
                    <li key={item._id || index} className="text-lg">
                      {item.quantity} x{" "}
                      {item.menuItem?.itemName || "Unknown Item"} ($
                      {item.price})
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <p className="text-lg font-semibold">Bruin Deliver</p>
                <p>
                  {`${order.deliveryUser?.firstName} ${order.deliveryUser?.lastName}`}
                </p>
                <p>({order.deliveryUser?.phoneNumber})</p>
              </div>
            </CardContent>
            <CardFooter>
              <div className="flex w-full gap-2">
                <Button variant="outline" className="flex-1 ">
                  Help
                </Button>
                <Button asChild className="flex-1 bg-[#2774AE]">
                  <Link to="/">Back to Home</Link>
                </Button>
              </div>
            </CardFooter>
          </Card>
        </div>

        <div className="flex-[2] flex rounded-xl border-1 overflow-hidden">
          <UclaMap
            destinationAddress={order?.deliveryAddress}
            vendorAddress={order?.vendor?.address}
          />
        </div>
      </div>
    </Layout>
  );
}
