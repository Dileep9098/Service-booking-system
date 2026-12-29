import React, { useEffect, useState } from 'react'
import { NavLink } from 'react-router-dom'
import {
  BadgeIndianRupee,
  BriefcaseBusiness,
  CalendarDays,
  ChevronDown,
  CircleUserRound,
  Headphones,
  Home,
  LayoutDashboard,
  MessageSquareText,
  Settings,
  ShieldCheck,
  Users,
  Wrench
} from 'lucide-react'
import axiosInstance from '../../../ApiHandler/axiosInstance'
import Config from '../../../Config/Config'

const workspaceMenu = [
  { to: '/admin-dashboard', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/bookings', label: 'Bookings', icon: CalendarDays },
  { to: '/admin/customers', label: 'Customers', icon: Users },
  { to: '/admin/providers', label: 'Providers', icon: BriefcaseBusiness },
  { to: '/admin/services', label: 'Services', icon: Wrench }
]

const managementMenu = [
  { to: '/admin/payments', label: 'Payments', icon: BadgeIndianRupee },
  { to: '/admin/reviews', label: 'Reviews', icon: MessageSquareText },
  {
    to: '/admin/user-management',
    label: 'User Management',
    icon: CircleUserRound,
    submenus: [
      { label: 'Users', name: 'users' },
      { label: 'Roles', name: 'roles' },
      { label: 'Permissions', name: 'permissions' }
    ]
  },
  { to: '/admin/settings', label: 'Settings', icon: Settings }
]

const iconMap = {
  dashboard: LayoutDashboard,
  bookings: CalendarDays,
  customer: Users,
  customers: Users,
  provider: BriefcaseBusiness,
  providers: BriefcaseBusiness,
  service: Wrench,
  services: Wrench,
  payment: BadgeIndianRupee,
  payments: BadgeIndianRupee,
  review: MessageSquareText,
  reviews: MessageSquareText,
  settings: Settings,
  role: ShieldCheck,
  roles: ShieldCheck,
  permission: ShieldCheck,
  permissions: ShieldCheck,
  user: CircleUserRound,
  users: CircleUserRound
}

const routeMap = {
  dashboard: '/admin-dashboard',
  bookings: '/admin/bookings',
  booking: '/admin/bookings',
  customer: '/admin/customers',
  customers: '/admin/customers',
  provider: '/admin/providers',
  providers: '/admin/providers',
  service: '/admin/services',
  services: '/admin/services',
  payment: '/admin/payments',
  payments: '/admin/payments',
  review: '/admin/reviews',
  reviews: '/admin/reviews',
  role: '/admin/user-management/roles',
  roles: '/admin/user-management/roles',
  permission: '/admin/user-management/permissions',
  permissions: '/admin/user-management/permissions',
  user: '/admin/user-management/users',
  users: '/admin/user-management/users'
}

export default function SideBar({ isMobileSidebarOpen = false, onCloseMobileSidebar }) {
  const [permissionMenu, setPermissionMenu] = useState(null)
  const [openModule, setOpenModule] = useState(null)

  useEffect(() => {
    const loadPermissions = async () => {
      try {
        let currentUser = null
        try {
          currentUser = JSON.parse(localStorage.getItem('currentUser') || 'null')
        } catch {
          currentUser = null
        }

        const roleName = currentUser?.role?.name?.toLowerCase() || ''
        if (roleName === 'super admin' || currentUser?.role?.isAdmin) {
          setPermissionMenu(null)
          return
        }

        const roleId = currentUser?.role?._id || currentUser?.role
        if (!roleId) return

        const response = await axiosInstance.get(
          `${Config.END_POINT_LIST.GET_SINGLE_ROLE_PERMISSION}?roleId=${roleId}`,
          { withCredentials: true }
        )
        const rolePermissions = response.data?.data?.[0]?.permissions ||
          response.data?.data?.permissions ||
          []
        setPermissionMenu(Array.isArray(rolePermissions) ? rolePermissions : [])
      } catch (error) {
        console.error('Unable to load sidebar permissions:', error)
        setPermissionMenu([])
      }
    }

    loadPermissions()
  }, [])

  const hasPermissionMenu = permissionMenu !== null
  const dynamicMenu = hasPermissionMenu
    ? permissionMenu.map((module) => ({
        id: module._id || module.module,
        label: module.moduleLabel || module.label || module.module,
        module: module.module,
        icon: iconMap[module.module?.toLowerCase()] || LayoutDashboard,
        submenus: (module.submenus || []).map((submenu) => ({
          name: submenu.name,
          label: submenu.label
        }))
      }))
    : null

  const renderPermissionMenu = (items) => items.map((item) => {
    const Icon = item.icon
    const isModuleOpen = openModule === item.id
    const parentRoute = routeMap[item.module?.toLowerCase()] || '/admin-dashboard'

    if (!item.submenus.length) {
      return (
        <NavLink
          key={item.id}
          to={parentRoute}
          end
          className={({ isActive }) => (isActive ? 'active' : '')}
          data-admin-nav
          onClick={onCloseMobileSidebar}
        >
          <Icon size={18} />
          {item.label}
        </NavLink>
      )
    }

    return (
      <div className={`admin-nav-dropdown${isModuleOpen ? ' open' : ''}`} key={item.id}>
        <button
          type="button"
          className="admin-nav-dropdown-toggle"
          onClick={() => setOpenModule((current) => current === item.id ? null : item.id)}
          aria-expanded={isModuleOpen}
        >
          <span><Icon size={18} /> {item.label}</span>
          <ChevronDown size={16} />
        </button>
        {isModuleOpen && (
          <div className="admin-nav-submenu">
            {item.submenus.map((submenu) => {
              const subRoute = `${parentRoute}/${submenu.name}`
              return (
                <div key={submenu.name || submenu.label}>
                  <NavLink
                    to={subRoute}
                    className={({ isActive }) => (isActive ? 'active' : '')}
                    onClick={onCloseMobileSidebar}
                  >
                    {submenu.label}
                  </NavLink>
                </div>
              )
            })}
          </div>
        )}
      </div>
    )
  })

  const renderStaticMenu = (items) => items.map((item) => {
    const Icon = item.icon
    if (item.submenus?.length) {
      const isOpen = openModule === item.to
      return (
        <div className={`admin-nav-dropdown${isOpen ? ' open' : ''}`} key={item.to}>
          <button
            type="button"
            className="admin-nav-dropdown-toggle"
            onClick={() => setOpenModule((current) => current === item.to ? null : item.to)}
            aria-expanded={isOpen}
          >
            <span><Icon size={18} /> {item.label}</span>
            <ChevronDown size={16} />
          </button>
          {isOpen && (
            <div className="admin-nav-submenu">
              {item.submenus.map((submenu) => (
                <NavLink
                  key={submenu.name}
                  to={`${item.to}/${submenu.name}`}
                  className={({ isActive }) => (isActive ? 'active' : '')}
                  onClick={onCloseMobileSidebar}
                >
                  {submenu.label}
                </NavLink>
              ))}
            </div>
          )}
        </div>
      )
    }

    return (
      <NavLink
        key={item.to}
        to={item.to}
        end={item.end}
        className={({ isActive }) => (isActive ? 'active' : '')}
        data-admin-nav
        onClick={onCloseMobileSidebar}
      >
        <Icon size={18} />
        {item.label}
      </NavLink>
    )
  })
  const renderMenu = (items) => items.map(({ to, label, icon: Icon, count, end }) => (
    <NavLink
      key={to}
      to={to}
      end={end}
      className={({ isActive }) => (isActive ? 'active' : '')}
      data-admin-nav
      onClick={onCloseMobileSidebar}
    >
      <Icon size={18} />
      {label}
      {count !== undefined && <span className="nav-count">{count}</span>}
    </NavLink>
  ))

  return (
    <aside
      className={`admin-sidebar${isMobileSidebarOpen ? ' open' : ''}`}
      id="adminSidebar"
    >
      <NavLink className="admin-brand" to="/admin-dashboard">
        <span className="admin-brand-mark"><Home size={20} /></span>
        <span>Local<span>Nest</span></span>
      </NavLink>

      <span className="admin-nav-label">Workspace</span>
      <nav className="admin-nav">
        {dynamicMenu ? renderPermissionMenu(dynamicMenu) : renderStaticMenu(workspaceMenu)}
      </nav>

      <span className="admin-nav-label" style={{ marginTop: 22 }}>Management</span>
      <nav className="admin-nav">
        {dynamicMenu
          ? null
          : renderStaticMenu(managementMenu)}
      </nav>

      <div className="admin-sidebar-bottom">
        <div className="admin-help-card">
          <span>Need help?</span>
          <strong>Admin support is available</strong>
          <a href="tel:+919876543210"><Headphones size={16} /> Contact support</a>
        </div>
      </div>
    </aside>
  )
}
