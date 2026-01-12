import React, { useState, useEffect } from 'react';
import { Row, Col, Card, Form, Spinner } from 'react-bootstrap';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar, Line, Doughnut } from 'react-chartjs-2';
import { expenseAPI } from '../services/api';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState('month');

  const loadStats = async () => {
    try {
      setLoading(true);
      const response = await expenseAPI.getStats(period);
      if (response.data.success) {
        setStats(response.data.data);
      }
    } catch (error) {
      console.error('Error loading stats:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStats();
  }, [period]);

  const timelineChartData = {
    labels: stats?.timeline.map(item => item._id) || [],
    datasets: [
      {
        label: 'Total Expenses',
        data: stats?.timeline.map(item => item.totalAmount) || [],
        backgroundColor: 'rgba(54, 162, 235, 0.5)',
        borderColor: 'rgba(54, 162, 235, 1)',
        borderWidth: 2,
      },
    ],
  };

  const categoryChartData = {
    labels: stats?.categories.map(item => {
      const categoryNames = {
        food: 'Food',
        shopping: 'Shopping',
        transport: 'Transport',
        entertainment: 'Entertainment',
        bills: 'Bills',
        healthcare: 'Healthcare',
        education: 'Education',
        other: 'Other'
      };
      return categoryNames[item._id] || item._id;
    }) || [],
    datasets: [
      {
        data: stats?.categories.map(item => item.totalAmount) || [],
        backgroundColor: [
          '#FF6384',
          '#36A2EB',
          '#FFCE56',
          '#4BC0C0',
          '#9966FF',
          '#FF9F40',
          '#FF6384',
          '#C9CBCF'
        ],
        borderWidth: 2,
        borderColor: '#fff'
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
    },
  };

  const totalExpenses = stats?.categories.reduce((sum, cat) => sum + cat.totalAmount, 0) || 0;
  const totalTransactions = stats?.categories.reduce((sum, cat) => sum + cat.count, 0) || 0;

  if (loading) {
    return (
      <div className="text-center">
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Loading...</span>
        </Spinner>
      </div>
    );
  }

  return (
    <div>
      <Row className="mb-4">
        <Col>
          <div className="d-flex justify-content-between align-items-center">
            <h4>Financial Dashboard</h4>
            <Form.Select 
              style={{ width: 'auto' }} 
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
            >
              <option value="day">Daily</option>
              <option value="week">Weekly</option>
              <option value="month">Monthly</option>
            </Form.Select>
          </div>
        </Col>
      </Row>

      {/* Summary Cards */}
      <Row className="mb-4">
        <Col md={4}>
          <Card className="text-center">
            <Card.Body>
              <Card.Title>Total Expenses</Card.Title>
              <h3 className="text-primary">
                ₹{totalExpenses.toLocaleString('en-IN')}
              </h3>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="text-center">
            <Card.Body>
              <Card.Title>Total Transactions</Card.Title>
              <h3 className="text-success">{totalTransactions}</h3>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="text-center">
            <Card.Body>
              <Card.Title>Average per Transaction</Card.Title>
              <h3 className="text-info">
                ₹{totalTransactions > 0 ? (totalExpenses / totalTransactions).toFixed(2) : '0.00'}
              </h3>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Charts */}
      <Row className="mb-4">
        <Col md={8}>
          <Card>
            <Card.Header>
              <h6 className="mb-0">Expense Trend</h6>
            </Card.Header>
            <Card.Body>
              <Line data={timelineChartData} options={chartOptions} />
            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card>
            <Card.Header>
              <h6 className="mb-0">Spending by Category</h6>
            </Card.Header>
            <Card.Body>
              <Doughnut data={categoryChartData} options={chartOptions} />
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Category Breakdown */}
      <Row>
        <Col>
          <Card>
            <Card.Header>
              <h6 className="mb-0">Category Breakdown</h6>
            </Card.Header>
            <Card.Body>
              <Row>
                {stats?.categories.map((category, index) => {
                  const percentage = totalExpenses > 0 ? (category.totalAmount / totalExpenses * 100).toFixed(1) : 0;
                  return (
                    <Col md={6} lg={4} key={category._id} className="mb-3">
                      <div className="d-flex justify-content-between align-items-center">
                        <span className="fw-bold">{category._id.charAt(0).toUpperCase() + category._id.slice(1)}</span>
                        <span>₹{category.totalAmount.toLocaleString('en-IN')}</span>
                      </div>
                      <div className="progress" style={{ height: '8px' }}>
                        <div
                          className="progress-bar"
                          role="progressbar"
                          style={{ width: `${percentage}%` }}
                          aria-valuenow={percentage}
                          aria-valuemin="0"
                          aria-valuemax="100"
                        ></div>
                      </div>
                      <small className="text-muted">{percentage}% of total</small>
                    </Col>
                  );
                })}
              </Row>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Dashboard;