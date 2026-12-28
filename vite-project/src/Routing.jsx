import React from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Loyout from './Componants/Loyout/Loyouts'
import Home from './Pages/Home/Home'



export default function Routing() {
  


  return (
    <>
      <BrowserRouter>
        <Routes>
          {/* <Route path="/" element={<LandingPage />} /> */}
          {/* <Route path="/login" element={<Login />} /> */}
          
          <Route path="/"element={ <Loyout />} >
            
         
            <Route path="/" element={<Home />} />


         

          </Route>
         
          {/* <Route path="/customer-cart" element={<CustomerCart />} /> */}

        </Routes>
      </BrowserRouter>
    
      
  

      {/* <Toaster position='top-center' richColors /> */}

    </>
  )
}
