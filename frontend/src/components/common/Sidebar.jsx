import React, { useContext } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { AdminAuthContext } from "../context/AdminAuth";

const Sidebar = () => {
  const { adminLogout } = useContext(AdminAuthContext);
  const location = useLocation();

const getLinkClass = (path, exact = false) => {
    const isActive = exact
      ? location.pathname === path
      : location.pathname.startsWith(path);
    return `d-block px-3 py-2 rounded ${isActive ? "text-white bg-info" : "text-dark"}`;
  };

  return (
      <div className="card shadow mb-5 sidebar">
      <div className="card-body p-4">
        <ul className="list-unstyled m-0">
          <li className="mb-1">
            <NavLink to="/admin/dashboard" className={getLinkClass("/admin/dashboard", true)}>
              Dashboard
            </NavLink>
          </li>
          <li className="mb-1">
            <NavLink to="/admin/categories" className={getLinkClass("/admin/categories")}>
              Categories
            </NavLink>
          </li>
          <li className="mb-1">
            <NavLink to="/admin/brands" className={getLinkClass("/admin/brands")}>
              Brands
            </NavLink>
          </li>
          <li className="mb-1">
            <NavLink to="/admin/products" className={getLinkClass("/admin/products")}>
              Products
            </NavLink>
          </li>
          <li className="mb-1">
            <NavLink to="/admin/orders" className={getLinkClass("/admin/orders")}>
              Orders
            </NavLink>
          </li>
          <li className="mb-1">
            <NavLink to="/admin/shipping" className={getLinkClass("/admin/shipping")}>
              Shipping
            </NavLink>
          </li>
          <li className="mb-1">
            <NavLink to="/admin/users" className={getLinkClass("/admin/users")}>
              Users
            </NavLink>
          </li>
          <li className="mb-1">
            <button
              onClick={adminLogout}
              className="d-block w-100 text-start px-3 py-2 rounded text-dark"
              style={{
                background: "transparent",
                border: "none",
                cursor: "pointer",
              }}
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#e9ecef")}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
            >
              Logout
            </button>
          </li>
        </ul>
      </div>
    </div>
  );
};

export default Sidebar;
