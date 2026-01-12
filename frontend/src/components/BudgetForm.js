import React, { useState, useEffect } from 'react';
import { Form, Button, Card, Alert, Table } from 'react-bootstrap';
import axios from 'axios';

const BudgetForm = () => {
    const [formData, setFormData] = useState({
        category: '',
        amount: '',
        month: new Date().getMonth() + 1,
        year: new Date().getFullYear()
    });
    const [budgets, setBudgets] = useState([]);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const { category, amount, month, year } = formData;

    const fetchBudgets = async () => {
        try {
            const res = await axios.get('/api/budgets');
            setBudgets(res.data.data);
        } catch (err) {
            console.error(err);
        }
    };

    useEffect(() => {
        fetchBudgets();
    }, []);

    const onChange = e => setFormData({ ...formData, [e.target.name]: e.target.value });

    const onSubmit = async e => {
        e.preventDefault();
        setError('');
        setSuccess('');

        try {
            await axios.post('/api/budgets', formData);
            setSuccess('Budget set successfully!');
            fetchBudgets();
            setFormData({ ...formData, category: '', amount: '' });
        } catch (err) {
            setError(err.response?.data?.error || 'Something went wrong');
        }
    };

    const deleteBudget = async (id) => {
        try {
            await axios.delete(`/api/budgets/${id}`);
            fetchBudgets();
        } catch (err) {
            setError('Failed to delete budget');
        }
    };

    return (
        <div className="row">
            <div className="col-md-6">
                <Card>
                    <Card.Body>
                        <Card.Title>Set Budget</Card.Title>
                        {error && <Alert variant="danger">{error}</Alert>}
                        {success && <Alert variant="success">{success}</Alert>}
                        <Form onSubmit={onSubmit}>
                            <Form.Group className="mb-3">
                                <Form.Label>Category</Form.Label>
                                <Form.Control
                                    type="text"
                                    name="category"
                                    value={category}
                                    onChange={onChange}
                                    placeholder="e.g., Food"
                                    required
                                />
                            </Form.Group>

                            <Form.Group className="mb-3">
                                <Form.Label>Budget Amount</Form.Label>
                                <Form.Control
                                    type="number"
                                    name="amount"
                                    value={amount}
                                    onChange={onChange}
                                    placeholder="Enter amount"
                                    required
                                    min="0"
                                />
                            </Form.Group>

                            <div className="row">
                                <div className="col">
                                    <Form.Group className="mb-3">
                                        <Form.Label>Month</Form.Label>
                                        <Form.Control
                                            type="number"
                                            name="month"
                                            value={month}
                                            onChange={onChange}
                                            min="1"
                                            max="12"
                                            required
                                        />
                                    </Form.Group>
                                </div>
                                <div className="col">
                                    <Form.Group className="mb-3">
                                        <Form.Label>Year</Form.Label>
                                        <Form.Control
                                            type="number"
                                            name="year"
                                            value={year}
                                            onChange={onChange}
                                            required
                                        />
                                    </Form.Group>
                                </div>
                            </div>

                            <Button variant="primary" type="submit" className="w-100">
                                Set Budget
                            </Button>
                        </Form>
                    </Card.Body>
                </Card>
            </div>
            <div className="col-md-6">
                <Card>
                    <Card.Body>
                        <Card.Title>Current Budgets</Card.Title>
                        <Table responsive size="sm">
                            <thead>
                                <tr>
                                    <th>Category</th>
                                    <th>Amount</th>
                                    <th>Date</th>
                                    <th>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {budgets.map(budget => (
                                    <tr key={budget._id}>
                                        <td>{budget.category}</td>
                                        <td>
                                            ₹{budget.amount}
                                            <br />
                                            <small className={budget.spent > budget.amount ? 'text-danger' : 'text-muted'}>
                                                Spent: ₹{budget.spent || 0}
                                                {budget.spent > budget.amount && ' ↑'}
                                            </small>
                                        </td>
                                        <td>{budget.month}/{budget.year}</td>
                                        <td>
                                            <Button variant="danger" size="sm" onClick={() => deleteBudget(budget._id)}>X</Button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </Table>
                    </Card.Body>
                </Card>
            </div>
        </div>
    );
};

export default BudgetForm;
