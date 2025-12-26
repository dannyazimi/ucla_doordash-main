// src/App.jsx
import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";
import MenuPage from "./pages/MenuPage/MenuPage.jsx";
import ProfilePage from "./pages/Profile/ProfilePage.jsx";
import BusinessProfilePage from "./pages/BusinessProfile/BusinessProfile.jsx";
import ProductPage from "./pages/ProductPage.jsx";
import LoginPage from "./pages/LoginPage/LoginPage.jsx";
import SignupPage from "./pages/SignupPage/SignupPage.jsx";
import CartPage from "./pages/Cart/Page";
import SuccessPage from "./pages/Success/page";
import OrderPage from "./pages/OrdersPage/OrdersPage";
import OrderDetailPage from "./pages/OrderDetailPage/OrderDetailPage";

// Protected Route component
const ProtectedRoute = ({ children }) => {
  const { user } = useAuth();
  if (!user) {
    return <Navigate to="/login" />;
  }
  return children;
};

// Restaurant Owner Route component
const RestaurantOwnerRoute = ({ children }) => {
  const { user } = useAuth();
  if (!user || user.role !== "restaurant_owner") {
    return <Navigate to="/" />;
  }
  return children;
};

// Normal User Route component
const NormalUserRoute = ({ children }) => {
  const { user } = useAuth();
  if (!user) {
    return <Navigate to="/login" />;
  }
  if (user.role === "restaurant_owner") {
    return <Navigate to="/business-profile" />;
  }
  return children;
};

export default function App() {
  const { user } = useAuth();

  // Redirect restaurant owners to business profile if they try to access other routes
  if (user?.role === "restaurant_owner") {
    return (
      <Routes>
        <Route path="/business-profile" element={<BusinessProfilePage />} />
        <Route path="*" element={<Navigate to="/business-profile" replace />} />
      </Routes>
    );
  }

  return (
    <ThemeProvider>
      <Routes>
        <Route path="/" element={<MenuPage />} />
        <Route
          path="/profile"
          element={
            <NormalUserRoute>
              <ProfilePage />
            </NormalUserRoute>
          }
        />
        <Route
          path="/business-profile"
          element={
            <RestaurantOwnerRoute>
              <BusinessProfilePage />
            </RestaurantOwnerRoute>
          }
        />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route
          path="/cart"
          element={
            <NormalUserRoute>
              <CartPage />
            </NormalUserRoute>
          }
        />
        <Route
          path="/success"
          element={
            <NormalUserRoute>
              <SuccessPage />
            </NormalUserRoute>
          }
        />
        <Route
          path="/orders"
          element={
            <NormalUserRoute>
              <OrderPage />
            </NormalUserRoute>
          }
        />
        <Route
          path="/orders/:id"
          element={
            <NormalUserRoute>
              <OrderDetailPage />
            </NormalUserRoute>
          }
        />
      </Routes>
    </ThemeProvider>
  );
}
