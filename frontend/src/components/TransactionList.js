import React, { useEffect, useState } from 'react';
import { Table, Button, Badge, Card, Spinner, Alert, Row, Col } from 'react-bootstrap';
import axios from 'axios';
import TransactionForm from './TransactionForm';

const TransactionList = () => {
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const fetchTransactions = async () => {
        try {
            const res = await axios.get('/api/transactions');
            setTransactions(res.data.data);
            setLoading(false);
        } catch (err) {
            setError('Failed to fetch transactions');
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTransactions();
    }, []);

    const deleteTransaction = async (id) => {
        try {
            await axios.delete(`/api/transactions/${id}`);
            setTransactions(transactions.filter(transaction => transaction._id !== id));
        } catch (err) {
            setError('Failed to delete transaction');
        }
    };

    if (loading) return <Spinner animation="border" />;

    return (
        <Row>
            <Col md={4}>
                <TransactionForm onTransactionAdded={(newTx) => setTransactions([newTx, ...transactions])} />
            </Col>
            <Col md={8}>
                <Card>
                    <Card.Body>
                        <Card.Title>Recent Transactions</Card.Title>
                        {error && <Alert variant="danger">{error}</Alert>}
                        <Table responsive hover>
                            <thead>
                                <tr>
                                    <th>Date</th>
                                    <th>Description</th>
                                    <th>Category</th>
                                    <th>Type</th>
                                    <th>Amount</th>
                                    <th>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {transactions.map(transaction => (
                                    <tr key={transaction._id}>
                                        <td>{new Date(transaction.date).toLocaleDateString()}</td>
                                        <td>{transaction.description}</td>
                                        <td>{transaction.category}</td>
                                        <td>
                                            <Badge bg={transaction.type === 'income' ? 'success' : 'danger'}>
                                                {transaction.type}
                                            </Badge>
                                        </td>
                                        <td className={transaction.type === 'income' ? 'text-success' : 'text-danger'}>
                                            {transaction.type === 'income' ? '+' : '-'}₹{transaction.amount}
                                        </td>
                                        <td>
                                            <Button variant="danger" size="sm" onClick={() => deleteTransaction(transaction._id)}>
                                                Delete
                                            </Button>
                                        </td>
                                    </tr>
                                ))}
                                {transactions.length === 0 && (
                                    <tr>
                                        <td colSpan="6" className="text-center">No transactions found</td>
                                    </tr>
                                )}
                            </tbody>
                        </Table>
                    </Card.Body>
                </Card>
            </Col>
        </Row>
    );
};

export default TransactionList;
