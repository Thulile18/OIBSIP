import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../AuthContext";
import { APP_NAME, ROLE_USER, ROLE_ADMIN } from "../constants";

function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    const wasAdmin = user.role === ROLE_ADMIN;
    logout();
    navigate(wasAdmin ? "/admin/login" : "/login");
  }

  return (
    <header className="navbar">
      <Link to="/" className="logo">🍕 {APP_NAME}</Link>

      <nav className="nav-links">
        {!user && (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
          </>
        )}

        {user && user.role === ROLE_USER && (
          <>
            <Link to="/dashboard">Dashboard</Link>
            <Link to="/build">Build a Pizza</Link>
          </>
        )}

        {user && user.role === ROLE_ADMIN && (
          <>
            <Link to="/admin/inventory">Inventory</Link>
            <Link to="/admin/orders">Orders</Link>
          </>
        )}

        {user && (
          <button type="button" className="button button-small button-secondary" onClick={handleLogout}>
            Logout
          </button>
        )}
      </nav>
    </header>
  );
}

export default Navbar;
