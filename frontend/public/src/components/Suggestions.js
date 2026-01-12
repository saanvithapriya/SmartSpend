import React, { useState, useEffect } from 'react';
import { Card, Alert, Spinner, Row, Col, Badge } from 'react-bootstrap';
import { expenseAPI } from '../services/api';

const Suggestions = () => {
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadSuggestions = async () => {
    try {
      setLoading(true);
      const response = await expenseAPI.getSuggestions();
      if (response.data.success) {
        setSuggestions(response.data.data);
      }
    } catch (error) {
      setError('Failed to load suggestions');
      console.error('Error loading suggestions:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSuggestions();
  }, []);

  const getVariant = (type) => {
    switch (type) {
      case 'warning': return 'warning';
      case 'info': return 'info';
      case 'tip': return 'success';
      default: return 'secondary';
    }
  };

  const getIcon = (type) => {
    switch (type) {
      case 'warning': return '⚠️';
      case 'info': return '💡';
      case 'tip': return '💡';
      default: return '📝';
    }
  };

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
          <h4>Smart Saving Suggestions</h4>
          <p className="text-muted">
            Personalized recommendations to help you save more and spend wisely.
          </p>
        </Col>
      </Row>

      {error && <Alert variant="danger">{error}</Alert>}

      {suggestions.length === 0 ? (
        <Alert variant="info">
          <h6>No specific suggestions available yet.</h6>
          <p className="mb-0">
            Start adding your expenses to get personalized saving suggestions based on your spending patterns.
          </p>
        </Alert>
      ) : (
        <Row>
          {suggestions.map((suggestion, index) => (
            <Col md={6} lg={4} key={index} className="mb-3">
              <Card>
                <Card.Body>
                  <div className="d-flex align-items-start">
                    <span className="me-2 fs-5">{getIcon(suggestion.type)}</span>
                    <div>
                      <Badge bg={getVariant(suggestion.type)} className="mb-2">
                        {suggestion.type.charAt(0).toUpperCase() + suggestion.type.slice(1)}
                      </Badge>
                      <p className="mb-0">{suggestion.message}</p>
                    </div>
                  </div>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>
      )}

      {/* General Financial Tips */}
      <Row className="mt-4">
        <Col>
          <Card>
            <Card.Header>
              <h6 className="mb-0">General Financial Tips</h6>
            </Card.Header>
            <Card.Body>
              <Row>
                <Col md={6}>
                  <ul className="list-unstyled">
                    <li className="mb-2">✅ Track your expenses regularly</li>
                    <li className="mb-2">✅ Set a monthly budget</li>
                    <li className="mb-2">✅ Build an emergency fund</li>
                    <li className="mb-2">✅ Avoid impulse purchases</li>
                  </ul>
                </Col>
                <Col md={6}>
                  <ul className="list-unstyled">
                    <li className="mb-2">✅ Review subscriptions monthly</li>
                    <li className="mb-2">✅ Cook at home more often</li>
                    <li className="mb-2">✅ Use public transport when possible</li>
                    <li className="mb-2">✅ Set financial goals</li>
                  </ul>
                </Col>
              </Row>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Suggestions;