import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "../pages/User/home/Home";
import Login from "../pages/Login";
import Register from "../pages/Register";
import Cart from "../pages/User/cart/Cart";
import ProductDetail from "../pages/ProductDetail";
import Checkout from "../pages/Checkout";
import Profile from "../pages/Profile";
import ShopPage from "../pages/ShopPage";
import SearchPage from "../pages/SearchPage";
import About from "../pages/About";

import AdminDashboard from "../pages/admin/AdminDashboard";
import ManageBooks from "../pages/admin/ManageBooks";
import ManageOrders from "../pages/admin/ManageOrders";
import ManageUsers from "../pages/admin/ManageUsers";
import DashboardHome from "../pages/admin/DashboardHome";
import ManageCategories from "../pages/admin/ManageCategories";
import ManageGenres from "../pages/admin/ManageGenres";
import ManagePromotions from "../pages/admin/ManagePromotions";
import ManageReviews from "../pages/admin/ManageReviews";
import ManageAuthors    from "../pages/admin/ManageAuthors";
import ManagePublishers from "../pages/admin/ManagePublishers";

import ScrollToTop from "../components/common/ScrollToTop";  // dòng import mới

import AdminRoute from "./AdminRoute";


function AppRouter() {
  return (
    <BrowserRouter>
  <ScrollToTop />   {/* dòng thêm mới, đặt ngay đầu, trước <Routes> */}
  <Routes>
    ...
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/product/:id" element={<ProductDetail />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/shop" element={<ShopPage />} />
        <Route path="/search" element={<SearchPage />} />
        <Route path="/about" element={<About />} />
        {/* ADMIN ROUTES */}
        <Route
          path="/admin"
          element={
            <AdminRoute>
              <AdminDashboard />
            </AdminRoute>
          }
        >
        <Route index element={<DashboardHome />} />
        <Route path="books"      element={<ManageBooks />} />
        <Route path="orders"     element={<ManageOrders />} />
        <Route path="users"      element={<ManageUsers />} />
        <Route path="categories" element={<ManageCategories />} />
        <Route path="genres"     element={<ManageGenres />} />
        <Route path="authors"    element={<ManageAuthors />} />
        <Route path="publishers" element={<ManagePublishers />} />
        <Route path="promotions" element={<ManagePromotions />} />
        <Route path="reviews"    element={<ManageReviews />} />
       </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default AppRouter;
