import React from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Loyout from './Componants/Loyout/Loyouts'
import Home from './Pages/Home/Home'
import Login from './Pages/Profile/Login'
import SignUp from './Pages/Profile/SignUp'
import Dashboard from './Pages/Admin/Dashboard'
import ProtectedRoute from './ProtectedRoute/ProtectedRoute'
import AdminLayout from './Pages/Admin/Layout/Loyout'
import CreateUser from './Pages/Admin/UserManagement/CreateUser'
import RoleManagement from './Pages/Admin/UserManagement/RoleManagement'
import PermissionManage from './Pages/Admin/UserManagement/PermissionManage'
import CreateUserRolePermission from './Pages/SuperAdmin/CreateUserRolePermission'
import BookingsPage from './Pages/Admin/Bookings/BookingsPage'
import ProvidersPage from './Pages/Admin/Providers/ProvidersPage'
import ServicesPage from './Pages/Admin/Services/ServicesPage'
import BannersPage from './Pages/Admin/Banners/BannersPage'
import LocationModal from './Componants/Loyout/LocationModal'
import BookingTracking from './Pages/Home/BookingTracking'
import ProviderDashboard from './Pages/Provider/ProviderDashboard'
import ProviderRegister from './Pages/Provider/ProviderRegister'


export default function Routing() {



  return (
    <>
      <BrowserRouter>
        <Routes>
          {/* <Route path="/" element={<LandingPage />} /> */}
          <Route path="/login" element={<Login />} />
          <Route path="/sign-up" element={<SignUp />} />
          <Route path="/provider/register" element={<ProviderRegister />} />
          <Route path="/provider/dashboard" element={<ProtectedRoute><ProviderDashboard /></ProtectedRoute>} />
          <Route path="/" element={<Loyout />} >
              <Route path="/" element={<Home />} />
              <Route path="track-booking" element={<BookingTracking />} />
            
          </Route>

          <Route
            path="/admin"
            element={<ProtectedRoute><AdminLayout /></ProtectedRoute>}
          >
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="bookings" element={<BookingsPage />} />
            <Route path="providers" element={<ProvidersPage />} />
            <Route path="services" element={<ServicesPage />} />
            <Route path="banners" element={<BannersPage />} />
            <Route path="user-management/users" element={<CreateUserRolePermission />} />
            <Route path="user-management/roles" element={<RoleManagement />} />
            <Route path="user-management/permissions" element={<PermissionManage />} />
            <Route path="*" element={<Dashboard />} />
          </Route>

          <Route
            path="/"
            element={<ProtectedRoute><AdminLayout /></ProtectedRoute>}
          >
            <Route path="admin-dashboard" element={<Dashboard />} />
          </Route>

          {/* <Route path="/customer-cart" element={<CustomerCart />} /> */}

        </Routes>

      </BrowserRouter>




      {/* <Toaster position='top-center' richColors /> */}

    </>
  )
}
