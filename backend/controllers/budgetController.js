const Budget = require('../models/budgetModel');

// @desc    Get all budgets
// @route   GET /api/budgets
const Transaction = require('../models/transactionModel');

// @desc    Get all budgets
// @route   GET /api/budgets
const getBudgets = async (req, res) => {
    try {
        const budgets = await Budget.find().sort({ year: -1, month: -1 });

        // Calculate spent amount for each budget
        const budgetsWithSpent = await Promise.all(budgets.map(async (budget) => {
            const transactions = await Transaction.find({
                category: budget.category,
                type: 'expense',
                $expr: {
                    $and: [
                        { $eq: [{ $month: '$date' }, budget.month] },
                        { $eq: [{ $year: '$date' }, budget.year] }
                    ]
                }
            });

            const spent = transactions.reduce((acc, curr) => acc + curr.amount, 0);

            return {
                ...budget._doc,
                spent
            };
        }));

        res.status(200).json({
            success: true,
            count: budgetsWithSpent.length,
            data: budgetsWithSpent
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            error: 'Server Error'
        });
    }
};

// @desc    Set budget
// @route   POST /api/budgets
const setBudget = async (req, res) => {
    try {
        const { category, amount, month, year } = req.body;

        // Check if budget exists for this category/month/year
        let budget = await Budget.findOne({ category, month, year });

        if (budget) {
            // Update existing
            budget.amount = amount;
            await budget.save();
        } else {
            // Create new
            budget = await Budget.create({
                category,
                amount,
                month,
                year
            });
        }

        res.status(201).json({
            success: true,
            data: budget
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

// @desc    Delete budget
// @route   DELETE /api/budgets/:id
const deleteBudget = async (req, res) => {
    try {
        const budget = await Budget.findById(req.params.id);

        if (!budget) {
            return res.status(404).json({
                success: false,
                error: 'No budget found'
            });
        }

        await budget.deleteOne();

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

module.exports = {
    getBudgets,
    setBudget,
    deleteBudget
};
