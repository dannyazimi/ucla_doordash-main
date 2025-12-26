// src/pages/BusinessProfile.jsx
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import Sidebar from "../../components/Sidebar.jsx";
import OrderCard from "../../components/order/OrderCard.jsx";

export default function BusinessProfilePage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState("orders");
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Menu management state
  const [menuItems, setMenuItems] = useState([]);
  const [editingItem, setEditingItem] = useState(null);
  const [newItem, setNewItem] = useState({
    itemName: "",
    price: "",
    category: "entree",
    ingredients: "",
    prepTime: "",
    isAvailable: true,
    imageUrl: "",
  });

  useEffect(() => {
    // Redirect if not logged in or not a restaurant owner
    if (!user) {
      navigate('/login');
      return;
    }
    
    if (user.role !== 'restaurant_owner') {
      navigate('/');
      return;
    }

    if (!user.restaurantName) {
      setLoading(false);
      return;
    }

    // Fetch user's orders and menu items based on restaurant name
    const fetchData = async () => {
      try {
        // Fetch menu items for this restaurant
        try {
          const menuResponse = await fetch(`${import.meta.env.VITE_API_URL}/api/menu-items/vendor/${encodeURIComponent(user.restaurantName)}`, {
            headers: {
              'Authorization': `Bearer ${localStorage.getItem('token')}`
            }
          });

          if (menuResponse.ok) {
            const menuData = await menuResponse.json();
            setMenuItems(menuData);
          }
        } catch (menuError) {
          console.error('Error fetching menu items:', menuError);
        }

        // Fetch orders for this restaurant using restaurant name
        try {
          const ordersResponse = await fetch(`${import.meta.env.VITE_API_URL}/api/orders/restaurant-orders/${encodeURIComponent(user.restaurantName)}`, {
            headers: {
              'Authorization': `Bearer ${localStorage.getItem('token')}`
            }
          });

          if (ordersResponse.ok) {
            const ordersData = await ordersResponse.json();
            setOrders(ordersData);
          } else {
            setOrders([]);
          }
        } catch (ordersError) {
          console.error('Error fetching orders:', ordersError);
          setOrders([]);
        }

      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user, navigate]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };
  
  const handleExportPDF = async (reportType) => {
    try {
      const endpoint = '/api/earnings/monthly-pdf';
      
      const response = await fetch(
        `${import.meta.env.VITE_API_URL}${endpoint}`,
        {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          }
        }
      );

      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${reportType}-report.pdf`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
      } else {
        console.error('Error generating PDF');
      }
    } catch (error) {
      console.error('Error exporting PDF:', error);
    }
  };

  const handleAddItem = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/menu-items`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          ...newItem,
          ingredients: newItem.ingredients.split(',').map(i => i.trim()),
          price: parseFloat(newItem.price)
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to add menu item');
      }

      const addedItem = await response.json();
      setMenuItems([...menuItems, addedItem]);
      setNewItem({
        itemName: "",
        price: "",
        category: "entree",
        ingredients: "",
        prepTime: "",
        isAvailable: true,
        imageUrl: "",
      });

      alert('Menu item added successfully!');
    } catch (error) {
      console.error('Error adding menu item:', error);
      alert(`Failed to add menu item: ${error.message}`);
    }
  };

  const handleUpdateItem = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/menu-items/${editingItem._id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          ...editingItem,
          ingredients: typeof editingItem.ingredients === 'string' 
            ? editingItem.ingredients.split(',').map(i => i.trim())
            : editingItem.ingredients,
          price: parseFloat(editingItem.price)
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to update menu item');
      }

      const updatedItem = await response.json();
      setMenuItems(menuItems.map(item => 
        item._id === updatedItem._id ? updatedItem : item
      ));
      setEditingItem(null);

      alert('Menu item updated successfully!');
    } catch (error) {
      console.error('Error updating menu item:', error);
      alert(`Failed to update menu item: ${error.message}`);
    }
  };

  const handleDeleteItem = async (itemId) => {
    if (!window.confirm('Are you sure you want to delete this item?')) return;

    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/menu-items/${itemId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to delete menu item');
      }

      setMenuItems(menuItems.filter(item => item._id !== itemId));
      alert('Menu item deleted successfully!');
    } catch (error) {
      console.error('Error deleting menu item:', error);
      alert(`Failed to delete menu item: ${error.message}`);
    }
  };

  const tabs = [
    { key: "orders", label: "Orders" },
    { key: "menu", label: "Menu Item Management" },
    { key: "account", label: "Account Info" },
    { key: "settings", label: "Settings" },
  ];

  if (!user) {
    return null;
  }

  return (
    <div className="flex bg-gray-100 min-h-screen">
      <Sidebar />

      <main className="flex-1 w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-4xl font-extrabold text-[#2774AE] mb-6">Business Profile</h1>

        <div className="border-b border-gray-300 mb-6">
          <nav className="-mb-px flex space-x-8">
            {tabs.map((t) => (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                className={`
                  pb-2 font-medium transition
                  ${
                    tab === t.key
                      ? "border-b-4 border-[#2774AE] text-[#2774AE]"
                      : "text-gray-600 hover:text-[#2774AE]"
                  }
                `}
              >
                {t.label}
              </button>
            ))}
          </nav>
        </div>

        {tab === "orders" && (
          <div>
            {loading ? (
              <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#2774AE]"></div>
              </div>
            ) : orders.length > 0 ? (
              <>
                <div className="mb-4 flex justify-end">
                  <button
                    onClick={() => handleExportPDF('earnings')}
                    className="bg-[#2774AE] text-white px-4 py-2 rounded hover:bg-[#1f5e96] transition"
                  >
                    Export Earnings Report
                  </button>
                </div>
                <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
                  {orders.map((order) => (
                    <div key={order._id} className="bg-white rounded-lg shadow p-4">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <h3 className="text-lg font-semibold">
                            Order #{order._id.slice(-6)}
                          </h3>
                          <p className="text-sm text-gray-600">
                            {new Date(order.createdAt).toLocaleDateString()} at{' '}
                            {new Date(order.createdAt).toLocaleTimeString()}
                          </p>
                        </div>
                        <span className="text-[#2774AE] font-bold">
                          ${order.totalAmount.toFixed(2)}
                        </span>
                      </div>
                      
                      <div className="mt-3">
                        <p className="text-sm font-medium text-gray-700">Customer:</p>
                        <p className="text-sm text-gray-600">
                          {order.customer?.firstName} {order.customer?.lastName}
                        </p>
                        <p className="text-sm text-gray-600">{order.customer?.email}</p>
                      </div>

                      <div className="mt-3">
                        <p className="text-sm font-medium text-gray-700">Items:</p>
                        <ul className="mt-1 space-y-1">
                          {order.items.map((item) => (
                            <li key={item._id} className="text-sm text-gray-600">
                              {item.quantity}x {item.menuItem?.itemName || 'Unknown Item'} - ${(item.price * item.quantity).toFixed(2)}
                            </li>
                          ))}
                        </ul>
                      </div>

                      {order.deliveryAddress && (
                        <div className="mt-3">
                          <p className="text-sm font-medium text-gray-700">Delivery Address:</p>
                          <p className="text-sm text-gray-600">{order.deliveryAddress}</p>
                        </div>
                      )}

                      {order.specialInstructions && (
                        <div className="mt-3">
                          <p className="text-sm font-medium text-gray-700">Special Instructions:</p>
                          <p className="text-sm text-gray-600">{order.specialInstructions}</p>
                        </div>
                      )}

                      <div className="mt-4">
                        <span className={`inline-block px-3 py-1 text-sm font-medium rounded-full ${
                          order.status === 'delivered' ? 'bg-green-100 text-green-800' :
                          order.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                          order.status === 'preparing' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-blue-100 text-blue-800'
                        }`}>
                          {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="text-center py-8">
                <p className="text-gray-600">
                  No orders found for {user?.restaurantName || 'your restaurant'}.
                </p>
                <p className="text-sm text-gray-500 mt-2">
                  Orders will appear here when customers place orders from your menu items.
                </p>
              </div>
            )}
          </div>
        )}

        {tab === "menu" && (
          <div>
            <div className="mb-8">
              <h2 className="text-2xl font-semibold mb-4">Add New Menu Item</h2>
              <form onSubmit={handleAddItem} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Item Name</label>
                    <input
                      type="text"
                      value={newItem.itemName}
                      onChange={(e) => setNewItem({ ...newItem, itemName: e.target.value })}
                      className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-[#2774AE] focus:ring-[#2774AE]"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Price</label>
                    <input
                      type="number"
                      step="0.01"
                      value={newItem.price}
                      onChange={(e) => setNewItem({ ...newItem, price: e.target.value })}
                      className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-[#2774AE] focus:ring-[#2774AE]"
                      required
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Category</label>
                    <select
                      value={newItem.category}
                      onChange={(e) => setNewItem({ ...newItem, category: e.target.value })}
                      className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-[#2774AE] focus:ring-[#2774AE]"
                    >
                      <option value="entree">Entree</option>
                      <option value="drink">Drink</option>
                      <option value="dessert">Dessert</option>
                      <option value="snack">Snack</option>
                      <option value="vegan">Vegan</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Prep Time</label>
                    <input
                      type="text"
                      value={newItem.prepTime}
                      onChange={(e) => setNewItem({ ...newItem, prepTime: e.target.value })}
                      className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-[#2774AE] focus:ring-[#2774AE]"
                      placeholder="e.g., 10-15 minutes"
                      required
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Ingredients</label>
                  <input
                    type="text"
                    value={newItem.ingredients}
                    onChange={(e) => setNewItem({ ...newItem, ingredients: e.target.value })}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-[#2774AE] focus:ring-[#2774AE]"
                    placeholder="Comma-separated ingredients"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Image URL</label>
                  <input
                    type="text"
                    value={newItem.imageUrl}
                    onChange={(e) => setNewItem({ ...newItem, imageUrl: e.target.value })}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-[#2774AE] focus:ring-[#2774AE]"
                    placeholder="Optional image URL"
                  />
                </div>
                <button
                  type="submit"
                  className="bg-[#2774AE] text-white px-4 py-2 rounded hover:bg-[#1f5e96] transition"
                >
                  Add Item
                </button>
              </form>
            </div>

            <div>
              <h2 className="text-2xl font-semibold mb-4">Current Menu Items</h2>
              {loading ? (
                <p>Loading menu items...</p>
              ) : menuItems.length > 0 ? (
                <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
                  {menuItems.map((item) => (
                    <div key={item._id} className="bg-white rounded-lg shadow p-4">
                      {editingItem && editingItem._id === item._id ? (
                        <form onSubmit={handleUpdateItem} className="space-y-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700">Item Name</label>
                            <input
                              type="text"
                              value={editingItem.itemName}
                              onChange={(e) => setEditingItem({...editingItem, itemName: e.target.value})}
                              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-[#2774AE] focus:ring-[#2774AE]"
                              required
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700">Price</label>
                            <input
                              type="number"
                              step="0.01"
                              value={editingItem.price}
                              onChange={(e) => setEditingItem({...editingItem, price: e.target.value})}
                              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-[#2774AE] focus:ring-[#2774AE]"
                              required
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700">Category</label>
                            <select
                              value={editingItem.category}
                              onChange={(e) => setEditingItem({...editingItem, category: e.target.value})}
                              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-[#2774AE] focus:ring-[#2774AE]"
                              required
                            >
                              <option value="entree">Entree</option>
                              <option value="drink">Drink</option>
                              <option value="dessert">Dessert</option>
                              <option value="snack">Snack</option>
                              <option value="vegan">Vegan</option>
                              <option value="other">Other</option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700">Ingredients</label>
                            <input
                              type="text"
                              value={typeof editingItem.ingredients === 'string' 
                                ? editingItem.ingredients 
                                : editingItem.ingredients.join(', ')}
                              onChange={(e) => setEditingItem({...editingItem, ingredients: e.target.value})}
                              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-[#2774AE] focus:ring-[#2774AE]"
                              required
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700">Prep Time</label>
                            <input
                              type="text"
                              value={editingItem.prepTime}
                              onChange={(e) => setEditingItem({...editingItem, prepTime: e.target.value})}
                              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-[#2774AE] focus:ring-[#2774AE]"
                              required
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700">Image URL</label>
                            <input
                              type="text"
                              value={editingItem.imageUrl}
                              onChange={(e) => setEditingItem({...editingItem, imageUrl: e.target.value})}
                              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-[#2774AE] focus:ring-[#2774AE]"
                            />
                          </div>
                          <div className="flex space-x-2">
                            <button
                              type="submit"
                              className="bg-[#2774AE] text-white px-4 py-2 rounded hover:bg-[#1f5e96] transition flex-1"
                            >
                              Save
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingItem(null)}
                              className="bg-gray-300 text-gray-700 px-4 py-2 rounded hover:bg-gray-400 transition flex-1"
                            >
                              Cancel
                            </button>
                          </div>
                        </form>
                      ) : (
                        <>
                          <div className="flex justify-between items-start mb-2">
                            <h3 className="text-lg font-semibold">{item.itemName}</h3>
                            <span className="text-[#2774AE] font-bold">${item.price}</span>
                          </div>
                          <div className="text-sm text-gray-600 mb-2">
                            <span className="mr-2">{item.category}</span>
                            <span className="mx-2">•</span>
                            <span>{item.prepTime}</span>
                          </div>
                          <div className="mb-3">
                            <span className="inline-block bg-[#2774AE]/10 text-[#2774AE] px-2 py-1 rounded-full text-sm">
                              {item.isAvailable ? 'Available' : 'Unavailable'}
                            </span>
                          </div>
                          <div className="flex space-x-2">
                            <button
                              onClick={() => setEditingItem(item)}
                              className="text-[#2774AE] hover:text-[#1f5e96]"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => handleDeleteItem(item._id)}
                              className="text-red-600 hover:text-red-800"
                            >
                              Delete
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p>No menu items found.</p>
              )}
            </div>
          </div>
        )}

        {tab === "account" && (
          <div className="space-y-4 text-gray-700 max-w-2xl">
            <div className="bg-white p-6 rounded-lg shadow">
              <h2 className="text-2xl font-semibold mb-4">Account Information</h2>
              <div className="space-y-3">
                <p>
                  <strong>Name:</strong> {user.firstName} {user.lastName}
                </p>
                <p>
                  <strong>Email:</strong> {user.email}
                </p>
                {user.phoneNumber && (
                  <p>
                    <strong>Phone:</strong> {user.phoneNumber}
                  </p>
                )}
                <p>
                  <strong>Restaurant Name:</strong> {user.restaurantName}
                </p>
                <p>
                  <strong>Account Type:</strong> {user.role}
                </p>
              </div>
            </div>
          </div>
        )}

        {tab === "settings" && (
          <div className="space-y-4 text-gray-700 max-w-2xl">
            <div className="bg-white p-6 rounded-lg shadow">
              <h2 className="text-2xl font-semibold mb-4">Account Settings</h2>
              <div className="space-y-4">
                <button 
                  onClick={handleLogout}
                  className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600 transition"
                >
                  Log Out
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
