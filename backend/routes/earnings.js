const express = require('express');
const router = express.Router();
const PDFDocument = require('pdfkit');
const moment = require('moment');
const Order = require('../models/Order');
const auth = require('../middleware/auth');

// Get all spending/earnings and generate PDF
router.get('/monthly-pdf', auth, async (req, res) => {
    try {
        const userRole = req.user.role;
        const query = {};

        if (userRole !== 'restaurant_owner') {
            query.customer = req.user._id;
        }

        const orders = await Order.find(query)
            .populate('items.menuItem')
            .populate('customer', 'firstName lastName email');

        let filteredOrders = orders;
        let total = 0;
        let totalItems = 0;

        if (userRole === 'restaurant_owner') {
            // Filter orders that contain items from this restaurant
            filteredOrders = orders.map(order => {
                const merchantItems = order.items.filter(item => 
                    item.menuItem && 
                    item.menuItem.vendor === req.user.restaurantName
                );
                
                const orderTotal = merchantItems.reduce((sum, item) => 
                    sum + (item.price * item.quantity), 0
                );
                
                return {
                    ...order.toObject(),
                    items: merchantItems,
                    totalAmount: orderTotal
                };
            }).filter(order => order.items.length > 0);

            // Calculate totals from filtered orders
            total = filteredOrders.reduce((sum, order) => sum + order.totalAmount, 0);
            totalItems = filteredOrders.reduce((sum, order) => 
                sum + order.items.reduce((itemSum, item) => itemSum + item.quantity, 0), 0
            );
        } else {
            filteredOrders.forEach(order => {
                total += order.totalAmount;
                totalItems += order.items.reduce((sum, item) => sum + item.quantity, 0);
            });
        }

        const averageOrderValue = filteredOrders.length > 0 ? total / filteredOrders.length : 0;
        const averageItemsPerOrder = filteredOrders.length > 0 ? totalItems / filteredOrders.length : 0;

        // Set response headers
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename=${userRole === 'restaurant_owner' ? 'earnings' : 'spending'}-report.pdf`);

        const doc = new PDFDocument({ margin: 50 });
        doc.pipe(res);

        // Header
        doc.fontSize(20)
           .text('BruinDash', { align: 'center' })
           .moveDown();

        const reportTitle = userRole === 'restaurant_owner' ? 'Restaurant Earnings Report' : 'Spending Report';
        doc.fontSize(16)
           .text(reportTitle, { align: 'center' })
           .moveDown();

        doc.fontSize(14)
           .text(`Generated for: ${req.user.firstName} ${req.user.lastName}`, { align: 'center' });

        if (userRole === 'restaurant_owner') {
            doc.text(`Restaurant: ${req.user.restaurantName}`, { align: 'center' });
        }
        doc.moveDown();

        // Summary Statistics
        doc.fontSize(16)
           .text('Summary Statistics', { align: 'center', underline: true })
           .moveDown();

        doc.fontSize(14)
           .text(`Total Orders: ${filteredOrders.length}`)
           .text(`Total Amount: $${total.toFixed(2)}`)
           .text(`Average Order Value: $${averageOrderValue.toFixed(2)}`)
           .text(`Total Items: ${totalItems}`)
           .text(`Average Items per Order: ${averageItemsPerOrder.toFixed(1)}`)
           .moveDown();

        // Orders
        if (filteredOrders.length > 0) {
            doc.text('Order Details:', { underline: true })
               .moveDown();

            filteredOrders.forEach((order, index) => {
                doc.fontSize(12)
                   .text(`Order #${index + 1}`)
                   .text(`Date: ${order.createdAt.toLocaleDateString()}`)
                   .text(`Total: $${order.totalAmount.toFixed(2)}`)
                   .text(`Status: ${order.status}`);

                if (userRole === 'restaurant_owner') {
                    // Show customer details for vendor reports
                    if (order.customer) {
                        doc.text(`Customer: ${order.customer.firstName} ${order.customer.lastName}`)
                           .text(`Email: ${order.customer.email}`);
                    }

                    // Show items from this restaurant only
                    if (order.items.length > 0) {
                        doc.text('Items:');
                        order.items.forEach(item => {
                            doc.text(`- ${item.quantity}x ${item.menuItem.itemName} - $${(item.price * item.quantity).toFixed(2)}`);
                        });
                    }
                } else {
                    // Show all items for customer reports
                    if (order.items.length > 0) {
                        doc.text('Items:');
                        order.items.forEach(item => {
                            doc.text(`- ${item.quantity}x ${item.menuItem?.itemName || 'Unknown Item'} - $${(item.price * item.quantity).toFixed(2)}`);
                        });
                    }
                }

                doc.moveDown();
            });
        } else {
            doc.text('No orders found.');
        }

        doc.end();
    } catch (error) {
        console.error('Error generating PDF:', error);
        
        if (!res.headersSent) {
            res.status(500).json({ 
                message: 'Error generating PDF report',
                details: error.message 
            });
        }
    }
});

module.exports = router;
