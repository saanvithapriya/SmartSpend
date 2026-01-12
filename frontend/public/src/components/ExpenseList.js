import React, { useState, useEffect } from 'react';
import { Table, Card, Button, Badge, Form, Row, Col, Alert, Spinner } from 'react-bootstrap';
import { expenseAPI } from '../services/api';

const ExpenseList = ({ refreshTrigger }) => {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({
    category: 'all',
    startDate: '',
    endDate: ''
  });

  const categories = {
    food: 'Food & Dining',
    shopping: 'Shopping',
    transport: 'Transport',
    entertainment: 'Entertainment',
    bills: 'Bills & Utilities',
    healthcare: 'Healthcare',
    education: 'Education',
    other: 'Other'
  };

  const getCategoryVariant = (category) => {
    const variants = {
      food: 'success',
      shopping: 'warning',
      transport: 'info',
      entertainment: 'secondary',
      bills: 'primary',
      healthcare: 'danger',
      education: 'dark',
      other: 'light'
    };
    return variants[category] || 'light';
  };

  const loadExpenses = async () => {
    try {
      setLoading(true);
      const params = {};
      if (filters.category !== 'all') params.category = filters.category;
      if (filters.startDate) params.startDate = filters.startDate;
      if (filters.endDate) params.endDate = filters.endDate;

      const response = await expenseAPI.getAll(params);
      if (response.data.success) {
        setExpenses(response.data.data);
      }
    } catch (error) {
      setError('Failed to load expenses');
      console.error('Error loading expenses:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this expense?')) {
      try {
        const response = await expenseAPI.delete(id);
        if (response.data.success) {
          loadExpenses(); // Reload the list
        }
      } catch (error) {
        alert('Failed to delete expense');
      }
    }
  };

  const handleFilterChange = (e) => {
    setFilters({
      ...filters,
      [e.target.name]: e.target.value
    });
  };

  useEffect(() => {
    loadExpenses();
  }, [refreshTrigger]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadExpenses();
    }, 300);
    
    return () => clearTimeout(timer);
  }, [filters]);

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN');
  };

  const formatAmount = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(amount);
  };

  if (loading && expenses.length === 0) {
    return (
      <Card>
        <Card.Body className="text-center">
          <Spinner animation="border" role="status">
            <span className="visually-hidden">Loading...</span>
          </Spinner>
        </Card.Body>
      </Card>
    );
  }

  return (
    <Card>
      <Card.Header>
        <h5 className="mb-0">Expense History</h5>
      </Card.Header>
      <Card.Body>
        {error && <Alert variant="danger">{error}</Alert>}
        
        {/* Filters */}
        <Row className="mb-3">
          <Col md={4}>
            <Form.Group>
              <Form.Label>Category</Form.Label>
              <Form.Select
                name="category"
                value={filters.category}
                onChange={handleFilterChange}
              >
                <option value="all">All Categories</option>
                {Object.entries(categories).map(([value, label]) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </Form.Select>
            </Form.Group>
          </Col>
          <Col md={4}>
            <Form.Group>
              <Form.Label>From Date</Form.Label>
              <Form.Control
                type="date"
                name="startDate"
                value={filters.startDate}
                onChange={handleFilterChange}
              />
            </Form.Group>
          </Col>
          <Col md={4}>
            <Form.Group>
              <Form.Label>To Date</Form.Label>
              <Form.Control
                type="date"
                name="endDate"
                value={filters.endDate}
                onChange={handleFilterChange}
              />
            </Form.Group>
          </Col>
        </Row>

        {expenses.length === 0 ? (
          <Alert variant="info" className="text-center">
            No expenses found. Add your first expense to get started!
          </Alert>
        ) : (
          <div className="table-responsive">
            <Table striped hover>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Description</th>
                  <th>Category</th>
                  <th>Amount</th>
                  <th>UPI ID</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {expenses.map((expense) => (
                  <tr key={expense._id}>
                    <td>{formatDate(expense.date)}</td>
                    <td>{expense.description}</td>
                    <td>
                      <Badge bg={getCategoryVariant(expense.category)}>
                        {categories[expense.category]}
                      </Badge>
                    </td>
                    <td className="fw-bold">{formatAmount(expense.amount)}</td>
                    <td>
                      <small className="text-muted">{expense.upiId}</small>
                    </td>
                    <td>
                      <Button
                        variant="outline-danger"
                        size="sm"
                        onClick={() => handleDelete(expense._id)}
                      >
                        Delete
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>
        )}
      </Card.Body>
    </Card>
  );
};

export default ExpenseList;