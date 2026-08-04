import { Routes, Route } from "react-router-dom";
import MainLayout from "./components/layout/MainLayout.jsx";
import ProtectedRoute from "./routes/ProtectedRoute.jsx";

import Home from "./pages/public/Home.jsx";
import About from "./pages/public/About.jsx";
import Hotels from "./pages/public/Hotels.jsx";
import HotelDetails from "./pages/public/HotelDetails.jsx";
import Rooms from "./pages/public/Rooms.jsx";
import RoomDetails from "./pages/public/RoomDetails.jsx";
import Gallery from "./pages/public/Gallery.jsx";
import Restaurant from "./pages/public/Restaurant.jsx";
import Contact from "./pages/public/Contact.jsx";
import Login from "./pages/public/Login.jsx";
import Register from "./pages/public/Register.jsx";
import ForgotPassword from "./pages/public/ForgotPassword.jsx";
import ResetPassword from "./pages/public/ResetPassword.jsx";
import NotFound from "./pages/public/NotFound.jsx";

import DashboardOverview from "./pages/customer/DashboardOverview.jsx";
import BookRoom from "./pages/customer/BookRoom.jsx";
import MyBookings from "./pages/customer/MyBookings.jsx";
import BookingDetails from "./pages/customer/BookingDetails.jsx";
import PayBooking from "./pages/customer/PayBooking.jsx";

import RoleRoute from "./routes/RoleRoute.jsx";
import AdminLayout from "./components/admin/AdminLayout.jsx";
import AdminDashboardOverview from "./pages/admin/DashboardOverview.jsx";
import AdminHotels from "./pages/admin/Hotels.jsx";
import AdminRooms from "./pages/admin/Rooms.jsx";
import AdminBookings from "./pages/admin/Bookings.jsx";
import AdminPayments from "./pages/admin/Payments.jsx";
import AdminCustomers from "./pages/admin/Customers.jsx";
import AdminEmployees from "./pages/admin/Employees.jsx";
import AdminReviews from "./pages/admin/Reviews.jsx";

export default function App() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        {/* --- Public --- */}
        <Route index element={<Home />} />
        <Route path="about" element={<About />} />
        <Route path="hotels" element={<Hotels />} />
        <Route path="hotels/:id" element={<HotelDetails />} />
        <Route path="rooms" element={<Rooms />} />
        <Route path="rooms/:id" element={<RoomDetails />} />
        <Route path="gallery" element={<Gallery />} />
        <Route path="restaurant" element={<Restaurant />} />
        <Route path="contact" element={<Contact />} />
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Register />} />
        <Route path="forgot-password" element={<ForgotPassword />} />
        <Route path="reset-password" element={<ResetPassword />} />

        {/* --- Customer (protected) --- */}
        <Route element={<ProtectedRoute />}>
          <Route path="dashboard" element={<DashboardOverview />} />
          <Route path="dashboard/bookings" element={<MyBookings />} />
          <Route path="dashboard/bookings/:id" element={<BookingDetails />} />
          <Route path="dashboard/bookings/:id/pay" element={<PayBooking />} />
          <Route path="book/:roomId" element={<BookRoom />} />
        </Route>

        {/* --- 404 --- */}
        <Route path="*" element={<NotFound />} />
      </Route>

      {/* Admin console — its own AdminLayout (sidebar, not navbar/footer),
          guarded to staff who run the business, not just any logged-in guest. */}
      <Route element={<RoleRoute allow={["ADMIN", "MANAGER"]} />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminDashboardOverview />} />
          <Route path="hotels" element={<AdminHotels />} />
          <Route path="rooms" element={<AdminRooms />} />
          <Route path="bookings" element={<AdminBookings />} />
          <Route path="payments" element={<AdminPayments />} />
          <Route path="customers" element={<AdminCustomers />} />
          <Route element={<RoleRoute allow={["ADMIN"]} />}>
            <Route path="employees" element={<AdminEmployees />} />
            <Route path="reviews" element={<AdminReviews />} />
          </Route>
        </Route>
      </Route>
    </Routes>
  );
}
