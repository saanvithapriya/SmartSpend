const mongoose = require('mongoose');
const Transaction = require('./backend/models/transactionModel');
require('dotenv').config();

const run = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/financial-management');
        console.log('Connected to MongoDB');

        const transactions = await Transaction.find({ type: 'expense' }).sort({ date: -1 }).limit(5);
        console.log('Recent Expenses:', transactions.map(t => ({ date: t.date, amount: t.amount })));

        const thirtyDaysAgo = new Date(new Date().setDate(new Date().getDate() - 30));
        console.log('Thirty Days Ago:', thirtyDaysAgo);

        const aggregation = await Transaction.aggregate([
            {
                $match: {
                    type: 'expense',
                    date: { $gte: thirtyDaysAgo }
                }
            },
            {
                $group: {
                    _id: { $dateToString: { format: "%Y-%m-%d", date: "$date" } },
                    total: { $sum: '$amount' }
                }
            },
            { $sort: { _id: 1 } }
        ]);

        console.log('Aggregation Result:', aggregation);

    } catch (err) {
        console.error(err);
    } finally {
        await mongoose.disconnect();
    }
};

run();
