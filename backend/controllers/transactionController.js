const Transaction = require('../models/transactionModel');

// @desc    Get all transactions
// @route   GET /api/transactions
const getTransactions = async (req, res) => {
    try {
        const transactions = await Transaction.find().sort({ date: -1 });
        res.status(200).json({
            success: true,
            count: transactions.length,
            data: transactions
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: 'Server Error'
        });
    }
};

// @desc    Add transaction
// @route   POST /api/transactions
const addTransaction = async (req, res) => {
    try {
        const { description, amount, category, type, date } = req.body;

        const transaction = await Transaction.create({
            description,
            amount,
            category,
            type,
            date
        });

        res.status(201).json({
            success: true,
            data: transaction
        });
    } catch (error) {
        if (error.name === 'ValidationError') {
            const messages = Object.values(error.errors).map(val => val.message);
            res.status(400).json({
                success: false,
                error: messages
            });
        } else {
            res.status(500).json({
                success: false,
                error: 'Server Error'
            });
        }
    }
};

// @desc    Delete transaction
// @route   DELETE /api/transactions/:id
const deleteTransaction = async (req, res) => {
    try {
        const transaction = await Transaction.findById(req.params.id);

        if (!transaction) {
            return res.status(404).json({
                success: false,
                error: 'No transaction found'
            });
        }

        await transaction.deleteOne();

        res.status(200).json({
            success: true,
            data: {}
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: 'Server Error'
        });
    }
};

// @desc    Get transaction statistics
// @route   GET /api/transactions/stats
const getTransactionStats = async (req, res) => {
    try {
        const stats = await Transaction.aggregate([
            {
                $group: {
                    _id: '$type',
                    total: { $sum: '$amount' }
                }
            }
        ]);

        const categoryStats = await Transaction.aggregate([
            {
                $match: { type: 'expense' }
            },
            {
                $group: {
                    _id: '$category',
                    total: { $sum: '$amount' }
                }
            }
        ]);

        res.status(200).json({
            success: true,
            data: {
                totals: stats,
                categoryBreakdown: categoryStats,
                dailySpending: await Transaction.aggregate([
                    {
                        $match: {
                            type: 'expense',
                            date: { $gte: new Date(new Date().setDate(new Date().getDate() - 30)) }
                        }
                    },
                    {
                        $group: {
                            _id: { $dateToString: { format: "%Y-%m-%d", date: "$date" } },
                            total: { $sum: '$amount' }
                        }
                    },
                    { $sort: { _id: 1 } }
                ])
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: 'Server Error'
        });
    }
};

module.exports = {
    getTransactions,
    addTransaction,
    deleteTransaction,
    getTransactionStats
};
