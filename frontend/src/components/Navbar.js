import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Container, Navbar as BootstrapNavbar, Nav } from 'react-bootstrap';

const Navbar = () => {
    const location = useLocation();

    return (
        <BootstrapNavbar bg="white" expand="lg" className="mb-4">
            <Container>
                <BootstrapNavbar.Brand as={Link} to="/" className="fw-bold text-primary">
                    SmartSpend
                </BootstrapNavbar.Brand>
                <BootstrapNavbar.Toggle aria-controls="basic-navbar-nav" />
                <BootstrapNavbar.Collapse id="basic-navbar-nav">
                    <Nav className="ms-auto">
                        <Nav.Link as={Link} to="/" active={location.pathname === '/'}>
                            Dashboard
                        </Nav.Link>
                        <Nav.Link as={Link} to="/transactions" active={location.pathname === '/transactions'}>
                            Transactions
                        </Nav.Link>
                        <Nav.Link as={Link} to="/budget" active={location.pathname === '/budget'}>
                            Budget
                        </Nav.Link>
                    </Nav>
                </BootstrapNavbar.Collapse>
            </Container>
        </BootstrapNavbar>
    );
};

export default Navbar;
