import React, { useState } from 'react';
import { Form, Button, Card, Alert } from 'react-bootstrap';
import axios from 'axios';

const TransactionForm = ({ onTransactionAdded }) => {
    const [formData, setFormData] = useState({
        description: '',
        amount: '',
        category: '',
        type: 'expense',
        date: new Date().toISOString().split('T')[0]
    });
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const { description, amount, category, type, date } = formData;

    const onChange = e => setFormData({ ...formData, [e.target.name]: e.target.value });

    const onSubmit = async e => {
        e.preventDefault();
        setError('');
        setSuccess('');

        try {
            const res = await axios.post('/api/transactions', formData);
            setSuccess('Transaction added successfully!');
            setFormData({
                description: '',
                amount: '',
                category: '',
                type: 'expense',
                date: new Date().toISOString().split('T')[0]
            });
            if (onTransactionAdded) onTransactionAdded(res.data.data);
        } catch (err) {
            setError(err.response?.data?.error || 'Something went wrong');
        }
    };

    return (
        <Card>
            <Card.Body>
                <Card.Title>Add Transaction</Card.Title>
                {error && <Alert variant="danger">{error}</Alert>}
                {success && <Alert variant="success">{success}</Alert>}
                <Form onSubmit={onSubmit}>
                    <Form.Group className="mb-3">
                        <Form.Label>Type</Form.Label>
                        <Form.Select name="type" value={type} onChange={onChange}>
                            <option value="expense">Expense</option>
                            <option value="income">Income</option>
                        </Form.Select>
                    </Form.Group>

                    <Form.Group className="mb-3">
                        <Form.Label>Description</Form.Label>
                        <Form.Control
                            type="text"
                            name="description"
                            value={description}
                            onChange={onChange}
                            placeholder="Enter description"
                            required
                        />
                    </Form.Group>

                    <Form.Group className="mb-3">
                        <Form.Label>Amount</Form.Label>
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

                    <Form.Group className="mb-3">
                        <Form.Label>Category</Form.Label>
                        <Form.Control
                            type="text"
                            name="category"
                            value={category}
                            onChange={onChange}
                            placeholder="e.g., Food, Salary, Rent"
                            required
                        />
                    </Form.Group>

                    <Form.Group className="mb-3">
                        <Form.Label>Date</Form.Label>
                        <Form.Control
                            type="date"
                            name="date"
                            value={date}
                            onChange={onChange}
                            required
                        />
                    </Form.Group>

                    <Button variant="primary" type="submit" className="w-100">
                        Add Transaction
                    </Button>
                </Form>
            </Card.Body>
        </Card>
    );
};

export default TransactionForm;
