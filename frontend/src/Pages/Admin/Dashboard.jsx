import React, { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  BadgeCheck,
  CalendarCheck,
  ChevronRight,
  CircleAlert,
  IndianRupee,
  Plus,
  RefreshCw,
  Users,
  Wrench
} from 'lucide-react'
import axiosInstance from '../../ApiHandler/axiosInstance'
import Config from '../../Config/Config'

function readCurrentUser() {
  try {
    return JSON.parse(localStorage.getItem('currentUser') || 'null')
  } catch {
    return null
  }
}

const formatStatus = (value = '') =>
  value.toLowerCase().split('_').map((word) => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')

export default function Dashboard() {
  const navigate = useNavigate()
  const [bookings, setBookings] = useState([])
  const [providers, setProviders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const currentUser = readCurrentUser()
  const roleName = typeof currentUser?.role === 'string'
    ? currentUser.role
    : (currentUser?.role?.name || 'Admin')

  const loadDashboard = async () => {
    setLoading(true)
    setError('')
    try {
      const [bookingResponse, providerResponse] = await Promise.all([
        axiosInstance.get(Config.END_POINT_LIST.GET_ALL_BOOKINGS, { withCredentials: true }),
        axiosInstance.get(Config.END_POINT_LIST.GET_PROVIDERS, { withCredentials: true })
      ])
      setBookings(bookingResponse.data?.data || [])
      setProviders(providerResponse.data?.data || [])
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to load dashboard data.')
      setBookings([])
      setProviders([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadDashboard()
  }, [])

  const stats = useMemo(() => {
    const pending = bookings.filter((booking) =>
      ['PENDING_ADMIN_REVIEW', 'APPROVED', 'READY_FOR_ASSIGNMENT'].includes(booking.status)
    ).length
    const active = bookings.filter((booking) =>
      ['PROVIDER_ASSIGNED', 'PROVIDER_ACCEPTED', 'VISIT_SCHEDULED', 'ON_THE_WAY',
        'INSPECTION_SCHEDULED', 'INSPECTION_COMPLETED', 'AWAITING_APPROVAL',
        'WORK_SCHEDULED', 'WORK_IN_PROGRESS'].includes(booking.status)
    ).length
    const completed = bookings.filter((booking) =>
      ['WORK_COMPLETED', 'CUSTOMER_CONFIRMED'].includes(booking.status)
    ).length
    const verifiedProviders = providers.filter((provider) =>
      provider.verificationStatus === 'VERIFIED' && provider.isActive !== false
    ).length
    return { pending, active, completed, verifiedProviders }
  }, [bookings, providers])

  const formatDate = (value) => value
    ? new Intl.DateTimeFormat('en-IN', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit'
    }).format(new Date(value))
    : '-'

  const statusClass = (value) => {
    const normalized = String(value || '').toLowerCase()
    if (normalized.includes('completed') || normalized.includes('confirmed') || normalized === 'provider_accepted') return 'completed'
    if (normalized.includes('approved') || normalized.includes('work') || normalized.includes('inspection')) return 'confirmed'
    if (normalized.includes('cancelled') || normalized.includes('rejected') || normalized.includes('disputed')) return 'pending'
    return 'pending'
  }

  return (
    <>
      <div className="admin-page-head">
        <div>
          <span className="admin-kicker">{roleName} workspace</span>
          <h1>Damoh operations dashboard</h1>
          <p>Review bookings, providers, inspections, payments and service progress.</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="admin-secondary-button" type="button" onClick={loadDashboard} disabled={loading}>
            <RefreshCw size={16} /> Refresh
          </button>
          <button className="admin-primary-button" type="button" onClick={() => navigate('/admin/bookings')}>
            <Plus size={16} /> Manage bookings
          </button>
        </div>
      </div>

      {error && (
        <div className="operations-error" style={{ marginBottom: 16 }}>
          <CircleAlert size={16} /> {error}
        </div>
      )}

      <section className="admin-stats" aria-label="Damoh dashboard statistics">
        <article className="stat-card" style={{ '--card-color': '#f97316' }}>
          <div className="stat-card-head"><span><CalendarCheck size={18} /></span></div>
          <h2>{loading ? '...' : bookings.length.toLocaleString('en-IN')}</h2>
          <p>Total bookings</p>
        </article>
        <article className="stat-card" style={{ '--card-color': '#2563eb' }}>
          <div className="stat-card-head"><span><CircleAlert size={18} /></span></div>
          <h2>{loading ? '...' : stats.pending.toLocaleString('en-IN')}</h2>
          <p>Pending admin review</p>
        </article>
        <article className="stat-card" style={{ '--card-color': '#7c3aed' }}>
          <div className="stat-card-head"><span><Wrench size={18} /></span></div>
          <h2>{loading ? '...' : stats.active.toLocaleString('en-IN')}</h2>
          <p>Active work</p>
        </article>
        <article className="stat-card" style={{ '--card-color': '#16a34a' }}>
          <div className="stat-card-head"><span><BadgeCheck size={18} /></span></div>
          <h2>{loading ? '...' : stats.verifiedProviders.toLocaleString('en-IN')}</h2>
          <p>Active verified providers</p>
        </article>
      </section>

      <section className="admin-grid">
        <article className="admin-panel chart-panel">
          <div className="panel-head">
            <div><h2>Booking pipeline</h2><span>Current operational workload</span></div>
          </div>
          <div className="admin-pipeline">
            {[
              ['Pending review', stats.pending, '#f97316'],
              ['Work in progress', stats.active, '#2563eb'],
              ['Completed', stats.completed, '#16a34a'],
              ['Verified providers', stats.verifiedProviders, '#7c3aed']
            ].map(([label, value, color]) => {
              const maximum = Math.max(bookings.length, providers.length, 1)
              const width = Math.min(100, (value / maximum) * 100)
              return (
                <div className="admin-pipeline-row" key={label}>
                  <div><span>{label}</span><strong>{loading ? '...' : value}</strong></div>
                  <div className="admin-pipeline-track">
                    <span style={{ width: `${loading ? 0 : width}%`, background: color }} />
                  </div>
                </div>
              )
            })}
          </div>
        </article>

        <article className="admin-panel">
          <div className="panel-head">
            <div><h2>Operations summary</h2><span>Booking and payment state</span></div>
          </div>
          <div className="activity-list">
            <div className="activity-item">
              <span className="activity-icon"><CalendarCheck size={17} /></span>
              <div><strong>{bookings.filter((booking) => booking.bookingType === 'INSPECTION').length} inspections</strong><span>Quotation-based requests</span></div>
            </div>
            <div className="activity-item">
              <span className="activity-icon"><IndianRupee size={17} /></span>
              <div><strong>{bookings.filter((booking) => booking.paymentStatus === 'PAID').length} paid</strong><span>Customer payments recorded</span></div>
            </div>
            <div className="activity-item">
              <span className="activity-icon"><Users size={17} /></span>
              <div><strong>{providers.filter((provider) => provider.verificationStatus === 'PENDING').length} pending providers</strong><span>Awaiting verification</span></div>
            </div>
            <div className="activity-item">
              <span className="activity-icon"><CircleAlert size={17} /></span>
              <div><strong>{bookings.filter((booking) => ['CANCELLED', 'DISPUTED'].includes(booking.status)).length} exceptions</strong><span>Cancellations and disputes</span></div>
            </div>
          </div>
        </article>
      </section>

      <section className="admin-panel admin-table-panel">
        <div className="panel-head">
          <div><h2>Recent bookings</h2><span>Latest customer requests</span></div>
          <button className="admin-secondary-button" type="button" onClick={() => navigate('/admin/bookings')}>
            View all <ChevronRight size={15} />
          </button>
        </div>
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr><th>Customer</th><th>Type</th><th>Service</th><th>Preferred visit</th><th>Payment</th><th>Status</th><th /></tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="7">Loading bookings...</td></tr>
              ) : bookings.length === 0 ? (
                <tr><td colSpan="7">No booking requests found.</td></tr>
              ) : bookings.slice(0, 8).map((booking) => (
                <tr key={booking._id}>
                  <td>
                    <div className="customer-cell">
                      <div>
                        <strong>{booking.snapshot?.customerName || booking.guestName || 'Customer'}</strong>
                        <span>{booking.snapshot?.customerPhone || booking.guestPhone || '-'}</span>
                      </div>
                    </div>
                  </td>
                  <td>{booking.bookingType === 'INSPECTION' ? 'Inspection' : 'Direct'}</td>
                  <td>{booking.snapshot?.serviceName || booking.service?.name || '-'}</td>
                  <td>{formatDate(booking.preferredVisitAt)}</td>
                  <td>{formatStatus(booking.paymentStatus || 'UNPAID')}</td>
                  <td><span className={`admin-status ${statusClass(booking.status)}`}>{formatStatus(booking.status)}</span></td>
                  <td>
                    <button className="admin-table-action" type="button" aria-label="Open booking" onClick={() => navigate('/admin/bookings')}>
                      <ChevronRight size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  )
}
