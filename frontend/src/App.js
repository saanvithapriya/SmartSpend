import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Dashboard from './components/Dashboard';
import TransactionList from './components/TransactionList';
import BudgetForm from './components/BudgetForm';

function App() {
    return (
        <Router>
            <div className="App">
                <Navbar />
                <div className="container mt-4">
                    <Routes>
                        <Route path="/" element={<Dashboard />} />
                        <Route path="/transactions" element={<TransactionList />} />
                        <Route path="/budget" element={<BudgetForm />} />
                    </Routes>
                </div>
            </div>
        </Router>
    );
}

export default App;
