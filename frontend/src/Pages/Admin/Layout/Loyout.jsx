import React, { useEffect, useState } from 'react'
import { Outlet, useNavigate } from 'react-router-dom'
import TopBar from '../../../Componants/Admin/Loyout/TopBar'
import SideBar from '../../../Componants/Admin/Loyout/SideBar'
import Footer from '../../../Componants/Admin/Loyout/Footer'

export default function Loyout() {
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false)

  useEffect(() => {
    document.body.classList.toggle('admin-sidebar-open', mobileSidebarOpen)
    return () => document.body.classList.remove('admin-sidebar-open')
  }, [mobileSidebarOpen])

  return (
    <div className="admin-body">
      <div className="admin-shell">
        <SideBar
          isMobileSidebarOpen={mobileSidebarOpen}
          onCloseMobileSidebar={() => setMobileSidebarOpen(false)}
        />
        <div
          className={`admin-overlay${mobileSidebarOpen ? ' open' : ''}`}
          id="adminOverlay"
          style={{ display: mobileSidebarOpen ? 'block' : undefined }}
          onClick={() => setMobileSidebarOpen(false)}
        />
        <main className="admin-main">
          <TopBar onOpenMenu={() => setMobileSidebarOpen(true)} />
          <Outlet />
          <Footer />
        </main>
      </div>
    </div>
  )
}
