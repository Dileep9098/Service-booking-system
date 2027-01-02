import React, { useState } from 'react'
import { Bell, ChevronDown, Menu, MessageCircle, Search } from 'lucide-react'
import LanguageSelector from '../../LanguageSelector'
import { useTranslation } from 'react-i18next'

function readCurrentUser() {
  try {
    return JSON.parse(localStorage.getItem('currentUser') || 'null')
  } catch {
    return null
  }
}

export default function TopBar({ onOpenMenu }) {
  const { t } = useTranslation()
  const [query, setQuery] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)
  const user = readCurrentUser()

  const submitSearch = (event) => {
    event.preventDefault()
  }

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('currentUser')
    window.location.href = '/login'
  }

  return (
    <header className="admin-topbar">
      <button
        className="admin-menu-button"
        type="button"
        aria-label="Open admin menu"
        aria-controls="adminSidebar"
        onClick={onOpenMenu}
      >
        <Menu size={20} />
      </button>

      <form className="admin-search" onSubmit={submitSearch}>
        <Search size={17} />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          aria-label="Search dashboard"
          placeholder={t("admin.searchDashboard")}
        />
      </form>

      <div className="admin-top-actions">
        <LanguageSelector compact />
        <button className="admin-icon-button" type="button" aria-label="Messages">
          <MessageCircle size={19} />
        </button>
        <button className="admin-icon-button" type="button" aria-label="Notifications">
          <Bell size={19} />
          <span className="admin-notification-dot" />
        </button>

        <div className="admin-user" onClick={() => setMenuOpen((open) => !open)} role="button" tabIndex={0}>
          <img
            src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=100&q=85"
            alt=""
          />
          <div>
            <strong>{user?.name || 'Admin User'}</strong>
            <span>{user?.role?.name || 'Super Admin'}</span>
          </div>
          <ChevronDown size={16} />
          {menuOpen && (
            <button type="button" className="admin-user-menu" onClick={logout}>
              Logout
            </button>
          )}
        </div>
      </div>
    </header>
  )
}
