import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./AuthContext";
import { ROLE_USER, ROLE_ADMIN } from "./constants";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import Register from "./pages/Register";
import VerifyEmail from "./pages/VerifyEmail";
import Login from "./pages/Login";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import Dashboard from "./pages/Dashboard";
import Builder from "./pages/Builder";
import Summary from "./pages/Summary";
import AdminInventory from "./pages/AdminInventory";
import AdminOrders from "./pages/AdminOrders";

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Navbar />

        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />

          {/* Pages for everyone */}
          <Route path="/register" element={<Register />} />
          <Route path="/verify-email/:token" element={<VerifyEmail />} />
          <Route path="/login" element={<Login isAdmin={false} />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password/:token" element={<ResetPassword />} />

          {/* Pages for customers only */}
          <Route
            path="/dashboard"
            element={<ProtectedRoute role={ROLE_USER}><Dashboard /></ProtectedRoute>}
          />
          <Route
            path="/build"
            element={<ProtectedRoute role={ROLE_USER}><Builder /></ProtectedRoute>}
          />
          <Route
            path="/summary"
            element={<ProtectedRoute role={ROLE_USER}><Summary /></ProtectedRoute>}
          />

          {/* Admin pages. The admin login is only reachable by typing the address. */}
          <Route path="/admin" element={<Navigate to="/admin/inventory" replace />} />
          <Route path="/admin/login" element={<Login isAdmin={true} />} />
          <Route
            path="/admin/inventory"
            element={<ProtectedRoute role={ROLE_ADMIN}><AdminInventory /></ProtectedRoute>}
          />
          <Route
            path="/admin/orders"
            element={<ProtectedRoute role={ROLE_ADMIN}><AdminOrders /></ProtectedRoute>}
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
