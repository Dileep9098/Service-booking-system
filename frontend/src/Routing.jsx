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


export default function Routing() {
  


  return (
    <>
      <BrowserRouter>
        <Routes>
          {/* <Route path="/" element={<LandingPage />} /> */}
          <Route path="/login" element={<Login/>} />
          <Route path="/sign-up" element={<SignUp/>} />
          <Route path="/"element={ <Loyout />} >
            
         
            <Route path="/" element={<Home />} />

          </Route>

          <Route
            path="/admin"
            element={<ProtectedRoute><AdminLayout /></ProtectedRoute>}
          >
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="user-management/users" element={<CreateUser />} />
            <Route path="user-management/roles" element={<RoleManagement />} />
            <Route path="user-management/permissions" element={<PermissionManage />} />
            <Route path="*" element={<Dashboard />} />
          </Route>
          <Route
            path="/admin-dashboard"
            element={<ProtectedRoute><AdminLayout /></ProtectedRoute>}
          >
            <Route index element={<Dashboard />} />
          </Route>
         
          {/* <Route path="/customer-cart" element={<CustomerCart />} /> */}

        </Routes>
      </BrowserRouter>
    
      
  

      {/* <Toaster position='top-center' richColors /> */}

    </>
  )
}
