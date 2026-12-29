import React from 'react'

export default function Footer() {
  return (
    <footer className="admin-footer">
      <span>© {new Date().getFullYear()} LocalNest</span>
      <div>
        <a href="/help">Help</a>
        <a href="/terms">Terms</a>
        <a href="/privacy">Privacy</a>
      </div>
    </footer>
  )
}
