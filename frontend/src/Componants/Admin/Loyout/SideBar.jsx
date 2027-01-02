import React, { useEffect, useState } from 'react'
import { NavLink } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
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
  X,
  Users,
  Wrench
} from 'lucide-react'
import { fetchSidebar } from '../../../Store/feature/sidebar/sidebarSlice'
import { useTranslation } from 'react-i18next'

const workspaceMenu = [
  { to: '/admin-dashboard', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/bookings', label: 'Bookings', icon: CalendarDays },
  { to: '/admin/customers', label: 'Customers', icon: Users },
  { to: '/admin/providers', label: 'Providers', icon: BriefcaseBusiness },
  { to: '/admin/services', label: 'Services', icon: Wrench },
  { to: '/admin/banners', label: 'Banners', icon: Settings }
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
  banner: '/admin/banners',
  dashboard: '/admin-dashboard',
  bookings: '/admin/bookings',
  booking: '/admin/bookings',
  customer: '/admin/customers',
  customers: '/admin/customers',
  provider: '/admin/providers',
  providers: '/admin/providers',
  service: '/admin/services',
  services: '/admin/services',
  'services-management': '/admin/services',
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

function MenuIcon({ icon, fallback: Fallback, size = 18 }) {
  if (typeof icon === 'string' && icon.trim()) {
    return <i className={icon} style={{ width: size, fontSize: size - 2, textAlign: 'center' }} aria-hidden="true" />
  }

  const Icon = Fallback || LayoutDashboard
  return <Icon size={size} />
}

export default function SideBar({ isMobileSidebarOpen = false, onCloseMobileSidebar }) {
  const { t } = useTranslation()
  const [permissionMenu, setPermissionMenu] = useState(null)
  const [openModule, setOpenModule] = useState(null)
  const dispatch = useDispatch()
  const sidebarMenu = useSelector((state) => state.sidebar?.list || [])

  useEffect(() => {
    let currentUser = null
    try {
      currentUser = JSON.parse(localStorage.getItem('currentUser') || 'null')
    } catch {
      currentUser = null
    }

    const roleName = String(
      typeof currentUser?.role === 'string'
        ? currentUser.role
        : (currentUser?.role?.name || '')
    ).toLowerCase()
    const isSuperAdmin = roleName === 'Super Admin' || roleName === 'superadmin'

    if (isSuperAdmin) {
      setPermissionMenu(null)
      return
    }

    setPermissionMenu([])
    dispatch(fetchSidebar())
  }, [dispatch])

  useEffect(() => {
    let currentUser = null
    try {
      currentUser = JSON.parse(localStorage.getItem('currentUser') || 'null')
    } catch {
      currentUser = null
    }

    const roleName = String(
      typeof currentUser?.role === 'string'
        ? currentUser.role
        : (currentUser?.role?.name || '')
    ).toLowerCase()

    if (roleName === 'super admin' || roleName === 'superadmin') {
      setPermissionMenu(null)
      return
    }

    setPermissionMenu(Array.isArray(sidebarMenu) ? sidebarMenu : [])
  }, [sidebarMenu])

  const hasPermissionMenu = permissionMenu !== null
  const dynamicMenu = hasPermissionMenu
    ? permissionMenu.map((module) => ({
      id: module._id || module.module,
      label: module.moduleLabel || module.label || module.module,
      module: module.module,
      icon: iconMap[module.module?.toLowerCase()] || LayoutDashboard,
      iconClass: module.icon,
      submenus: (module.submenus || []).map((submenu) => ({
        name: submenu.name,
        label: submenu.label
      }))
    }))
    : null

  const renderPermissionMenu = (items) => items.map((item) => {
    const Icon = item.icon
    const isModuleOpen = openModule === item.id
    const parentRoute = routeMap[item.module?.toLowerCase()] 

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
          <MenuIcon icon={item.iconClass} fallback={Icon} />
          {t(`sidebar.${String(item.module || item.label).toLowerCase().replaceAll(" ", "")}`, { defaultValue: item.label })}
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
          <span><i className={`${item.icon || ''}`} />{t(`sidebar.${String(item.module || item.label).toLowerCase().replaceAll(" ", "")}`, { defaultValue: item.label })}</span>
          <ChevronDown size={16} />
        </button>
        {isModuleOpen && (
          <div className="admin-nav-submenu">
            {item.submenus.map((submenu) => {
              const subRoute = `${submenu.name}`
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
            <span><MenuIcon icon={item.iconClass} fallback={Icon} /> {t(`sidebar.${item.label.toLowerCase().replaceAll(" ", "")}`, { defaultValue: item.label })}</span>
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
                  {t(`sidebar.${submenu.label.toLowerCase().replaceAll(" ", "")}`, { defaultValue: submenu.label })}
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
        {t(`sidebar.${item.label.toLowerCase().replaceAll(" ", "")}`, { defaultValue: item.label })}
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
      <button
        type="button"
        className="admin-sidebar-close"
        onClick={onCloseMobileSidebar}
        aria-label={t("sidebar.closeNavigation")}
      >
        <X size={20} />
      </button>
      <NavLink className="admin-brand" to="/admin-dashboard">
        <span className="admin-brand-mark"><Home size={20} /></span>
        <span>Damoh <span>Home Services</span></span>
      </NavLink>

      <span className="admin-nav-label">{t("sidebar.workspace")}</span>
      <nav className="admin-nav">
        {dynamicMenu ? renderPermissionMenu(dynamicMenu) : renderStaticMenu(workspaceMenu)}
      </nav>

      <span className="admin-nav-label" style={{ marginTop: 22 }}>{t("sidebar.management")}</span>
      <nav className="admin-nav">
        {dynamicMenu
          ? null
          : renderStaticMenu(managementMenu)}
      </nav>

      <div className="admin-sidebar-bottom">
        <div className="admin-help-card">
          <span>{t("sidebar.needHelp")}</span>
          <strong>{t("sidebar.supportAvailable")}</strong>
          <a href="tel:+919876543210"><Headphones size={16} /> {t("sidebar.contactSupport")}</a>
        </div>
      </div>
    </aside>
  )
}
