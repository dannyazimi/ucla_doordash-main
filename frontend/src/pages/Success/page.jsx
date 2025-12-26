import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCircle, Loader2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function SuccessPage() {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const sessionId = searchParams.get('session_id');
    const orderId = searchParams.get('order_id');
    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const { user } = useAuth();

    useEffect(() => {
        const verifyOrder = async () => {
            if (!orderId) {
                setError('No order ID provided');
                setLoading(false);
                return;
            }

            const token = localStorage.getItem('token');
            if (!token) {
                setError('Please log in to view your order');
                setLoading(false);
                navigate('/login');
                return;
            }

            try {
                // Clear the cart first
                const clearCartResponse = await fetch('http://localhost:4000/api/cart', {
                    method: 'DELETE',
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    }
                });

                if (!clearCartResponse.ok) {
                    console.error('Failed to clear cart:', await clearCartResponse.text());
                }

                // Then verify the order
                const response = await fetch(`http://localhost:4000/api/orders/${orderId}`, {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    }
                });

                if (!response.ok) {
                    const errorData = await response.json();
                    console.error('Order verification failed:', errorData);
                    if (response.status === 401) {
                        setError('Your session has expired. Please log in again.');
                        navigate('/login');
                        return;
                    }
                    throw new Error(errorData.message || 'Failed to verify order');
                }

                const data = await response.json();
                console.log('Order data:', data);
                setOrder(data);
            } catch (err) {
                console.error('Error in verifyOrder:', err);
                setError('Failed to verify order status. Please check your order history.');
            } finally {
                setLoading(false);
            }
        };

        verifyOrder();
    }, [orderId, navigate]);

    const handleReturnHome = () => {
        navigate('/');
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <Loader2 className="w-8 h-8 animate-spin text-blue-600 mx-auto mb-4" />
                    <p className="text-gray-600">Verifying your order...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-8 text-center">
                    <h1 className="text-2xl font-bold text-red-600 mb-4">
                        Error
                    </h1>
                    <p className="text-gray-600 mb-8">
                        {error}
                    </p>
                    <div className="space-y-4">
                        <button
                            onClick={() => navigate('/orders')}
                            className="w-full py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition"
                        >
                            View Order History
                        </button>
                        <button
                            onClick={handleReturnHome}
                            className="w-full py-3 bg-gray-600 text-white font-semibold rounded-lg hover:bg-gray-700 transition"
                        >
                            Return to Home
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
            <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-8 text-center">
                <div className="flex justify-center mb-6">
                    <CheckCircle className="w-16 h-16 text-green-500" />
                </div>
                <h1 className="text-2xl font-bold text-gray-800 mb-4">
                    Payment Successful!
                </h1>
                <p className="text-gray-600 mb-4">
                    Thank you for your order. Your payment has been processed successfully.
                </p>
                {order && (
                    <div className="mb-8 text-left bg-gray-50 p-4 rounded-lg">
                        <h2 className="font-semibold mb-2">Order Details:</h2>
                        <p className="text-sm text-gray-600">Order ID: {order._id}</p>
                        <p className="text-sm text-gray-600">Status: {order.status}</p>
                        <p className="text-sm text-gray-600">Total: ${order.totalAmount.toFixed(2)}</p>
                        <p className="text-sm text-gray-600">Items: {order.items.length}</p>
                    </div>
                )}
                <div className="space-y-4">
                    <button
                        onClick={() => navigate('/orders')}
                        className="w-full py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition"
                    >
                        View Order History
                    </button>
                    <button
                        onClick={handleReturnHome}
                        className="w-full py-3 bg-gray-600 text-white font-semibold rounded-lg hover:bg-gray-700 transition"
                    >
                        Return to Home
                    </button>
                </div>
            </div>
        </div>
    );
} 