import React, { useContext } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { AuthContext } from "../context/Auth";

const UserSidebar = () => {
  const { logout } = useContext(AuthContext);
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
            <NavLink to="/account" className={getLinkClass("/account", true)}>
              My Account
            </NavLink>
          </li>
          <li className="mb-1">
            <NavLink to="/account/orders" className={getLinkClass("/account/orders")}>
              Orders
            </NavLink>
          </li>
          <li className="mb-1">
            <button
              onClick={logout}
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

export default UserSidebar;
