import React, { useState } from 'react';
import { Container, Tab, Tabs } from 'react-bootstrap';
import NavigationBar from './components/Navbar';
import Dashboard from './components/Dashboard';
import ExpenseForm from './components/ExpenseForm';
import ExpenseList from './components/ExpenseList';
import Suggestions from './components/Suggestions';
import 'bootstrap/dist/css/bootstrap.min.css';
import './style/main.css';

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const handleExpenseAdded = () => {
    setRefreshTrigger(prev => prev + 1);
    setActiveTab('expenses');
  };

  return (
    <div className="App">
      <NavigationBar />
      <Container fluid="lg" className="mt-4">
        <Tabs
          activeKey={activeTab}
          onSelect={(tab) => setActiveTab(tab)}
          className="mb-4"
          justify
        >
          <Tab eventKey="dashboard" title="📊 Dashboard">
            <Dashboard />
          </Tab>
          <Tab eventKey="add-expense" title="➕ Add Expense">
            <ExpenseForm onExpenseAdded={handleExpenseAdded} />
          </Tab>
          <Tab eventKey="expenses" title="📋 Expenses">
            <ExpenseList refreshTrigger={refreshTrigger} />
          </Tab>
          <Tab eventKey="suggestions" title="💡 Suggestions">
            <Suggestions />
          </Tab>
        </Tabs>
      </Container>
    </div>
  );
}

export default App;