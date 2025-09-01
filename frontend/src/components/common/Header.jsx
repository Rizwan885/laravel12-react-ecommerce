import React, { useContext, useEffect, useState } from 'react';
import Nav from "react-bootstrap/Nav";
import Navbar from "react-bootstrap/Navbar";
import Logo from "../../assets/images/fabrico.png";
import { Link, useNavigate } from 'react-router-dom';
import { apiUrl } from './http';
import { CartContext } from '../context/Cart';
import { AuthContext } from '../context/Auth';
import { AdminAuthContext } from '../context/AdminAuth';
import NavDropdown from "react-bootstrap/NavDropdown";

const Header = () => {
  const [categories, setCategories] = useState([]);
  const { getQty } = useContext(CartContext);

  const { user: normalUser, logout } = useContext(AuthContext);
  const { user: adminUser, adminLogout } = useContext(AdminAuthContext);

  const navigate = useNavigate();

  // Fetch categories from API
  const fetchCategories = async () => {
    try {
      const response = await fetch(`${apiUrl}/get-categories`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }
      });
      const result = await response.json();
      if (response.ok && result.data) setCategories(result.data);
      else console.error("Failed to fetch categories:", result);
    } catch (error) {
      console.error("Error fetching categories:", error);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  // Logout handler
  const handleLogout = () => {
    if (adminUser) {
      adminLogout();
    } else if (normalUser) {
      logout();
    }
    navigate('/account/login');
  };

  // Determine which logout text to show
  const logoutText = adminUser
    ? "Logout (Admin)"
    : normalUser
      ? "Logout (User)"
      : null;

  return (
    <header className="shadow">
      <div className="bg-dark text-center py-3">
        <span className="text-white">Your favourite partner</span>
      </div>
      <div className="container">
        <Navbar expand="lg">
          <Navbar.Brand as={Link} to="/">
            <img src={Logo} width={170} alt="Logo" />
          </Navbar.Brand>
          <Navbar.Toggle aria-controls="navbarScroll" />
          <Navbar.Collapse id="navbarScroll">
            <Nav className="ms-auto my-2 my-lg-0" navbarScroll>
              {/* Category links */}
              {categories && categories.map(cat => (
                <Nav.Link key={cat.id} href={`/shop?category=${cat.id}`}>
                  {cat.name}
                </Nav.Link>
              ))}



  
             {/* Right side actions: User/Login + Cart */}
  <div className="d-flex align-items-center">
    {/* User Icon with Dropdown OR Login Button */}
    {normalUser || adminUser ? (
      <NavDropdown
        align="end"
        title={
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="28"
            height="28"
            fill="currentColor"
            className="bi bi-person"
            viewBox="0 0 16 16"
          >
            <path d="M8 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6m2-3a2 2 0 1 1-4 0 2 2 0 0 1 4 0m4 8c0 1-1 1-1 1H3s-1 0-1-1 1-4 6-4 6 3 6 4m-1-.004c-.001-.246-.154-.986-.832-1.664C11.516 10.68 10.289 10 8 10s-3.516.68-4.168 1.332c-.678.678-.83 1.418-.832 1.664z" />
          </svg>
        }
        id="user-dropdown"
      >
        <NavDropdown.Item onClick={() => navigate(adminUser ? "/admin/dashboard" : "/account")}>
          Dashboard
        </NavDropdown.Item>
        <NavDropdown.Item onClick={handleLogout}>
          {adminUser ? "Logout (Admin)" : "Logout (User)"}
        </NavDropdown.Item>
      </NavDropdown>
    ) : (
      <Link
        to="/account/login"
        className="btn btn-sm btn-primary ms-3"
        style={{
          padding: "10px 20px",
          fontSize: "0.85rem",
          fontWeight: "500",
          lineHeight: "1.2",
          borderRadius: "6px"
        }}
      >
        Login
      </Link>
    )}

    {/* Cart icon */}
    <Link to="/cart" className="ms-3 cart-bucket d-flex align-items-center">
      <span>{getQty()}</span>
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="24"
        height="28"
        fill="currentColor"
        className="bi bi-bag"
        viewBox="0 0 16 16"
      >
        <path d="M8 1a2.5 2.5 0 0 1 2.5 2.5V4h-5v-.5A2.5 2.5 0 0 1 8 1m3.5 3v-.5a3.5 3.5 0 1 0-7 0V4H1v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V4zM2 5h12v9a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1z" />
      </svg>
    </Link>
  </div>
            </Nav>
          </Navbar.Collapse>
        </Navbar>
      </div>
    </header>
  );
};

export default Header;
