import React, { useEffect, useState } from 'react';
import { Card, Row, Col, Spinner, Alert } from 'react-bootstrap';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, PointElement, LineElement, Title, Filler } from 'chart.js';
import { Doughnut, Line } from 'react-chartjs-2';
import axios from 'axios';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, PointElement, LineElement, Title, Filler);

const Dashboard = () => {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const [budgets, setBudgets] = useState([]);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const statsRes = await axios.get('/api/transactions/stats');
                const budgetsRes = await axios.get('/api/budgets');
                setStats(statsRes.data.data);
                setBudgets(budgetsRes.data.data);
                setLoading(false);
            } catch (err) {
                setError('Failed to fetch data');
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    if (loading) return <Spinner animation="border" />;
    if (error) return <Alert variant="danger">{error}</Alert>;

    const income = stats?.totals?.find(t => t._id === 'income')?.total || 0;
    const expense = stats?.totals?.find(t => t._id === 'expense')?.total || 0;
    const balance = income - expense;

    // Calculate Budget Status
    const currentMonth = new Date().getMonth() + 1;
    const currentYear = new Date().getFullYear();

    const currentMonthBudgets = budgets.filter(b => b.month === currentMonth && b.year === currentYear);
    const totalBudget = currentMonthBudgets.reduce((acc, curr) => acc + curr.amount, 0);
    const totalSpent = currentMonthBudgets.reduce((acc, curr) => acc + (curr.spent || 0), 0);

    const isBudgetExceeded = totalSpent > totalBudget;
    const budgetDiff = Math.abs(totalBudget - totalSpent);

    const categoryData = {
        labels: stats?.categoryBreakdown?.map(c => c._id) || [],
        datasets: [
            {
                label: 'Expenses by Category',
                data: stats?.categoryBreakdown?.map(c => c.total) || [],
                backgroundColor: [
                    'rgba(255, 99, 132, 0.6)',
                    'rgba(54, 162, 235, 0.6)',
                    'rgba(255, 206, 86, 0.6)',
                    'rgba(75, 192, 192, 0.6)',
                    'rgba(153, 102, 255, 0.6)',
                    'rgba(255, 159, 64, 0.6)',
                ],
                borderWidth: 1,
            },
        ],
    };

    // Prepare Spending Trend Data
    const last30Days = [...Array(30)].map((_, i) => {
        const d = new Date();
        d.setDate(d.getDate() - (29 - i));
        return d.toISOString().split('T')[0];
    });

    const spendingMap = new Map(stats?.dailySpending?.map(item => [item._id, item.total]) || []);

    const trendData = {
        labels: last30Days.map(date => {
            const d = new Date(date);
            return `${d.toLocaleString('default', { month: 'short' })} ${d.getDate()}`;
        }),
        datasets: [
            {
                label: 'Daily Spending',
                data: last30Days.map(date => spendingMap.get(date) || 0),
                borderColor: '#8884d8',
                backgroundColor: 'rgba(136, 132, 216, 0.2)',
                tension: 0.4,
                fill: true,
                pointRadius: 0,
                pointHoverRadius: 6
            }
        ]
    };

    const trendOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                display: false
            },
            title: {
                display: true,
                text: 'Spending Trend (Last 30 Days)',
                align: 'start',
                font: {
                    size: 16,
                    weight: 'bold'
                },
                padding: {
                    bottom: 20
                }
            }
        },
        scales: {
            x: {
                grid: {
                    display: false,
                    drawBorder: false
                },
                ticks: {
                    maxTicksLimit: 10
                }
            },
            y: {
                grid: {
                    color: '#f0f0f0',
                    borderDash: [5, 5]
                },
                min: 0
            }
        },
        interaction: {
            intersect: false,
            mode: 'index',
        },
    };

    return (
        <div>
            <h2 className="mb-4">Financial Dashboard</h2>
            <Row className="mb-4">
                <Col md={3}>
                    <Card className="text-center p-3 text-success">
                        <h3>Income</h3>
                        <p className="display-4">₹{income}</p>
                    </Card>
                </Col>
                <Col md={3}>
                    <Card className="text-center p-3 text-danger">
                        <h3>Expenses</h3>
                        <p className="display-4">₹{expense}</p>
                    </Card>
                </Col>
                <Col md={3}>
                    <Card className="text-center p-3 text-primary">
                        <h3>Balance</h3>
                        <p className="display-4">₹{balance}</p>
                    </Card>
                </Col>
                <Col md={3}>
                    <Card className={`text-center p-3 ${isBudgetExceeded ? 'text-danger' : 'text-warning'}`}>
                        <h3>Budget Status</h3>
                        <p className="display-4">
                            {isBudgetExceeded ? '↑' : '↓'} ₹{budgetDiff}
                        </p>
                        <small>{isBudgetExceeded ? 'Exceeded' : 'Remaining'}</small>
                    </Card>
                </Col>
            </Row>

            <Row>
                <Col md={6}>
                    <Card>
                        <Card.Body>
                            <Card.Title>Expense Breakdown</Card.Title>
                            {stats?.categoryBreakdown?.length > 0 ? (
                                <div style={{ height: '300px', display: 'flex', justifyContent: 'center' }}>
                                    <Doughnut data={categoryData} options={{ maintainAspectRatio: false }} />
                                </div>
                            ) : (
                                <p>No expense data available</p>
                            )}
                        </Card.Body>
                    </Card>
                </Col>
                <Col md={6}>
                    <Card>
                        <Card.Body>
                            <Card.Title>Spending Trend</Card.Title>
                            <div style={{ height: '300px' }}>
                                <Line data={trendData} options={trendOptions} />
                            </div>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>
        </div>
    );
};

export default Dashboard;
