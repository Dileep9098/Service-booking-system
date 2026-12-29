import { Link } from 'react-router-dom';
import axiosInstance from '../../../apiHandler/axiosInstance';
import Config from '../../../Config/Config';
import { getAllCategories, getAllItems } from '../../../Store/feature/Items/itemSlice';
import React, { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux';
export default function Dashboard() {
    const { user } = useSelector(state => state.auth);
    const { items } = useSelector(state => state.items);
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);
    const [loading, setLoading] = useState(false);
    const [totalCount, setTotalCount] = useState(0);
    const [totalIncome, setTotalIncome] = useState(0);
    const [filterStatus, setFilterStatus] = useState('all');
    const [orders, setOrders] = useState([]);
    const [allTables, setAllTables] = useState([]);
    const [monthlyOrders, setMonthlyOrders] = useState([]);
    const [chartData, setChartData] = useState([]);
    const [lastThreeDaysOrders, setLastThreeDaysOrders] = useState([]);
    const [topSellingItems, setTopSellingItems] = useState([]);
    const [tables, setTables] = useState([]);


    const dispatch = useDispatch();

    useEffect(() => {
        dispatch(getAllCategories());
        dispatch(getAllItems());
        fetchTodayOrders(true);
        fetchMonthlyOrders();
        fetchLastThreeDaysOrders();
        fetchTopSellingItems();
        fetchTables();
    }, [dispatch]);

    useEffect(() => {
        if (monthlyOrders.length > 0) {
            prepareChartData();
        }
    }, [monthlyOrders]);

    useEffect(() => {
        if (chartData.length > 0) {
            initializeChart();
        }
        if (lastThreeDaysOrders.length > 0) {
            initializeMiniCharts();
        }
    }, [chartData, lastThreeDaysOrders]);

    useEffect(() => {
        if (topSellingItems.length > 0) {
            // Try multiple approaches to render the chart
            setTimeout(() => {
                initializeTopItemsChart();
            }, 100);

            setTimeout(() => {
                initializeTopItemsChart();
            }, 500);

            setTimeout(() => {
                initializeTopItemsChart();
            }, 1000);
        }
    }, [topSellingItems]);

    const initializeChart = () => {
        const chartElement = document.getElementById('payment-records-chart');
        if (!chartElement) return;

        // Clear existing chart
        chartElement.innerHTML = '';

        // Create canvas for chart
        const canvas = document.createElement('canvas');
        chartElement.appendChild(canvas);

        const ctx = canvas.getContext('2d');

        // Prepare data for the chart
        const labels = chartData.map(item => item.date);
        const ordersData = chartData.map(item => item.orders);
        const revenueData = chartData.map(item => item.revenue);

        // Simple line chart implementation
        const maxValue = Math.max(...revenueData, ...ordersData);
        const chartWidth = chartElement.offsetWidth;
        const chartHeight = 200;
        canvas.width = chartWidth;
        canvas.height = chartHeight;

        // Draw axes
        ctx.strokeStyle = '#e0e0e0';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(40, 10);
        ctx.lineTo(40, chartHeight - 30);
        ctx.lineTo(chartWidth - 20, chartHeight - 30);
        ctx.stroke();

        // Draw revenue line
        ctx.strokeStyle = '#007bff';
        ctx.lineWidth = 2;
        ctx.beginPath();

        revenueData.forEach((value, index) => {
            const x = 40 + (index * (chartWidth - 60) / (revenueData.length - 1));
            const y = chartHeight - 30 - (value / maxValue) * (chartHeight - 40);

            if (index === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        });
        ctx.stroke();

        // Draw revenue points
        ctx.fillStyle = '#007bff';
        revenueData.forEach((value, index) => {
            const x = 40 + (index * (chartWidth - 60) / (revenueData.length - 1));
            const y = chartHeight - 30 - (value / maxValue) * (chartHeight - 40);

            ctx.beginPath();
            ctx.arc(x, y, 4, 0, 2 * Math.PI);
            ctx.fill();
        });

        // Draw labels
        ctx.fillStyle = '#666';
        ctx.font = '10px Arial';
        ctx.textAlign = 'center';

        labels.forEach((label, index) => {
            const x = 40 + (index * (chartWidth - 60) / (labels.length - 1));
            ctx.fillText(label, x, chartHeight - 10);
        });

        // Draw title
        ctx.font = '12px Arial';
        ctx.fillText('Monthly Sales Trend', chartWidth / 2, 20);
    };

    const initializeMiniCharts = () => {
        // Today's Orders Chart
        const todayChart = document.getElementById('today-orders-chart');
        if (todayChart && lastThreeDaysStats.today.orders > 0) {
            drawMiniChart(todayChart, lastThreeDaysStats.today.orders, '#10b981');
        }

        // Yesterday's Orders Chart
        const yesterdayChart = document.getElementById('yesterday-orders-chart');
        if (yesterdayChart && lastThreeDaysStats.yesterday.orders > 0) {
            drawMiniChart(yesterdayChart, lastThreeDaysStats.yesterday.orders, '#f59e0b');
        }

        // Day Before Yesterday Chart
        const dayBeforeChart = document.getElementById('day-before-orders-chart');
        if (dayBeforeChart && lastThreeDaysStats.dayBeforeYesterday.orders > 0) {
            drawMiniChart(dayBeforeChart, lastThreeDaysStats.dayBeforeYesterday.orders, '#3b82f6');
        }
    };

    const drawMiniChart = (element, value, color) => {
        element.innerHTML = '';
        const canvas = document.createElement('canvas');
        element.appendChild(canvas);

        const ctx = canvas.getContext('2d');
        const width = 120;
        const height = 80;
        canvas.width = width;
        canvas.height = height;

        // Create sample data points for line chart
        const dataPoints = [value * 0.6, value * 0.8, value * 0.7, value * 0.9, value];
        const maxValue = Math.max(...dataPoints, 1);

        // Draw line chart
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.beginPath();

        dataPoints.forEach((point, index) => {
            const x = 20 + (index * (width - 40) / (dataPoints.length - 1));
            const y = height - 20 - (point / maxValue) * (height - 30);

            if (index === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        });
        ctx.stroke();

        // Draw data points
        ctx.fillStyle = color;
        dataPoints.forEach((point, index) => {
            const x = 20 + (index * (width - 40) / (dataPoints.length - 1));
            const y = height - 20 - (point / maxValue) * (height - 30);

            ctx.beginPath();
            ctx.arc(x, y, 3, 0, 2 * Math.PI);
            ctx.fill();
        });

        // Draw value text
        ctx.fillStyle = '#666';
        ctx.font = '10px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(value.toString(), width / 2, height - 2);
    };

    const initializeTopItemsChart = () => {
        console.log('=== CHART INITIALIZATION START ===');
        console.log('Initializing top items chart...', topSellingItems.length);

        const chartElement = document.getElementById('top-items-donut');
        console.log('Chart element found:', !!chartElement);

        if (!chartElement) {
            console.log('Chart element not found');
            return;
        }

        console.log('Chart element dimensions:', chartElement.offsetWidth, 'x', chartElement.offsetHeight);

        // Clear existing chart
        chartElement.innerHTML = '';

        if (topSellingItems.length === 0) {
            console.log('No top selling items data');
            chartElement.innerHTML = '<div style="text-align: center; color: #666; padding: 50px; width: 100%; height: 100%; display: flex; align-items: center; justify-content: center;">No data available</div>';
            return;
        }

        console.log('Drawing donut chart with', topSellingItems.length, 'items');
        console.log('Top items data:', topSellingItems.slice(0, 5));

        // Create canvas for donut chart
        const canvas = document.createElement('canvas');
        canvas.style.width = '100%';
        canvas.style.height = '100%';
        canvas.style.maxWidth = '200px';
        canvas.style.maxHeight = '200px';
        canvas.style.margin = '0 auto';
        canvas.style.cursor = 'pointer';
        chartElement.appendChild(canvas);
        console.log('Canvas created and appended with styles');

        const ctx = canvas.getContext('2d');
        const width = 200;
        const height = 200;
        canvas.width = width;
        canvas.height = height;
        console.log('Canvas context set up:', width, 'x', height);

        // Prepare data for donut chart (top 5 items)
        const topItems = topSellingItems.slice(0, 5);
        const colors = ["#3454d1", "#0d519e", "#1976d2", "#1e88e5", "#2196f3"];

        // Filter out items with zero or invalid revenue
        const validItems = topItems.filter(item => item.revenue > 0);
        console.log('Valid items for chart:', validItems.length, 'out of', topItems.length);

        if (validItems.length === 0) {
            console.log('No valid items with revenue > 0');
            chartElement.innerHTML = '<div style="text-align: center; color: #666; padding: 50px; width: 100%; height: 100%; display: flex; align-items: center; justify-content: center;">No sales data available</div>';
            return;
        }

        const total = validItems.reduce((sum, item) => sum + item.revenue, 0);
        console.log('Total revenue from valid items:', total);

        const centerX = width / 2;
        const centerY = height / 2;
        const outerRadius = 70;
        const innerRadius = 40;
        console.log('Chart dimensions calculated');

        let currentAngle = -Math.PI / 2; // Start from top

        // Draw donut segments
        validItems.forEach((item, index) => {
            const sliceAngle = (item.revenue / total) * 2 * Math.PI;
            console.log(`Drawing segment ${index}: ${item.name} - ${item.revenue} (${sliceAngle} radians)`);

            // Draw outer arc
            ctx.beginPath();
            ctx.arc(centerX, centerY, outerRadius, currentAngle, currentAngle + sliceAngle);
            ctx.arc(centerX, centerY, innerRadius, currentAngle + sliceAngle, currentAngle, true);
            ctx.closePath();
            ctx.fillStyle = colors[index];
            ctx.fill();
            console.log(`Segment ${index} filled with color ${colors[index]}`);

            // Draw percentage text - Fix NaN issue
            const percentage = total > 0 ? ((item.revenue / total) * 100).toFixed(1) : '0.0';
            const textAngle = currentAngle + sliceAngle / 2;
            const textX = centerX + Math.cos(textAngle) * (outerRadius + 15);
            const textY = centerY + Math.sin(textAngle) * (outerRadius + 15);

            ctx.fillStyle = '#666';
            ctx.font = '10px Arial';
            ctx.textAlign = 'center';
            ctx.fillText(percentage + '%', textX, textY);
            console.log(`Percentage text added: ${percentage}% (revenue: ${item.revenue}, total: ${total})`);

            currentAngle += sliceAngle;
        });

        // Draw center text
        ctx.fillStyle = '#333';
        ctx.font = 'bold 14px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('Top 5', centerX, centerY - 5);
        ctx.font = '12px Arial';
        ctx.fillText('Items', centerX, centerY + 10);
        console.log('Center text added');

        // Force canvas redraw
        ctx.drawImage(canvas, 0, 0);
        console.log('Canvas redraw forced');

        // Add click event listener to canvas
        canvas.addEventListener('click', (e) => {
            const rect = canvas.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            // Calculate click position relative to canvas
            const canvasX = (x / rect.width) * width;
            const canvasY = (y / rect.height) * height;

            // Check which segment was clicked
            const dx = canvasX - centerX;
            const dy = canvasY - centerY;
            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance >= innerRadius && distance <= outerRadius) {
                // Calculate angle
                let angle = Math.atan2(dy, dx);
                if (angle < -Math.PI / 2) angle += 2 * Math.PI;
                angle += Math.PI / 2;

                // Find which segment
                let currentAngle = 0;
                for (let i = 0; i < validItems.length; i++) {
                    const sliceAngle = (validItems[i].revenue / total) * 2 * Math.PI;
                    if (angle >= currentAngle && angle < currentAngle + sliceAngle) {
                        const item = validItems[i];
                        showItemDetailsModal(item, ((item.revenue / total) * 100).toFixed(1));
                        break;
                    }
                    currentAngle += sliceAngle;
                }
            }
        });

        // Add hover effect to canvas
        canvas.addEventListener('mousemove', (e) => {
            const rect = canvas.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            const canvasX = (x / rect.width) * width;
            const canvasY = (y / rect.height) * height;

            const dx = canvasX - centerX;
            const dy = canvasY - centerY;
            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance >= innerRadius && distance <= outerRadius) {
                canvas.style.cursor = 'pointer';
            } else {
                canvas.style.cursor = 'default';
            }
        });

        console.log('Canvas click and hover events added');

        console.log('=== CHART INITIALIZATION COMPLETE ===');
        console.log('Donut chart completed successfully');
    };


    const showItemDetailsModal = (item, percentage) => {
        // Create modal HTML
        const modalHtml = `
            <div class="modal fade" id="itemDetailsModal" tabindex="-1" aria-labelledby="itemDetailsModalLabel" aria-hidden="true">
                <div class="modal-dialog modal-dialog-centered">
                    <div class="modal-content">
                        <div class="modal-header bg-primary text-white">
                            <h5 class="modal-title text-white" id="itemDetailsModalLabel">
                                <i class="feather-shopping-bag me-2"></i>
                                ${item.name}
                            </h5>
                            <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Close"></button>
                        </div>
                        <div class="modal-body">
                            <div class="row g-3">
                                <div class="col-12 text-center mb-3">
                                    <img src="${item.image ? `/assets/images/menu/${item.image}` : 'https://via.placeholder.com/150'}" 
                                         alt="${item.name}" 
                                         class="rounded-circle" 
                                         style="width: '100px', height: '100px', objectFit: 'cover', border: '4px solid #e9ecef'">
                                </div>
                                <div class="col-md-6">
                                    <div class="card border-0 bg-light">
                                        <div class="card-body text-center">
                                            <div class="d-flex align-items-center justify-content-center mb-2">
                                                <i class="feather-package text-primary me-2"></i>
                                                <h6 class="mb-0">Quantity Sold</h6>
                                            </div>
                                            <h3 class="text-primary mb-0">${item.quantity}</h3>
                                            <small class="text-muted">Units</small>
                                        </div>
                                    </div>
                                </div>
                                <div class="col-md-6">
                                    <div class="card border-0 bg-light">
                                        <div class="card-body text-center">
                                            <div class="d-flex align-items-center justify-content-center mb-2">
                                                <i class="fa-solid fa-indian-rupee-sign text-success me-2"></i>
                                                <h6 class="mb-0">Revenue</h6>
                                            </div>
                                            <h3 class="text-success mb-0">₹${item.revenue.toLocaleString('en-IN')}</h3>
                                            <small class="text-muted">Total Sales</small>
                                        </div>
                                    </div>
                                </div>
                                <div class="col-12">
                                    <div class="card border-0 bg-gradient-light">
                                        <div class="card-body">
                                            <div class="d-flex align-items-center justify-content-between mb-2">
                                                <div class="d-flex align-items-center">
                                                    <i class="feather-pie-chart text-info me-2"></i>
                                                    <h6 class="mb-0">Market Share</h6>
                                                </div>
                                                <span class="badge bg-info text-white fs-6">${percentage}%</span>
                                            </div>
                                            <div class="progress" style="height: '8px'">
                                                <div class="progress-bar bg-info" role="progressbar" style="width: ${percentage}%" 
                                                     aria-valuenow="${percentage}" aria-valuemin="0" aria-valuemax="100"></div>
                                            </div>
                                            <small class="text-muted">Percentage of total sales</small>
                                        </div>
                                    </div>
                                </div>
                                <div class="col-md-6">
                                    <div class="card border-0">
                                        <div class="card-body">
                                            <div class="d-flex align-items-center">
                                                <i class="feather-tag text-warning me-2"></i>
                                                <div>
                                                    <h6 class="mb-0">Unit Price</h6>
                                                    <p class="text-muted mb-0">₹${item.price.toLocaleString('en-IN')}</p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div class="col-md-6">
                                    <div class="card border-0">
                                        <div class="card-body">
                                            <div class="d-flex align-items-center">
                                                <i class="feather-trending-up text-success me-2"></i>
                                                <div>
                                                    <h6 class="mb-0">Avg. Revenue/Unit</h6>
                                                    <p class="text-muted mb-0">₹${(item.revenue / item.quantity).toFixed(2).toLocaleString('en-IN')}</p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">
                                <i class="feather-x me-1"></i>
                                Close
                            </button>
                            <button type="button" class="btn btn-primary" onclick="viewItemDetails('${item.name}')">
                                <i class="feather-eye me-1"></i>
                                View Details
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;

        // Remove existing modal if any
        const existingModal = document.getElementById('itemDetailsModal');
        if (existingModal) {
            existingModal.remove();
        }

        // Add modal to body
        document.body.insertAdjacentHTML('beforeend', modalHtml);

        // Show modal using Bootstrap
        const modal = new bootstrap.Modal(document.getElementById('itemDetailsModal'));
        modal.show();

        // Remove modal from DOM when hidden
        document.getElementById('itemDetailsModal').addEventListener('hidden.bs.modal', function () {
            this.remove();
        });
    };

    // Global function for view details button
    window.viewItemDetails = (itemName) => {
        console.log('View details for:', itemName);
        // You can implement navigation to detailed item page here
        const modal = bootstrap.Modal.getInstance(document.getElementById('itemDetailsModal'));
        modal.hide();
    };

    const fetchTables = async () => {
        try {
            const res = await axiosInstance.get(
                `${Config.END_POINT_LIST["GET_TABLES_BY_RESTAURANT"]}/${user?.restaurant?._id}`,
            );
            // // // debugger

            if (res.data?.success && res.data.data) {
                setTables(res.data.data);
                console.log('Tables fetched:', res.data.data.length);
            }
        } catch (err) {
            console.error("Error fetching tables:", err);
        }
    };

    const getTableStatusColor = (status) => {
        switch (status?.toUpperCase()) {
            case 'FREE':
            case 'AVAILABLE':
                return 'success';
            case 'OCCUPIED':
            case 'BUSY':
                return 'danger';
            case 'RESERVED':
                return 'warning';
            case 'MAINTENANCE':
                return 'secondary';
            default:
                return 'primary';
        }
    };

    const getTableStatusText = (status) => {
        switch (status?.toUpperCase()) {
            case 'FREE':
            case 'AVAILABLE':
                return 'Free';
            case 'OCCUPIED':
            case 'BUSY':
                return 'Occupied';
            case 'RESERVED':
                return 'Reserved';
            case 'MAINTENANCE':
                return 'Maintenance';
            default:
                return status || 'Unknown';
        }
    };

    const prepareChartData = () => {
        // Group orders by date
        const dailyData = {};

        monthlyOrders.forEach(order => {
            const date = new Date(order.createdAt).toLocaleDateString('en-IN', {
                day: 'numeric',
                month: 'short'
            });

            if (!dailyData[date]) {
                dailyData[date] = {
                    orders: 0,
                    revenue: 0
                };
            }

            dailyData[date].orders += 1;
            dailyData[date].revenue += order.grandTotal || 0;
        });

        // Convert to array format for chart
        const chartArray = Object.keys(dailyData).map(date => ({
            date,
            orders: dailyData[date].orders,
            revenue: dailyData[date].revenue
        }));

        setChartData(chartArray);
    };

    const fetchTopSellingItems = async () => {
        try {
            console.log('Fetching top selling items...');
            const res = await axiosInstance.get(
                Config.END_POINT_LIST["ADMIN_GET_ALL_ORDER"],
                {
                    params: {
                        limit: 1000
                    }
                }
            );
            // // // debugger

            console.log('Orders response:', res.data);

            if (res.data?.success && res.data.orders) {
                console.log('Processing orders:', res.data.orders.length);

                // Calculate top selling items from all orders
                const itemSales = {};
                let totalItemsProcessed = 0;

                res.data.orders.forEach(order => {
                    console.log('Processing order:', order._id, 'Items:', order.items);
                    if (order.items && Array.isArray(order.items)) {
                        order.items.forEach(item => {
                            totalItemsProcessed++;
                            console.log('Processing item:', item);
                            const itemName = item.name || item.itemName || item.foodName || 'Unknown Item';
                            const quantity = item.quantity || 1;
                            const price = item.basePrice || item.grandTotal || item.totalPrice || 0;
                            const image = item.image && item.image.length > 0 ? item.image[0] : null;

                            console.log('Item details:', { itemName, quantity, price, grandTotal: order.grandTotal, image });

                            if (!itemSales[itemName]) {
                                itemSales[itemName] = {
                                    name: itemName,
                                    quantity: 0,
                                    revenue: 0,
                                    price: price,
                                    image: image
                                };
                            }

                            itemSales[itemName].quantity += quantity;
                            itemSales[itemName].revenue += price * quantity;
                        });
                    } else {
                        console.log('Order has no items array or items is not array');
                        // Try to get item details from order level
                        if (order.grandTotal && order.grandTotal > 0) {
                            const itemName = 'Order Total';
                            if (!itemSales[itemName]) {
                                itemSales[itemName] = {
                                    name: itemName,
                                    quantity: 1,
                                    revenue: 0,
                                    price: order.grandTotal
                                };
                            }
                            itemSales[itemName].revenue += order.grandTotal;
                            console.log('Added order total as item:', order.grandTotal);
                        }
                    }
                });

                console.log('Total items processed:', totalItemsProcessed);
                console.log('Unique items found:', Object.keys(itemSales).length);
                console.log('Item sales data:', itemSales);

                // Sort by revenue (highest first) and take top 10
                const topItems = Object.values(itemSales)
                    .sort((a, b) => b.revenue - a.revenue)
                    .slice(0, 10);

                console.log('Top selling items:', topItems);
                setTopSellingItems(topItems);
            } else {
                console.log('No orders found in response');
            }
        } catch (err) {
            console.error("Error fetching top selling items:", err);
        }
    };

    const getLastThreeDaysFilter = () => {
        const today = new Date();
        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);
        const dayBeforeYesterday = new Date(today);
        dayBeforeYesterday.setDate(dayBeforeYesterday.getDate() - 2);

        return {
            start: dayBeforeYesterday.toISOString(),
            end: new Date(today.getTime() + 24 * 60 * 60 * 1000).toISOString() // End of today
        };
    };

    const fetchLastThreeDaysOrders = async () => {
        try {
            const { start, end } = getLastThreeDaysFilter();
            const res = await axiosInstance.get(
                Config.END_POINT_LIST["ADMIN_GET_ALL_ORDER"],
                {
                    params: {
                        startDate: start,
                        endDate: end,
                        limit: 1000
                    }
                }
            );

            if (res.data?.success) {
                setLastThreeDaysOrders(res.data.orders || []);
            }
        } catch (err) {
            console.error("Error fetching last three days orders:", err);
        }
    };

    const getMonthlyFilter = () => {
        const now = new Date();
        const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
        const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0);
        return {
            start: firstDay.toISOString(),
            end: lastDay.toISOString()
        };
    };

    const fetchMonthlyOrders = async () => {
        try {
            const { start, end } = getMonthlyFilter();
            const res = await axiosInstance.get(
                Config.END_POINT_LIST["ADMIN_GET_ALL_ORDER"],
                {
                    params: {
                        startDate: start,
                        endDate: end,
                        limit: 1000
                    }
                }
            );

            if (res.data?.success) {
                setMonthlyOrders(res.data.orders || []);
            }
        } catch (err) {
            console.error("Error fetching monthly orders:", err);
        }
    };

    const getTodayFilter = () => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        return today.toISOString();
    };


    const fetchTodayOrders = async (reset = false) => {
        // // // debugger
        try {
            setLoading(true);
            const currentPage = reset ? 1 : page;

            const [res, res1] = await Promise.all([
                axiosInstance.get(
                    Config.END_POINT_LIST["ADMIN_GET_ALL_ORDER"],
                    {
                        params: {
                            page: currentPage,
                            limit: 10,
                            status: filterStatus === 'all' ? undefined : filterStatus.toUpperCase(),
                            // date: getTodayFilter()
                        }
                    }),
                axiosInstance.get(
                    `${Config.END_POINT_LIST["GET_TABLES_BY_RESTAURANT"]}/${user?.restaurant?._id}`,
                    { withCredentials: true }
                )
            ])



            if (res.data?.success) {
                const newOrders = Array.isArray(res.data.orders) ? res.data.orders : [];
                setTotalIncome(res.data.totalIncome || 0);

                if (reset) {
                    setOrders(newOrders);
                    setPage(2);
                } else {
                    setOrders(prev => [...prev, ...newOrders]);
                    setPage(prev => prev + 1);
                }

                setTotalCount(res.data.totalOrders || 0);
                setHasMore(newOrders.length === 10 && orders.length + newOrders.length < res.data.totalOrders);
            }
            if (res1.data?.success) {
                setAllTables(res1.data.data || []);
            }
        } catch (err) {
            console.error("Error fetching today's orders:", err);
            if (reset) setOrders([]);
        } finally {
            setLoading(false);
        }
    };



    const booktables = allTables.filter(table => table.status === "occupied").length;

    const monthlyStats = {
        pending: monthlyOrders.filter(order => order.orderStatus === 'PENDING').length,
        completed: monthlyOrders.filter(order => order.orderStatus === 'COMPLETED').length,
        cancelled: monthlyOrders.filter(order => order.orderStatus === 'CANCELLED').length,
        total: monthlyOrders.reduce((sum, order) => sum + (order.grandTotal || 0), 0),
        totalOrders: monthlyOrders.length,
        averageOrderValue: monthlyOrders.length > 0 ? monthlyOrders.reduce((sum, order) => sum + (order.grandTotal || 0), 0) / monthlyOrders.length : 0
    };

    const getLastThreeDaysStats = () => {
        const today = new Date();
        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);
        const dayBeforeYesterday = new Date(today);
        dayBeforeYesterday.setDate(dayBeforeYesterday.getDate() - 2);

        const todayOrders = lastThreeDaysOrders.filter(order => {
            const orderDate = new Date(order.createdAt);
            return orderDate.toDateString() === today.toDateString();
        });

        const yesterdayOrders = lastThreeDaysOrders.filter(order => {
            const orderDate = new Date(order.createdAt);
            return orderDate.toDateString() === yesterday.toDateString();
        });

        const dayBeforeYesterdayOrders = lastThreeDaysOrders.filter(order => {
            const orderDate = new Date(order.createdAt);
            return orderDate.toDateString() === dayBeforeYesterday.toDateString();
        });

        return {
            today: {
                orders: todayOrders.length,
                revenue: todayOrders.reduce((sum, order) => sum + (order.grandTotal || 0), 0)
            },
            yesterday: {
                orders: yesterdayOrders.length,
                revenue: yesterdayOrders.reduce((sum, order) => sum + (order.grandTotal || 0), 0)
            },
            dayBeforeYesterday: {
                orders: dayBeforeYesterdayOrders.length,
                revenue: dayBeforeYesterdayOrders.reduce((sum, order) => sum + (order.grandTotal || 0), 0)
            }
        };
    };

    const lastThreeDaysStats = getLastThreeDaysStats();



    return (
        <>
            <div className="nxl-content">
                {/* [ page-header ] start */}
                <div className="page-header">
                    <div className="page-header-left d-flex align-items-center">
                        <div className="page-header-title">
                            <h5 className="m-b-10">Dashboard</h5>
                        </div>
                        <ul className="breadcrumb">
                            <li className="breadcrumb-item">
                                <a href="index.html">Home</a>
                            </li>
                            <li className="breadcrumb-item">Dashboard</li>
                        </ul>
                    </div>
                  
                </div>

                <div className="main-content">
                    <div className="row">
                        {/* [Invoices Awaiting Payment] start */}
                        <div className="col-xxl-3 col-md-6">
                            <div className="card stretch stretch-full border-0 shadow-sm hover-lift">
                                <div className="card-body">
                                    <div className="d-flex align-items-start justify-content-between mb-4">
                                        <div className="d-flex gap-4 align-items-center">
                                            <div className="avatar-text avatar-lg bg-primary bg-opacity-10 text-light rounded-circle">
                                                <i class="fa-solid fa-bowl-food"></i>
                                            </div>
                                            <div>
                                                <div className="fs-4 fw-bold text-dark">
                                                    <span className="counter">{items.length}</span>
                                                </div>
                                                <h3 className="fs-13 fw-semibold text-truncate-1-line text-muted">
                                                    Total Food Items
                                                </h3>
                                            </div>
                                        </div>
                                        <div className="badge bg-success bg-opacity-10 text-success">
                                            <i className="feather-trending-up fs-11"></i>
                                        </div>
                                    </div>
                                    <div className="d-flex align-items-center justify-content-between">
                                        <small className="text-muted fs-11">Menu Items</small>
                                        <div className="progress ht-2" style={{ width: "80px" }}>
                                            <div className="progress-bar bg-primary" role="progressbar" style={{ width: "75%" }}></div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="col-xxl-3 col-md-6">
                            <div className="card stretch stretch-full border-0 shadow-sm hover-lift">
                                <div className="card-body">
                                    <div className="d-flex align-items-start justify-content-between mb-4">
                                        <div className="d-flex gap-4 align-items-center">
                                            <div className="avatar-text avatar-lg bg-success bg-opacity-10 text-light rounded-circle" >
                                                <i className="feather-shopping-cart "></i>
                                            </div>
                                            <div>
                                                <div className="fs-4 fw-bold text-dark">
                                                    <span className="counter">{totalCount}</span>
                                                </div>
                                                <h3 className="fs-13 fw-semibold text-truncate-1-line text-muted">
                                                    Total Orders
                                                </h3>
                                            </div>
                                        </div>
                                        <div className="badge bg-info bg-opacity-10 text-info">
                                            <i className="feather-trending-up fs-11"></i>
                                        </div>
                                    </div>
                                    <div className="d-flex align-items-center justify-content-between">
                                        <small className="text-muted fs-11">All Orders</small>
                                        <div className="progress ht-2" style={{ width: "80px" }}>
                                            <div className="progress-bar bg-success" role="progressbar" style={{ width: "85%" }}></div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="col-xxl-3 col-md-6">
                            <div className="card stretch stretch-full border-0 shadow-sm hover-lift">
                                <div className="card-body">
                                    <div className="d-flex align-items-start justify-content-between mb-4">
                                        <div className="d-flex gap-4 align-items-center">
                                            <div className="avatar-text avatar-lg bg-warning bg-opacity-10 text-light rounded-circle">
                                                <i class="fa-solid fa-indian-rupee-sign"></i>
                                            </div>
                                            <div>
                                                <div className="fs-4 fw-bold text-dark">
                                                    <span className="counter">{totalIncome.toFixed(0)}</span>
                                                </div>
                                                <h3 className="fs-13 fw-semibold text-truncate-1-line text-muted">
                                                    Total Income
                                                </h3>
                                            </div>
                                        </div>
                                        <div className="badge bg-warning bg-opacity-10 text-warning">
                                            <i className="feather-trending-up fs-11"></i>
                                        </div>
                                    </div>
                                    <div className="d-flex align-items-center justify-content-between">
                                        <small className="text-muted fs-11">Revenue</small>
                                        <div className="progress ht-2" style={{ width: "80px" }}>
                                            <div className="progress-bar bg-warning" role="progressbar" style={{ width: "90%" }}></div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="col-xxl-3 col-md-6">
                            <div className="card stretch stretch-full border-0 shadow-sm hover-lift">
                                <div className="card-body">
                                    <div className="d-flex align-items-start justify-content-between mb-4">
                                        <div className="d-flex gap-4 align-items-center">
                                            <div className="avatar-text avatar-lg bg-danger bg-opacity-10 text-light rounded-circle">
                                                <i className="feather-activity"></i>
                                            </div>
                                            <div>
                                                <div className="fs-4 fw-bold text-dark">
                                                    <span className="counter">{allTables.length}</span>
                                                    <small className="text-muted fs-6">/</small>
                                                    <span className="counter text-danger">{booktables}</span>
                                                </div>
                                                <h3 className="fs-13 fw-semibold text-truncate-1-line text-muted">
                                                    Total/Booked Tables
                                                </h3>
                                            </div>
                                        </div>
                                        <div className="badge bg-danger bg-opacity-10 text-danger">
                                            <i className="feather-activity fs-11"></i>
                                        </div>
                                    </div>
                                    <div className="d-flex align-items-center justify-content-between">
                                        <small className="text-muted fs-11">Occupancy</small>
                                        <div className="progress ht-2" style={{ width: "80px" }}>
                                            <div className="progress-bar bg-danger" role="progressbar" style={{ width: `${(booktables / allTables.length) * 100 || 0}%` }}></div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>


                        <div className="col-xxl-8">
                            <div className="card stretch stretch-full">
                                <div className="card-header">
                                    <h5 className="card-title">monthly Sale</h5>
                                    <div className="card-header-action">
                                        <div className="card-header-btn">
                                            <div data-bs-toggle="tooltip" title="Delete">
                                                <a
                                                    href="javascript:void(0);"
                                                    className="avatar-text avatar-xs bg-danger"
                                                    data-bs-toggle="remove"
                                                >
                                                    {" "}
                                                </a>
                                            </div>
                                            <div data-bs-toggle="tooltip" title="Refresh">
                                                <a
                                                    href="javascript:void(0);"
                                                    className="avatar-text avatar-xs bg-warning"
                                                    data-bs-toggle="refresh"
                                                >
                                                    {" "}
                                                </a>
                                            </div>
                                            <div data-bs-toggle="tooltip" title="Maximize/Minimize">
                                                <a
                                                    href="javascript:void(0);"
                                                    className="avatar-text avatar-xs bg-success"
                                                    data-bs-toggle="expand"
                                                >
                                                    {" "}
                                                </a>
                                            </div>
                                        </div>
                                        <div className="dropdown">
                                            <a
                                                href="javascript:void(0);"
                                                className="avatar-text avatar-sm"
                                                data-bs-toggle="dropdown"
                                                data-bs-offset="25, 25"
                                            >
                                                <div data-bs-toggle="tooltip" title="Options">
                                                    <i className="feather-more-vertical" />
                                                </div>
                                            </a>
                                            <div className="dropdown-menu dropdown-menu-end">
                                                <a href="javascript:void(0);" className="dropdown-item">
                                                    <i className="feather-at-sign" />
                                                    New
                                                </a>
                                                <a href="javascript:void(0);" className="dropdown-item">
                                                    <i className="feather-calendar" />
                                                    Event
                                                </a>
                                                <a href="javascript:void(0);" className="dropdown-item">
                                                    <i className="feather-bell" />
                                                    Snoozed
                                                </a>
                                                <a href="javascript:void(0);" className="dropdown-item">
                                                    <i className="feather-trash-2" />
                                                    Deleted
                                                </a>
                                                <div className="dropdown-divider" />
                                                <a href="javascript:void(0);" className="dropdown-item">
                                                    <i className="feather-settings" />
                                                    Settings
                                                </a>
                                                <a href="javascript:void(0);" className="dropdown-item">
                                                    <i className="feather-life-buoy" />
                                                    Tips &amp; Tricks
                                                </a>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div className="card-body custom-card-action p-0">
                                    <div id="payment-records-chart" style={{ height: "250px", padding: "10px" }} />
                                </div>
                                <div className="card-footer">
                                    <div className="row g-4">
                                        <div className="col-lg-3">
                                            <div className="p-3 border border-dashed rounded">
                                                <div className="fs-12 text-muted mb-1">Monthly Orders</div>
                                                <h6 className="fw-bold text-dark">{monthlyStats.totalOrders}</h6>
                                                <div className="progress mt-2 ht-3">
                                                    <div
                                                        className="progress-bar bg-primary"
                                                        role="progressbar"
                                                        style={{ width: `${monthlyStats.totalOrders > 0 ? "100" : "0"}%` }}
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                        <div className="col-lg-3">
                                            <div className="p-3 border border-dashed rounded">
                                                <div className="fs-12 text-muted mb-1">Completed Orders</div>
                                                <h6 className="fw-bold text-dark">{monthlyStats.completed}</h6>
                                                <div className="progress mt-2 ht-3">
                                                    <div
                                                        className="progress-bar bg-success"
                                                        role="progressbar"
                                                        style={{ width: `${monthlyStats.totalOrders > 0 ? (monthlyStats.completed / monthlyStats.totalOrders) * 100 : 0}%` }}
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                        <div className="col-lg-3">
                                            <div className="p-3 border border-dashed rounded">
                                                <div className="fs-12 text-muted mb-1">Average Order Value</div>
                                                <h6 className="fw-bold text-dark">₹{monthlyStats.averageOrderValue.toFixed(0)}</h6>
                                                <div className="progress mt-2 ht-3">
                                                    <div
                                                        className="progress-bar bg-warning"
                                                        role="progressbar"
                                                        style={{ width: `${monthlyStats.averageOrderValue > 0 ? "75" : "0"}%` }}
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                        <div className="col-lg-3">
                                            <div className="p-3 border border-dashed rounded">
                                                <div className="fs-12 text-muted mb-1">Monthly Revenue</div>
                                                <h6 className="fw-bold text-dark">₹{monthlyStats.total.toLocaleString('en-IN')}</h6>
                                                <div className="progress mt-2 ht-3">
                                                    <div
                                                        className="progress-bar bg-dark"
                                                        role="progressbar"
                                                        style={{ width: `${monthlyStats.total > 0 ? "75" : "0"}%` }}
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="col-xxl-4">
                            <div className="card stretch stretch-full overflow-hidden">
                                <div className="bg-primary ">
                                    <div className="p-4">
                                        <span className="badge bg-light text-primary text-dark float-end">
                                            {monthlyStats.totalOrders > 0 ? ((monthlyStats.completed / monthlyStats.totalOrders) * 100).toFixed(0) : 0}%
                                        </span>
                                        <div className="text-start text-light">
                                            <h4 className="text-reset">₹{monthlyStats.total.toLocaleString('en-IN')}</h4>
                                            <p className="text-reset m-0">Monthly Sales</p>
                                        </div>
                                    </div>
                                    <div id="total-sales-color-graph" />
                                </div>
                                <div className="card-body">
                                    <div className="d-flex align-items-center justify-content-between">
                                        <div className="hstack gap-3">
                                            <div className="avatar-text avatar-lg bg-success bg-opacity-10 text-light rounded-circle">
                                                <i className="feather-shopping-cart"></i>
                                            </div>
                                            <div>
                                                <a href="javascript:void(0);" className="d-block ">
                                                    Restaurant Orders
                                                </a>
                                                <span className="fs-12 ">Monthly Performance</span>
                                            </div>
                                        </div>
                                        <div>
                                            <div className="fw-bold ">{monthlyStats.totalOrders}</div>
                                            <div className="fs-12 text-end ">Total Orders</div>
                                        </div>
                                    </div>
                                    <hr className="border-white border-opacity-25 my-3" />
                                    <div className="d-flex align-items-center justify-content-between">
                                        <div className="hstack gap-3">
                                            <div className="avatar-text avatar-lg bg-danger bg-opacity-10 text-light rounded-circle">
                                                <i className="feather-trending-up"></i>
                                            </div>
                                            <div>
                                                <a href="javascript:void(0);" className="d-block ">
                                                    Average Order Value
                                                </a>
                                                <span className="fs-12 ">Per Order Analysis</span>
                                            </div>
                                        </div>
                                        <div>
                                            <div className="fw-bold ">₹{monthlyStats.averageOrderValue.toFixed(0)}</div>
                                            <div className="fs-12 text-end ">AOV</div>
                                        </div>
                                    </div>
                                    <hr className="border-white border-opacity-25 my-3" />
                                    <div className="d-flex align-items-center justify-content-between">
                                        <div className="hstack gap-3">
                                            <div className="avatar-text avatar-lg bg-warning bg-opacity-10 text-light rounded-circle">
                                                <i className="feather-check-circle"></i>
                                            </div>
                                            <div>
                                                <a href="javascript:void(0);" className="d-block ">
                                                    Completion Rate
                                                </a>
                                                <span className="fs-12 ">Order Success</span>
                                            </div>
                                        </div>
                                        <div>
                                            <div className="fw-bold ">{monthlyStats.totalOrders > 0 ? ((monthlyStats.completed / monthlyStats.totalOrders) * 100).toFixed(0) : 0}%</div>
                                            <div className="fs-12 text-end ">Success Rate</div>
                                        </div>
                                    </div>
                                </div>
                                <a
                                    href="javascript:void(0);"
                                    className="card-footer fs-11 fw-bold text-uppercase text-center py-4"
                                >
                                    View Full Analytics
                                </a>
                            </div>
                        </div>
                        {/* [Total Sales] end */}

                        <div className="col-lg-4">
                            <div className="card mb-4 stretch stretch-full">
                                <div className="card-header d-flex align-items-center justify-content-between">
                                    <div className="d-flex gap-3 align-items-center">
                                        <div className="avatar-text bg-success bg-opacity-10 text-light rounded-circle">
                                            <i className="feather feather-shopping-cart" />
                                        </div>
                                        <div>
                                            <div className="fw-semibold text-dark">Today's Orders</div>
                                            <div className="fs-12 text-muted">{lastThreeDaysStats.today.orders} orders</div>
                                        </div>
                                    </div>
                                    <div className="fs-4 fw-bold text-dark">₹{lastThreeDaysStats.today.revenue.toLocaleString('en-IN')}</div>
                                </div>
                                <div className="card-body d-flex align-items-center justify-content-between gap-4">
                                    <div id="today-orders-chart" style={{ height: "80px", width: "120px" }} />
                                    <div className="fs-12 text-muted text-nowrap">
                                        <span className="fw-semibold text-primary">Today</span>
                                        <br />
                                        <span>{new Date().toLocaleDateString('en-IN', { weekday: 'short' })}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="col-lg-4">
                            <div className="card mb-4 stretch stretch-full">
                                <div className="card-header d-flex align-items-center justify-content-between">
                                    <div className="d-flex gap-3 align-items-center">
                                        <div className="avatar-text bg-warning bg-opacity-10 text-light rounded-circle">
                                            <i className="feather feather-calendar" />
                                        </div>
                                        <div>
                                            <div className="fw-semibold text-dark">Yesterday's Orders</div>
                                            <div className="fs-12 text-muted">{lastThreeDaysStats.yesterday.orders} orders</div>
                                        </div>
                                    </div>
                                    <div className="fs-4 fw-bold text-dark">₹{lastThreeDaysStats.yesterday.revenue.toLocaleString('en-IN')}</div>
                                </div>
                                <div className="card-body d-flex align-items-center justify-content-between gap-4">
                                    <div id="yesterday-orders-chart" style={{ height: "80px", width: "120px" }} />
                                    <div className="fs-12 text-muted text-nowrap">
                                        <span className="fw-semibold text-warning">Yesterday</span>
                                        <br />
                                        <span>{new Date(Date.now() - 86400000).toLocaleDateString('en-IN', { weekday: 'short' })}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="col-lg-4">
                            <div className="card mb-4 stretch stretch-full">
                                <div className="card-header d-flex align-items-center justify-content-between">
                                    <div className="d-flex gap-3 align-items-center">
                                        <div className="avatar-text bg-info bg-opacity-10 text-light rounded-circle">
                                            <i className="feather feather-clock" />
                                        </div>
                                        <div>
                                            <div className="fw-semibold text-dark">Day Before Yesterday</div>
                                            <div className="fs-12 text-muted">{lastThreeDaysStats.dayBeforeYesterday.orders} orders</div>
                                        </div>
                                    </div>
                                    <div className="fs-4 fw-bold text-dark">₹{lastThreeDaysStats.dayBeforeYesterday.revenue.toLocaleString('en-IN')}</div>
                                </div>
                                <div className="card-body d-flex align-items-center justify-content-between gap-4">
                                    <div id="day-before-orders-chart" style={{ height: "80px", width: "120px" }} />
                                    <div className="fs-12 text-muted text-nowrap">
                                        <span className="fw-semibold text-info">2 Days Ago</span>
                                        <br />
                                        <span>{new Date(Date.now() - 172800000).toLocaleDateString('en-IN', { weekday: 'short' })}</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* [Mini] end !*/}
                        {/* [Leads Overview] start */}
                        <div className="col-xxl-4">
                            <div className="card stretch stretch-full">
                                <div className="card-header">
                                    <h5 className="card-title">Top Selling Items</h5>
                                    <div className="card-header-action">
                                        <div className="card-header-btn">
                                            <div data-bs-toggle="tooltip" title="Delete">
                                                <a
                                                    href="javascript:void(0);"
                                                    className="avatar-text avatar-xs bg-danger"
                                                    data-bs-toggle="remove"
                                                >
                                                    {" "}
                                                </a>
                                            </div>
                                            <div data-bs-toggle="tooltip" title="Refresh">
                                                <a
                                                    href="javascript:void(0);"
                                                    className="avatar-text avatar-xs bg-warning"
                                                    data-bs-toggle="refresh"
                                                >
                                                    {" "}
                                                </a>
                                            </div>
                                            <div data-bs-toggle="tooltip" title="Maximize/Minimize">
                                                <a
                                                    href="javascript:void(0);"
                                                    className="avatar-text avatar-xs bg-success"
                                                    data-bs-toggle="expand"
                                                >
                                                    {" "}
                                                </a>
                                            </div>
                                        </div>
                                        <div className="dropdown">
                                            <a
                                                href="javascript:void(0);"
                                                className="avatar-text avatar-sm"
                                                data-bs-toggle="dropdown"
                                                data-bs-offset="25, 25"
                                            >
                                                <div data-bs-toggle="tooltip" title="Options">
                                                    <i className="feather-more-vertical" />
                                                </div>
                                            </a>
                                            <div className="dropdown-menu dropdown-menu-end">

                                                <div className="dropdown-divider" />
                                                <a href="javascript:void(0);" className="dropdown-item">
                                                    <i className="feather-settings" />
                                                    Settings
                                                </a>

                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div className="card-body custom-card-action">
                                    <div id="top-items-donut" style={{ height: "200px", width: "100%", position: "relative", cursor: "pointer" }} />
                                    <div className="row g-2 mt-3">
                                        {topSellingItems.slice(0, 9).map((item, index) => {
                                            const colors = [
                                                "#3454d1", "#0d519e", "#1976d2", "#1e88e5", "#2196f3",
                                                "#42a5f5", "#64b5f6", "#90caf9", "#aad6fa"
                                            ];
                                            return (
                                                <div className="col-4" key={index}>
                                                    <a
                                                        href="javascript:void(0);"
                                                        className="p-2 hstack gap-2 rounded border border-dashed border-gray-5"
                                                        style={{ cursor: "pointer", transition: "all 0.3s ease" }}
                                                        onMouseEnter={(e) => {
                                                            e.currentTarget.style.backgroundColor = "#f8f9fa";
                                                            e.currentTarget.style.transform = "scale(1.05)";
                                                            e.currentTarget.style.boxShadow = "0 4px 8px rgba(0,0,0,0.1)";
                                                        }}
                                                        onMouseLeave={(e) => {
                                                            e.currentTarget.style.backgroundColor = "";
                                                            e.currentTarget.style.transform = "scale(1)";
                                                            e.currentTarget.style.boxShadow = "";
                                                        }}
                                                        onClick={() => {
                                                            showItemDetailsModal(item, ((item.revenue / topSellingItems.reduce((sum, i) => sum + i.revenue, 0)) * 100).toFixed(1));
                                                        }}
                                                    >
                                                        <span
                                                            className="wd-7 ht-7 rounded-circle d-inline-block"
                                                            style={{ backgroundColor: colors[index] }}
                                                        />
                                                        <span>
                                                            {item.name.length > 12 ? item.name.substring(0, 12) + '...' : item.name}
                                                            <span className="fs-10 text-muted ms-1">({item.quantity})</span>
                                                        </span>
                                                    </a>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="col-xxl-8">
                            <div className="card stretch stretch-full">
                                <div className="card-header">
                                    <h5 className="card-title">Top Selling Products</h5>
                                    <div className="card-header-action">
                                        <div className="card-header-btn">
                                            <div data-bs-toggle="tooltip" title="Delete">
                                                <a
                                                    href="javascript:void(0);"
                                                    className="avatar-text avatar-xs bg-danger"
                                                    data-bs-toggle="remove"
                                                >
                                                    {" "}
                                                </a>
                                            </div>
                                            <div data-bs-toggle="tooltip" title="Refresh">
                                                <a
                                                    href="javascript:void(0);"
                                                    className="avatar-text avatar-xs bg-warning"
                                                    data-bs-toggle="refresh"
                                                >
                                                    {" "}
                                                </a>
                                            </div>
                                            <div data-bs-toggle="tooltip" title="Maximize/Minimize">
                                                <a
                                                    href="javascript:void(0);"
                                                    className="avatar-text avatar-xs bg-success"
                                                    data-bs-toggle="expand"
                                                >
                                                    {" "}
                                                </a>
                                            </div>
                                        </div>
                                        <div className="dropdown">
                                            <a
                                                href="javascript:void(0);"
                                                className="avatar-text avatar-sm"
                                                data-bs-toggle="dropdown"
                                                data-bs-offset="25, 25"
                                            >
                                                <div data-bs-toggle="tooltip" title="Options">
                                                    <i className="feather-more-vertical" />
                                                </div>
                                            </a>
                                            <div className="dropdown-menu dropdown-menu-end">
                                                <a href="javascript:void(0);" className="dropdown-item">
                                                    <i className="feather-at-sign" />
                                                    New
                                                </a>


                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div className="card-body custom-card-action p-0">
                                    <div className="table-responsive">
                                        <table className="table table-hover mb-0">
                                            <thead>
                                                <tr className="border-b">
                                                    <th>Image</th>
                                                    <th scope="row">Product Name</th>
                                                    <th>Quantity Sold</th>
                                                    <th>Revenue</th>
                                                    {/* <th>Price</th> */}
                                                    <th className="text-end">Actions</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {topSellingItems.slice(0, 10).map((item, index) => (
                                                    <tr key={index}>
                                                        <td>

                                                            <div className="">
                                                                <img src={`/assets/images/menu/${item?.image}` || 'https://via.placeholder.com/40'} alt={item.name} className="rounded-circle" style={{ width: '50px', height: '50px', objectFit: 'cover' }} />
                                                            </div>
                                                        </td>
                                                        <td>
                                                            <div className="d-flex align-items-center gap-3">
                                                                {/* <div className="avatar-text avatar-sm bg-primary bg-opacity-10 text-primary rounded-circle">
                                                                    <i className="feather feather-shopping-bag" />
                                                                </div> */}
                                                                <a href="javascript:void(0);">
                                                                    <span className="d-block">{item.name}</span>
                                                                    <span className="fs-12 d-block fw-normal text-muted">
                                                                        Top #{index + 1} Seller
                                                                    </span>
                                                                </a>
                                                            </div>
                                                        </td>
                                                        <td>
                                                            <span className="badge bg-gray-200 text-dark">
                                                                {item.quantity} units
                                                            </span>
                                                        </td>
                                                        <td>
                                                            <span className="fw-bold badge bg-soft-success text-success">
                                                                ₹{item.revenue.toLocaleString('en-IN')}
                                                            </span>
                                                        </td>
                                                        {/* <td>
                                                            <span className="badge bg-soft-success text-success">
                                                                ₹{item.price.toLocaleString('en-IN')}
                                                            </span>
                                                        </td> */}
                                                        <td className="text-end">
                                                            <a href="javascript:void(0);">
                                                                <i className="feather-more-vertical" />
                                                            </a>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>

                            </div>
                        </div>


                        {/* Table Booking and Today sales end */}
                        <div className="col-xxl-8">
                            <div className="card stretch stretch-full">
                                <div className="card-header">
                                    <h5 className="card-title">Table Section/{tables.length}</h5>
                                    <div className="card-header-action">
                                        <div className="card-header-btn">
                                            <div data-bs-toggle="tooltip" title="Delete">
                                                <a
                                                    href="javascript:void(0);"
                                                    className="avatar-text avatar-xs bg-danger"
                                                    data-bs-toggle="remove"
                                                >
                                                    {" "}
                                                </a>
                                            </div>
                                            <div data-bs-toggle="tooltip" title="Refresh">
                                                <a
                                                    href="javascript:void(0);"
                                                    className="avatar-text avatar-xs bg-warning"
                                                    data-bs-toggle="refresh"
                                                >
                                                    {" "}
                                                </a>
                                            </div>
                                            <div data-bs-toggle="tooltip" title="Maximize/Minimize">
                                                <a
                                                    href="javascript:void(0);"
                                                    className="avatar-text avatar-xs bg-success"
                                                    data-bs-toggle="expand"
                                                >
                                                    {" "}
                                                </a>
                                            </div>
                                        </div>
                                        <div className="dropdown">
                                            <a
                                                href="javascript:void(0);"
                                                className="avatar-text avatar-sm"
                                                data-bs-toggle="dropdown"
                                                data-bs-offset="25, 25"
                                            >
                                                <div data-bs-toggle="tooltip" title="Options">
                                                    <i className="feather-more-vertical" />
                                                </div>
                                            </a>
                                            <div className="dropdown-menu dropdown-menu-end">
                                                <a href="javascript:void(0);" className="dropdown-item">
                                                    <i className="feather-at-sign" />
                                                    New
                                                </a>


                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div className="card-body custom-card-action p-0" style={{ height: "700px", overflowY: "auto" }}>
                                    <div className="p-3">
                                        <div className="row g-3">
                                            {tables.map((table, index) => (
                                                <div className="col-md-3 col-sm-6 col-6" key={table._id || index}>
                                                    <div className="card border-0 shadow-sm h-100">
                                                        <div className="card-body p-3 text-center">
                                                            <div className="d-flex flex-column align-items-center">
                                                                <div className={`avatar-text avatar-lg bg-${getTableStatusColor(table.status)} bg-opacity-10 text-white rounded-circle mb-2`}>
                                                                    <i class="fa-solid fa-network-wired"></i>
                                                                </div>
                                                                <h6 className="mb-1 fw-bold">{table.tableNumber || table.name || `Table ${index + 1}`}</h6>
                                                                <span className={`badge bg-${getTableStatusColor(table.status)} text-white fs-11`}>
                                                                    {getTableStatusText(table.status)}
                                                                </span>
                                                                {table.capacity && (
                                                                    <small className="text-muted d-block mt-1">
                                                                        <i className="feather-users me-1"></i>
                                                                        {table.capacity} seats
                                                                    </small>
                                                                )}
                                                                {table.currentOrder && (
                                                                    <small className="text-primary d-block mt-1">
                                                                        <i className="feather-shopping-cart me-1"></i>
                                                                        Order #{table.currentOrder}
                                                                    </small>
                                                                )}
                                                            </div>
                                                        </div>
                                                        <div className="card-footer bg-light p-2 border-0">
                                                            <div className="d-flex justify-content-between align-items-center">
                                                                <small className="text-muted">
                                                                    {table.section || 'Main Area'}
                                                                </small>
                                                                <div className="dropdown">
                                                                    <a
                                                                        href="javascript:void(0);"
                                                                        className="text-muted"
                                                                        data-bs-toggle="dropdown"
                                                                        data-bs-offset="0, 5"
                                                                    >
                                                                        <i className="feather-more-vertical fs-14"></i>
                                                                    </a>
                                                                    <div className="dropdown-menu dropdown-menu-end">
                                                                        <Link to="/tables" className="dropdown-item">
                                                                            <i className="feather-eye me-2"></i>
                                                                            View Details
                                                                        </Link>
                                                                        <Link to="/tables" className="dropdown-item">
                                                                            <i className="feather-edit me-2"></i>
                                                                            Edit Table
                                                                        </Link>
                                                                        <div className="dropdown-divider"></div>
                                                                        <Link to="/tables" className="dropdown-item">
                                                                            <i className="feather-refresh-cw me-2"></i>
                                                                            Change Status
                                                                        </Link>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                        {tables.length === 0 && (
                                            <div className="text-center py-5">
                                                <div className="avatar-text avatar-xl bg-gray-100 text-gray-400 rounded-circle mx-auto mb-3">
                                                    <i className="feather-laptop"></i>
                                                </div>
                                                <h5 className="text-gray-400">No Tables Found</h5>
                                                <p className="text-muted">No tables have been added to your restaurant yet.</p>
                                                <button className="btn btn-primary">
                                                    <i className="feather-plus me-2"></i>
                                                    Add First Table
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </div>

                            </div>
                        </div>

                        <div className="col-xxl-4">
                            <div className="card stretch stretch-full">
                                <div className="card-header">
                                    <h5 className="card-title">Today Sales or Orders</h5>
                                    <div className="card-header-action">
                                        <div className="card-header-btn">
                                            <div data-bs-toggle="tooltip" title="Delete">
                                                <a
                                                    href="javascript:void(0);"
                                                    className="avatar-text avatar-xs bg-danger"
                                                    data-bs-toggle="remove"
                                                >
                                                    {" "}
                                                </a>
                                            </div>
                                            <div data-bs-toggle="tooltip" title="Refresh">
                                                <a
                                                    href="javascript:void(0);"
                                                    className="avatar-text avatar-xs bg-warning"
                                                    data-bs-toggle="refresh"
                                                >
                                                    {" "}
                                                </a>
                                            </div>
                                            <div data-bs-toggle="tooltip" title="Maximize/Minimize">
                                                <a
                                                    href="javascript:void(0);"
                                                    className="avatar-text avatar-xs bg-success"
                                                    data-bs-toggle="expand"
                                                >
                                                    {" "}
                                                </a>
                                            </div>
                                        </div>
                                        <div className="dropdown">
                                            <a
                                                href="javascript:void(0);"
                                                className="avatar-text avatar-sm"
                                                data-bs-toggle="dropdown"
                                                data-bs-offset="25, 25"
                                            >
                                                <div data-bs-toggle="tooltip" title="Options">
                                                    <i className="feather-more-vertical" />
                                                </div>
                                            </a>
                                            <div className="dropdown-menu dropdown-menu-end">

                                                <div className="dropdown-divider" />
                                                <a href="javascript:void(0);" className="dropdown-item">
                                                    <i className="feather-settings" />
                                                    Settings
                                                </a>

                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div className="card-body custom-card-action" style={{ height: "700px", overflowY: "auto" }}>
                                    <div className="table-responsive">
                                        <table className="table table-hover mb-0">
                                            <thead>
                                                <tr className="border-b">
                                                    <th scope="row">Order #</th>
                                                    {/* <th>Customer</th> */}
                                                    <th>Table</th>
                                                    <th>Amount</th>
                                                    <th>Status</th>
                                                    <th className="text-end">Time</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {orders.filter(order => {
                                                    const today = new Date();
                                                    const orderDate = new Date(order.createdAt);
                                                    return orderDate.toDateString() === today.toDateString();
                                                }).slice(0, 8).map((order, index) => (
                                                    <tr key={order._id || index}>
                                                        <td>
                                                            <div className="d-flex align-items-center gap-2">
                                                                <div className="avatar-text avatar-sm bg-primary bg-opacity-10 text-primary rounded-circle">
                                                                    <i className="feather-shopping-bag fs-11"></i>
                                                                </div>
                                                                <span className="fw-bold">#{order.tokenBillNumber || order.orderNumber || index + 1}</span>
                                                            </div>
                                                        </td>
                                                        {/* <td>
                                                            <div className="d-flex align-items-center gap-2">
                                                                <div className="avatar-text avatar-sm bg-success bg-opacity-10 text-success rounded-circle">
                                                                    <i className="feather-user fs-11"></i>
                                                                </div>
                                                                <span>{order.customerName || order.customer?.name || 'Walk-in'}</span>
                                                            </div>
                                                        </td> */}
                                                        <td>
                                                            <span className="badge bg-light text-dark">
                                                                {order.tableNumber || order.table?.tableNumber || 'Takeaway'}
                                                            </span>
                                                        </td>
                                                        <td>
                                                            <span className="fw-bold text-success">
                                                                ₹{order.grandTotal?.toLocaleString('en-IN') || 0}
                                                            </span>
                                                        </td>
                                                        <td>
                                                            <span className={`badge bg-${order.orderStatus === 'COMPLETED' ? 'success' : order.orderStatus === 'PENDING' ? 'warning' : order.orderStatus === 'CANCELLED' ? 'danger' : 'primary'} text-white`}>
                                                                {order.orderStatus || 'PENDING'}
                                                            </span>
                                                        </td>
                                                        <td className="text-end">
                                                            <small className="text-muted">
                                                                {new Date(order.createdAt).toLocaleTimeString('en-IN', { 
                                                                    hour: '2-digit', 
                                                                    minute: '2-digit' 
                                                                })}
                                                            </small>
                                                        </td>
                                                    </tr>
                                                ))}
                                                {orders.filter(order => {
                                                    const today = new Date();
                                                    const orderDate = new Date(order.createdAt);
                                                    return orderDate.toDateString() === today.toDateString();
                                                }).length === 0 && (
                                                    <tr>
                                                        <td colSpan="6" className="text-center py-4">
                                                            <div className="text-muted">
                                                                <i className="feather-shopping-cart fs-2 d-block mb-2"></i>
                                                                No orders today
                                                            </div>
                                                        </td>
                                                    </tr>
                                                )}
                                            </tbody>
                                        </table>
                                    </div>
                                    {orders.filter(order => {
                                        const today = new Date();
                                        const orderDate = new Date(order.createdAt);
                                        return orderDate.toDateString() === today.toDateString();
                                    }).length > 8 && (
                                        <div className="card-footer bg-light border-0">
                                            <div className="text-center">
                                                <small className="text-muted">
                                                    Showing 8 of {orders.filter(order => {
                                                        const today = new Date();
                                                        const orderDate = new Date(order.createdAt);
                                                        return orderDate.toDateString() === today.toDateString();
                                                    }).length} today's orders
                                                </small>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>



                    
                        {/* <div className="col-xxl-4">
                            <div className="card stretch stretch-full">
                                <div className="card-header">
                                    <h5 className="card-title">Upcoming Schedule</h5>
                                    <div className="card-header-action">
                                        <div className="card-header-btn">
                                            <div data-bs-toggle="tooltip" title="Delete">
                                                <a
                                                    href="javascript:void(0);"
                                                    className="avatar-text avatar-xs bg-danger"
                                                    data-bs-toggle="remove"
                                                >
                                                    {" "}
                                                </a>
                                            </div>
                                            <div data-bs-toggle="tooltip" title="Refresh">
                                                <a
                                                    href="javascript:void(0);"
                                                    className="avatar-text avatar-xs bg-warning"
                                                    data-bs-toggle="refresh"
                                                >
                                                    {" "}
                                                </a>
                                            </div>
                                            <div data-bs-toggle="tooltip" title="Maximize/Minimize">
                                                <a
                                                    href="javascript:void(0);"
                                                    className="avatar-text avatar-xs bg-success"
                                                    data-bs-toggle="expand"
                                                >
                                                    {" "}
                                                </a>
                                            </div>
                                        </div>
                                        <div className="dropdown">
                                            <a
                                                href="javascript:void(0);"
                                                className="avatar-text avatar-sm"
                                                data-bs-toggle="dropdown"
                                                data-bs-offset="25, 25"
                                            >
                                                <div data-bs-toggle="tooltip" title="Options">
                                                    <i className="feather-more-vertical" />
                                                </div>
                                            </a>
                                            <div className="dropdown-menu dropdown-menu-end">
                                                <a href="javascript:void(0);" className="dropdown-item">
                                                    <i className="feather-at-sign" />
                                                    New
                                                </a>
                                                <a href="javascript:void(0);" className="dropdown-item">
                                                    <i className="feather-calendar" />
                                                    Event
                                                </a>
                                                <a href="javascript:void(0);" className="dropdown-item">
                                                    <i className="feather-bell" />
                                                    Snoozed
                                                </a>
                                                <a href="javascript:void(0);" className="dropdown-item">
                                                    <i className="feather-trash-2" />
                                                    Deleted
                                                </a>
                                                <div className="dropdown-divider" />
                                                <a href="javascript:void(0);" className="dropdown-item">
                                                    <i className="feather-settings" />
                                                    Settings
                                                </a>
                                                <a href="javascript:void(0);" className="dropdown-item">
                                                    <i className="feather-life-buoy" />
                                                    Tips &amp; Tricks
                                                </a>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div className="card-body">
                                    <div className="p-3 border border-dashed rounded-3 mb-3">
                                        <div className="d-flex justify-content-between">
                                            <div className="d-flex align-items-center gap-3">
                                                <div className="wd-50 ht-50 bg-soft-primary text-primary lh-1 d-flex align-items-center justify-content-center flex-column rounded-2 schedule-date">
                                                    <span className="fs-18 fw-bold mb-1 d-block">20</span>
                                                    <span className="fs-10 fw-semibold text-uppercase d-block">
                                                        Dec
                                                    </span>
                                                </div>
                                                <div className="text-dark">
                                                    <a
                                                        href="javascript:void(0);"
                                                        className="fw-bold mb-2 text-truncate-1-line"
                                                    >
                                                        React Dashboard Design
                                                    </a>
                                                    <span className="fs-11 fw-normal text-muted text-truncate-1-line">
                                                        11:30am - 12:30pm
                                                    </span>
                                                </div>
                                            </div>
                                            <div className="img-group lh-0 ms-3 justify-content-start d-none d-sm-flex">
                                                <a
                                                    href="javascript:void(0)"
                                                    className="avatar-image avatar-md"
                                                    data-bs-toggle="tooltip"
                                                    data-bs-trigger="hover"
                                                    title="Janette Dalton"
                                                >
                                                    <img
                                                        src="assets/images/avatar/2.png"
                                                        className="img-fluid"
                                                        alt="image"
                                                    />
                                                </a>
                                                <a
                                                    href="javascript:void(0)"
                                                    className="avatar-image avatar-md"
                                                    data-bs-toggle="tooltip"
                                                    data-bs-trigger="hover"
                                                    title="Michael Ksen"
                                                >
                                                    <img
                                                        src="assets/images/avatar/3.png"
                                                        className="img-fluid"
                                                        alt="image"
                                                    />
                                                </a>
                                                <a
                                                    href="javascript:void(0)"
                                                    className="avatar-image avatar-md"
                                                    data-bs-toggle="tooltip"
                                                    data-bs-trigger="hover"
                                                    title="Socrates Itumay"
                                                >
                                                    <img
                                                        src="assets/images/avatar/4.png"
                                                        className="img-fluid"
                                                        alt="image"
                                                    />
                                                </a>
                                                <a
                                                    href="javascript:void(0)"
                                                    className="avatar-image avatar-md"
                                                    data-bs-toggle="tooltip"
                                                    data-bs-trigger="hover"
                                                    title="Marianne Audrey"
                                                >
                                                    <img
                                                        src="assets/images/avatar/6.png"
                                                        className="img-fluid"
                                                        alt="image"
                                                    />
                                                </a>
                                                <a
                                                    href="javascript:void(0)"
                                                    className="avatar-text avatar-md"
                                                    data-bs-toggle="tooltip"
                                                    data-bs-trigger="hover"
                                                    title="Explorer More"
                                                >
                                                    <i className="feather-more-horizontal" />
                                                </a>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="p-3 border border-dashed rounded-3 mb-3">
                                        <div className="d-flex justify-content-between">
                                            <div className="d-flex align-items-center gap-3">
                                                <div className="wd-50 ht-50 bg-soft-warning text-warning lh-1 d-flex align-items-center justify-content-center flex-column rounded-2 schedule-date">
                                                    <span className="fs-18 fw-bold mb-1 d-block">30</span>
                                                    <span className="fs-10 fw-semibold text-uppercase d-block">
                                                        Dec
                                                    </span>
                                                </div>
                                                <div className="text-dark">
                                                    <a
                                                        href="javascript:void(0);"
                                                        className="fw-bold mb-2 text-truncate-1-line"
                                                    >
                                                        Admin Design Concept
                                                    </a>
                                                    <span className="fs-11 fw-normal text-muted text-truncate-1-line">
                                                        10:00am - 12:00pm
                                                    </span>
                                                </div>
                                            </div>
                                            <div className="img-group lh-0 ms-3 justify-content-start d-none d-sm-flex">
                                                <a
                                                    href="javascript:void(0)"
                                                    className="avatar-image avatar-md"
                                                    data-bs-toggle="tooltip"
                                                    data-bs-trigger="hover"
                                                    title="Janette Dalton"
                                                >
                                                    <img
                                                        src="assets/images/avatar/2.png"
                                                        className="img-fluid"
                                                        alt="image"
                                                    />
                                                </a>
                                                <a
                                                    href="javascript:void(0)"
                                                    className="avatar-image avatar-md"
                                                    data-bs-toggle="tooltip"
                                                    data-bs-trigger="hover"
                                                    title="Michael Ksen"
                                                >
                                                    <img
                                                        src="assets/images/avatar/3.png"
                                                        className="img-fluid"
                                                        alt="image"
                                                    />
                                                </a>
                                                <a
                                                    href="javascript:void(0)"
                                                    className="avatar-image avatar-md"
                                                    data-bs-toggle="tooltip"
                                                    data-bs-trigger="hover"
                                                    title="Marianne Audrey"
                                                >
                                                    <img
                                                        src="assets/images/avatar/5.png"
                                                        className="img-fluid"
                                                        alt="image"
                                                    />
                                                </a>
                                                <a
                                                    href="javascript:void(0)"
                                                    className="avatar-image avatar-md"
                                                    data-bs-toggle="tooltip"
                                                    data-bs-trigger="hover"
                                                    title="Marianne Audrey"
                                                >
                                                    <img
                                                        src="assets/images/avatar/6.png"
                                                        className="img-fluid"
                                                        alt="image"
                                                    />
                                                </a>
                                                <a
                                                    href="javascript:void(0)"
                                                    className="avatar-text avatar-md"
                                                    data-bs-toggle="tooltip"
                                                    data-bs-trigger="hover"
                                                    title="Explorer More"
                                                >
                                                    <i className="feather-more-horizontal" />
                                                </a>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="p-3 border border-dashed rounded-3 mb-3">
                                        <div className="d-flex justify-content-between">
                                            <div className="d-flex align-items-center gap-3">
                                                <div className="wd-50 ht-50 bg-soft-success text-success lh-1 d-flex align-items-center justify-content-center flex-column rounded-2 schedule-date">
                                                    <span className="fs-18 fw-bold mb-1 d-block">17</span>
                                                    <span className="fs-10 fw-semibold text-uppercase d-block">
                                                        Dec
                                                    </span>
                                                </div>
                                                <div className="text-dark">
                                                    <a
                                                        href="javascript:void(0);"
                                                        className="fw-bold mb-2 text-truncate-1-line"
                                                    >
                                                        Standup Team Meeting
                                                    </a>
                                                    <span className="fs-11 fw-normal text-muted text-truncate-1-line">
                                                        8:00am - 9:00am
                                                    </span>
                                                </div>
                                            </div>
                                            <div className="img-group lh-0 ms-3 justify-content-start d-none d-sm-flex">
                                                <a
                                                    href="javascript:void(0)"
                                                    className="avatar-image avatar-md"
                                                    data-bs-toggle="tooltip"
                                                    data-bs-trigger="hover"
                                                    title="Janette Dalton"
                                                >
                                                    <img
                                                        src="assets/images/avatar/2.png"
                                                        className="img-fluid"
                                                        alt="image"
                                                    />
                                                </a>
                                                <a
                                                    href="javascript:void(0)"
                                                    className="avatar-image avatar-md"
                                                    data-bs-toggle="tooltip"
                                                    data-bs-trigger="hover"
                                                    title="Michael Ksen"
                                                >
                                                    <img
                                                        src="assets/images/avatar/3.png"
                                                        className="img-fluid"
                                                        alt="image"
                                                    />
                                                </a>
                                                <a
                                                    href="javascript:void(0)"
                                                    className="avatar-image avatar-md"
                                                    data-bs-toggle="tooltip"
                                                    data-bs-trigger="hover"
                                                    title="Socrates Itumay"
                                                >
                                                    <img
                                                        src="assets/images/avatar/4.png"
                                                        className="img-fluid"
                                                        alt="image"
                                                    />
                                                </a>
                                                <a
                                                    href="javascript:void(0)"
                                                    className="avatar-image avatar-md"
                                                    data-bs-toggle="tooltip"
                                                    data-bs-trigger="hover"
                                                    title="Marianne Audrey"
                                                >
                                                    <img
                                                        src="assets/images/avatar/5.png"
                                                        className="img-fluid"
                                                        alt="image"
                                                    />
                                                </a>
                                                <a
                                                    href="javascript:void(0)"
                                                    className="avatar-text avatar-md"
                                                    data-bs-toggle="tooltip"
                                                    data-bs-trigger="hover"
                                                    title="Explorer More"
                                                >
                                                    <i className="feather-more-horizontal" />
                                                </a>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="p-3 border border-dashed rounded-3 mb-2">
                                        <div className="d-flex justify-content-between">
                                            <div className="d-flex align-items-center gap-3">
                                                <div className="wd-50 ht-50 bg-soft-danger text-danger lh-1 d-flex align-items-center justify-content-center flex-column rounded-2 schedule-date">
                                                    <span className="fs-18 fw-bold mb-1 d-block">25</span>
                                                    <span className="fs-10 fw-semibold text-uppercase d-block">
                                                        Dec
                                                    </span>
                                                </div>
                                                <div className="text-dark">
                                                    <a
                                                        href="javascript:void(0);"
                                                        className="fw-bold mb-2 text-truncate-1-line"
                                                    >
                                                        Zoom Team Meeting
                                                    </a>
                                                    <span className="fs-11 fw-normal text-muted text-truncate-1-line">
                                                        03:30pm - 05:30pm
                                                    </span>
                                                </div>
                                            </div>
                                            <div className="img-group lh-0 ms-3 justify-content-start d-none d-sm-flex">
                                                <a
                                                    href="javascript:void(0)"
                                                    className="avatar-image avatar-md"
                                                    data-bs-toggle="tooltip"
                                                    data-bs-trigger="hover"
                                                    title="Janette Dalton"
                                                >
                                                    <img
                                                        src="assets/images/avatar/2.png"
                                                        className="img-fluid"
                                                        alt="image"
                                                    />
                                                </a>
                                                <a
                                                    href="javascript:void(0)"
                                                    className="avatar-image avatar-md"
                                                    data-bs-toggle="tooltip"
                                                    data-bs-trigger="hover"
                                                    title="Socrates Itumay"
                                                >
                                                    <img
                                                        src="assets/images/avatar/4.png"
                                                        className="img-fluid"
                                                        alt="image"
                                                    />
                                                </a>
                                                <a
                                                    href="javascript:void(0)"
                                                    className="avatar-image avatar-md"
                                                    data-bs-toggle="tooltip"
                                                    data-bs-trigger="hover"
                                                    title="Marianne Audrey"
                                                >
                                                    <img
                                                        src="assets/images/avatar/5.png"
                                                        className="img-fluid"
                                                        alt="image"
                                                    />
                                                </a>
                                                <a
                                                    href="javascript:void(0)"
                                                    className="avatar-image avatar-md"
                                                    data-bs-toggle="tooltip"
                                                    data-bs-trigger="hover"
                                                    title="Marianne Audrey"
                                                >
                                                    <img
                                                        src="assets/images/avatar/6.png"
                                                        className="img-fluid"
                                                        alt="image"
                                                    />
                                                </a>
                                                <a
                                                    href="javascript:void(0)"
                                                    className="avatar-text avatar-md"
                                                    data-bs-toggle="tooltip"
                                                    data-bs-trigger="hover"
                                                    title="Explorer More"
                                                >
                                                    <i className="feather-more-horizontal" />
                                                </a>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <a
                                    href="javascript:void(0);"
                                    className="card-footer fs-11 fw-bold text-uppercase text-center py-4"
                                >
                                    Upcomming Schedule
                                </a>
                            </div>
                        </div>
                   
                        <div className="col-xxl-4">
                            <div className="card stretch stretch-full">
                                <div className="card-header">
                                    <h5 className="card-title">Project Status</h5>
                                    <div className="card-header-action">
                                        <div className="card-header-btn">
                                            <div data-bs-toggle="tooltip" title="Delete">
                                                <a
                                                    href="javascript:void(0);"
                                                    className="avatar-text avatar-xs bg-danger"
                                                    data-bs-toggle="remove"
                                                >
                                                    {" "}
                                                </a>
                                            </div>
                                            <div data-bs-toggle="tooltip" title="Refresh">
                                                <a
                                                    href="javascript:void(0);"
                                                    className="avatar-text avatar-xs bg-warning"
                                                    data-bs-toggle="refresh"
                                                >
                                                    {" "}
                                                </a>
                                            </div>
                                            <div data-bs-toggle="tooltip" title="Maximize/Minimize">
                                                <a
                                                    href="javascript:void(0);"
                                                    className="avatar-text avatar-xs bg-success"
                                                    data-bs-toggle="expand"
                                                >
                                                    {" "}
                                                </a>
                                            </div>
                                        </div>
                                        <div className="dropdown">
                                            <a
                                                href="javascript:void(0);"
                                                className="avatar-text avatar-sm"
                                                data-bs-toggle="dropdown"
                                                data-bs-offset="25, 25"
                                            >
                                                <div data-bs-toggle="tooltip" title="Options">
                                                    <i className="feather-more-vertical" />
                                                </div>
                                            </a>
                                            <div className="dropdown-menu dropdown-menu-end">
                                                <a href="javascript:void(0);" className="dropdown-item">
                                                    <i className="feather-at-sign" />
                                                    New
                                                </a>
                                                <a href="javascript:void(0);" className="dropdown-item">
                                                    <i className="feather-calendar" />
                                                    Event
                                                </a>
                                                <a href="javascript:void(0);" className="dropdown-item">
                                                    <i className="feather-bell" />
                                                    Snoozed
                                                </a>
                                                <a href="javascript:void(0);" className="dropdown-item">
                                                    <i className="feather-trash-2" />
                                                    Deleted
                                                </a>
                                                <div className="dropdown-divider" />
                                                <a href="javascript:void(0);" className="dropdown-item">
                                                    <i className="feather-settings" />
                                                    Settings
                                                </a>
                                                <a href="javascript:void(0);" className="dropdown-item">
                                                    <i className="feather-life-buoy" />
                                                    Tips &amp; Tricks
                                                </a>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div className="card-body custom-card-action">
                                    <div className="mb-3">
                                        <div className="mb-4 pb-1 d-flex">
                                            <div className="d-flex w-50 align-items-center me-3">
                                                <img
                                                    src="assets/images/brand/app-store.png"
                                                    alt="laravel-logo"
                                                    className="me-3"
                                                    width={35}
                                                />
                                                <div>
                                                    <a
                                                        href="javascript:void(0);"
                                                        className="text-truncate-1-line"
                                                    >
                                                        Apps Development
                                                    </a>
                                                    <div className="fs-11 text-muted">Applications</div>
                                                </div>
                                            </div>
                                            <div className="d-flex flex-grow-1 align-items-center">
                                                <div className="progress w-100 me-3 ht-5">
                                                    <div
                                                        className="progress-bar bg-danger"
                                                        role="progressbar"
                                                        style={{ width: "54%" }}
                                                        aria-valuenow={54}
                                                        aria-valuemin={0}
                                                        aria-valuemax={100}
                                                    />
                                                </div>
                                                <span className="text-muted">54%</span>
                                            </div>
                                        </div>
                                        <hr className="border-dashed my-3" />
                                        <div className="mb-4 pb-1 d-flex">
                                            <div className="d-flex w-50 align-items-center me-3">
                                                <img
                                                    src="assets/images/brand/figma.png"
                                                    alt="figma-logo"
                                                    className="me-3"
                                                    width={35}
                                                />
                                                <div>
                                                    <a
                                                        href="javascript:void(0);"
                                                        className="text-truncate-1-line"
                                                    >
                                                        Dashboard Design
                                                    </a>
                                                    <div className="fs-11 text-muted">App UI Kit</div>
                                                </div>
                                            </div>
                                            <div className="d-flex flex-grow-1 align-items-center">
                                                <div className="progress w-100 me-3 ht-5">
                                                    <div
                                                        className="progress-bar bg-primary"
                                                        role="progressbar"
                                                        style={{ width: "86%" }}
                                                        aria-valuenow={86}
                                                        aria-valuemin={0}
                                                        aria-valuemax={100}
                                                    />
                                                </div>
                                                <span className="text-muted">86%</span>
                                            </div>
                                        </div>
                                        <hr className="border-dashed my-3" />
                                        <div className="mb-4 pb-1 d-flex">
                                            <div className="d-flex w-50 align-items-center me-3">
                                                <img
                                                    src="assets/images/brand/facebook.png"
                                                    alt="vue-logo"
                                                    className="me-3"
                                                    width={35}
                                                />
                                                <div>
                                                    <a
                                                        href="javascript:void(0);"
                                                        className="text-truncate-1-line"
                                                    >
                                                        Facebook Marketing
                                                    </a>
                                                    <div className="fs-11 text-muted">Marketing</div>
                                                </div>
                                            </div>
                                            <div className="d-flex flex-grow-1 align-items-center">
                                                <div className="progress w-100 me-3 ht-5">
                                                    <div
                                                        className="progress-bar bg-success"
                                                        role="progressbar"
                                                        style={{ width: "90%" }}
                                                        aria-valuenow={90}
                                                        aria-valuemin={0}
                                                        aria-valuemax={100}
                                                    />
                                                </div>
                                                <span className="text-muted">90%</span>
                                            </div>
                                        </div>
                                        <hr className="border-dashed my-3" />
                                        <div className="mb-4 pb-1 d-flex">
                                            <div className="d-flex w-50 align-items-center me-3">
                                                <img
                                                    src="assets/images/brand/github.png"
                                                    alt="react-logo"
                                                    className="me-3"
                                                    width={35}
                                                />
                                                <div>
                                                    <a
                                                        href="javascript:void(0);"
                                                        className="text-truncate-1-line"
                                                    >
                                                        React Dashboard Github
                                                    </a>
                                                    <div className="fs-11 text-muted">Dashboard</div>
                                                </div>
                                            </div>
                                            <div className="d-flex flex-grow-1 align-items-center">
                                                <div className="progress w-100 me-3 ht-5">
                                                    <div
                                                        className="progress-bar bg-info"
                                                        role="progressbar"
                                                        style={{ width: "37%" }}
                                                        aria-valuenow={37}
                                                        aria-valuemin={0}
                                                        aria-valuemax={100}
                                                    />
                                                </div>
                                                <span className="text-muted">37%</span>
                                            </div>
                                        </div>
                                        <hr className="border-dashed my-3" />
                                        <div className="d-flex">
                                            <div className="d-flex w-50 align-items-center me-3">
                                                <img
                                                    src="assets/images/brand/paypal.png"
                                                    alt="sketch-logo"
                                                    className="me-3"
                                                    width={35}
                                                />
                                                <div>
                                                    <a
                                                        href="javascript:void(0);"
                                                        className="text-truncate-1-line"
                                                    >
                                                        Paypal Payment Gateway
                                                    </a>
                                                    <div className="fs-11 text-muted">Payment</div>
                                                </div>
                                            </div>
                                            <div className="d-flex flex-grow-1 align-items-center">
                                                <div className="progress w-100 me-3 ht-5">
                                                    <div
                                                        className="progress-bar bg-warning"
                                                        role="progressbar"
                                                        style={{ width: "29%" }}
                                                        aria-valuenow={29}
                                                        aria-valuemin={0}
                                                        aria-valuemax={100}
                                                    />
                                                </div>
                                                <span className="text-muted">29%</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <a
                                    href="javascript:void(0);"
                                    className="card-footer fs-11 fw-bold text-uppercase text-center"
                                >
                                    Upcomming Projects
                                </a>
                            </div>
                        </div>
                       
                        <div className="col-xxl-4">
                            <div className="card stretch stretch-full">
                                <div className="card-header">
                                    <h5 className="card-title">Team Progress</h5>
                                    <div className="card-header-action">
                                        <div className="card-header-btn">
                                            <div data-bs-toggle="tooltip" title="Delete">
                                                <a
                                                    href="javascript:void(0);"
                                                    className="avatar-text avatar-xs bg-danger"
                                                    data-bs-toggle="remove"
                                                >
                                                    {" "}
                                                </a>
                                            </div>
                                            <div data-bs-toggle="tooltip" title="Refresh">
                                                <a
                                                    href="javascript:void(0);"
                                                    className="avatar-text avatar-xs bg-warning"
                                                    data-bs-toggle="refresh"
                                                >
                                                    {" "}
                                                </a>
                                            </div>
                                            <div data-bs-toggle="tooltip" title="Maximize/Minimize">
                                                <a
                                                    href="javascript:void(0);"
                                                    className="avatar-text avatar-xs bg-success"
                                                    data-bs-toggle="expand"
                                                >
                                                    {" "}
                                                </a>
                                            </div>
                                        </div>
                                        <div className="dropdown">
                                            <a
                                                href="javascript:void(0);"
                                                className="avatar-text avatar-sm"
                                                data-bs-toggle="dropdown"
                                                data-bs-offset="25, 25"
                                            >
                                                <div data-bs-toggle="tooltip" title="Options">
                                                    <i className="feather-more-vertical" />
                                                </div>
                                            </a>
                                            <div className="dropdown-menu dropdown-menu-end">
                                                <a href="javascript:void(0);" className="dropdown-item">
                                                    <i className="feather-at-sign" />
                                                    New
                                                </a>
                                                <a href="javascript:void(0);" className="dropdown-item">
                                                    <i className="feather-calendar" />
                                                    Event
                                                </a>
                                                <a href="javascript:void(0);" className="dropdown-item">
                                                    <i className="feather-bell" />
                                                    Snoozed
                                                </a>
                                                <a href="javascript:void(0);" className="dropdown-item">
                                                    <i className="feather-trash-2" />
                                                    Deleted
                                                </a>
                                                <div className="dropdown-divider" />
                                                <a href="javascript:void(0);" className="dropdown-item">
                                                    <i className="feather-settings" />
                                                    Settings
                                                </a>
                                                <a href="javascript:void(0);" className="dropdown-item">
                                                    <i className="feather-life-buoy" />
                                                    Tips &amp; Tricks
                                                </a>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div className="card-body custom-card-action">
                                    <div className="hstack justify-content-between border border-dashed rounded-3 p-3 mb-3">
                                        <div className="hstack gap-3">
                                            <div className="avatar-image">
                                                <img
                                                    src="assets/images/avatar/1.png"
                                                    alt=""
                                                    className="img-fluid"
                                                />
                                            </div>
                                            <div>
                                                <a href="javascript:void(0);">Alexandra Della</a>
                                                <div className="fs-11 text-muted">Frontend Developer</div>
                                            </div>
                                        </div>
                                        <div className="team-progress-1" />
                                    </div>
                                    <div className="hstack justify-content-between border border-dashed rounded-3 p-3 mb-3">
                                        <div className="hstack gap-3">
                                            <div className="avatar-image">
                                                <img
                                                    src="assets/images/avatar/2.png"
                                                    alt=""
                                                    className="img-fluid"
                                                />
                                            </div>
                                            <div>
                                                <a href="javascript:void(0);">Archie Cantones</a>
                                                <div className="fs-11 text-muted">UI/UX Designer</div>
                                            </div>
                                        </div>
                                        <div className="team-progress-2" />
                                    </div>
                                    <div className="hstack justify-content-between border border-dashed rounded-3 p-3 mb-3">
                                        <div className="hstack gap-3">
                                            <div className="avatar-image">
                                                <img
                                                    src="assets/images/avatar/3.png"
                                                    alt=""
                                                    className="img-fluid"
                                                />
                                            </div>
                                            <div>
                                                <a href="javascript:void(0);">Malanie Hanvey</a>
                                                <div className="fs-11 text-muted">Backend Developer</div>
                                            </div>
                                        </div>
                                        <div className="team-progress-3" />
                                    </div>
                                    <div className="hstack justify-content-between border border-dashed rounded-3 p-3 mb-2">
                                        <div className="hstack gap-3">
                                            <div className="avatar-image">
                                                <img
                                                    src="assets/images/avatar/4.png"
                                                    alt=""
                                                    className="img-fluid"
                                                />
                                            </div>
                                            <div>
                                                <a href="javascript:void(0);">Kenneth Hune</a>
                                                <div className="fs-11 text-muted">Digital Marketer</div>
                                            </div>
                                        </div>
                                        <div className="team-progress-4" />
                                    </div>
                                </div>
                                <a
                                    href="javascript:void(0);"
                                    className="card-footer fs-11 fw-bold text-uppercase text-center"
                                >
                                    Update 30 Min Ago
                                </a>
                            </div>
                        </div> */}
                    </div>
                </div>
            </div>



        </>
    )
}
