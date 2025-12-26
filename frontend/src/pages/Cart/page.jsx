// src/pages/CartPage.jsx
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import Sidebar from "@/components/Sidebar";
import { ShoppingCart } from "lucide-react";

function CartItem({ item, onDecrement, onIncrement, onRemove }) {
    return (
        <div className="flex items-center bg-white rounded-lg shadow p-4 space-x-4">
            {item.image && (
                <img src={item.image} alt={item.name} className="w-16 h-16 rounded object-cover" />
            )}
            <div className="flex-1">
                <h3 className="text-lg font-medium">{item.name}</h3>
                <p className="text-gray-500">${item.price.toFixed(2)}</p>
            </div>
            <div className="flex items-center space-x-2">
                <button
                    onClick={() => onDecrement(item.id)}
                    className="p-1 bg-gray-100 rounded hover:bg-gray-200"
                >
                    −
                </button>
                <span>{item.quantity}</span>
                <button
                    onClick={() => onIncrement(item.id)}
                    className="p-1 bg-gray-100 rounded hover:bg-gray-200"
                >
                    +
                </button>
            </div>
            <button onClick={() => onRemove(item.id)} className="p-1 text-red-500 hover:text-red-700">
                Remove
            </button>
        </div>
    );
}

export default function CartPage() {
    const [cart, setCart] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const { user, token } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        if (!user || !token) {
            navigate('/login');
            return;
        }

        const fetchCart = async () => {
            try {
                const response = await fetch('http://localhost:4000/api/cart', {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });

                if (!response.ok) {
                    throw new Error('Failed to fetch cart');
                }

                const data = await response.json();
                if (data.items) {
                    const formattedCart = data.items.map((item) => ({
                        id: item.menuItem._id,
                        name: item.menuItem.itemName,
                        price: item.menuItem.price,
                        quantity: item.quantity,
                        image: item.menuItem.image || null,
                    }));
                    setCart(formattedCart);
                }
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchCart();
    }, [user, token, navigate]);

    const handleIncrement = async (id) => {
        try {
            const item = cart.find(item => item.id === id);
            if (!item) return;

            const response = await fetch('http://localhost:4000/api/cart/update', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    menuItemId: id,
                    quantity: item.quantity + 1
                })
            });

            if (!response.ok) {
                throw new Error('Failed to update cart');
            }

            setCart(c => c.map(it => it.id === id ? { ...it, quantity: it.quantity + 1 } : it));
        } catch (err) {
            setError(err.message);
        }
    };

    const handleDecrement = async (id) => {
        try {
            const item = cart.find(item => item.id === id);
            if (!item || item.quantity <= 1) return;

            const response = await fetch('http://localhost:4000/api/cart/update', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    menuItemId: id,
                    quantity: item.quantity - 1
                })
            });

            if (!response.ok) {
                throw new Error('Failed to update cart');
            }

            setCart(c => c.map(it => it.id === id ? { ...it, quantity: it.quantity - 1 } : it));
        } catch (err) {
            setError(err.message);
        }
    };

    const handleRemove = async (id) => {
        try {
            const response = await fetch(`http://localhost:4000/api/cart/remove/${id}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (!response.ok) {
                throw new Error('Failed to remove item');
            }

            setCart(c => c.filter(it => it.id !== id));
        } catch (err) {
            setError(err.message);
        }
    };

    const handleCheckout = async () => {
        try {
            console.log('Starting checkout with cart:', cart);
            console.log('Total:', total);

            if (!cart || cart.length === 0) {
                setError('Cart is empty');
                return;
            }

            const response = await fetch('http://localhost:4000/api/payment/create-checkout-session', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    items: cart.map(item => ({
                        id: item.id,
                        name: item.name,
                        price: item.price,
                        quantity: item.quantity,
                        description: item.description || ''
                    })),
                    total: total
                })
            });

            if (!response.ok) {
                const errorData = await response.json();
                console.error('Checkout error:', errorData);
                throw new Error(errorData.error || 'Failed to create checkout session');
            }

            const { url } = await response.json();
            console.log('Redirecting to checkout URL:', url);
            window.location.href = url;
        } catch (err) {
            console.error('Checkout error:', err);
            setError(err.message || 'Failed to process checkout');
        }
    };

    const subtotal = cart.reduce((sum, it) => sum + it.price * it.quantity, 0);
    const tax = subtotal * 0.08;
    const total = subtotal + tax;

    if (loading) {
        return (
            <div className="flex min-h-screen bg-gray-50">
                <aside className="w-64 border-r bg-white">
                    <Sidebar />
                </aside>
                <main className="flex-1 p-6">
                    <div className="max-w-4xl mx-auto">
                        <p className="text-center">Loading cart...</p>
                    </div>
                </main>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex min-h-screen bg-gray-50">
                <aside className="w-64 border-r bg-white">
                    <Sidebar />
                </aside>
                <main className="flex-1 p-6">
                    <div className="max-w-4xl mx-auto">
                        <p className="text-center text-red-500">{error}</p>
                    </div>
                </main>
            </div>
        );
    }

    return (
        <div className="flex min-h-screen bg-gray-50">
            <aside className="w-64 border-r bg-white">
                <Sidebar />
            </aside>

            <main className="flex-1 p-6 overflow-auto">
                <div className="max-w-4xl mx-auto">
                    <h1 className="text-3xl font-bold mb-6 flex items-center space-x-2">
                        <ShoppingCart size={28} /> <span>Your Cart</span>
                    </h1>

                    {cart.length === 0 ? (
                        <p className="text-center text-gray-500">Your cart is empty.</p>
                    ) : (
                        <div className="space-y-6">
                            {cart.map((item) => (
                                <CartItem
                                    key={item.id}
                                    item={item}
                                    onIncrement={handleIncrement}
                                    onDecrement={handleDecrement}
                                    onRemove={handleRemove}
                                />
                            ))}

                            <div className="border-t pt-4 space-y-4">
                                <div className="space-y-1">
                                    <div className="flex justify-between">
                                        <span>Subtotal:</span>
                                        <span>${subtotal.toFixed(2)}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span>Tax (8%):</span>
                                        <span>${tax.toFixed(2)}</span>
                                    </div>
                                </div>
                                <div className="text-xl font-semibold">Total: ${total.toFixed(2)}</div>

                                <button 
                                    onClick={handleCheckout}
                                    className="w-full py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition"
                                >
                                    Proceed to Checkout
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}
