import React, { useEffect, useState } from 'react'
import axiosInstance from '../../ApiHandler/axiosInstance'
import Config from '../../Config/Config'

export default function Dashboard() {
    const [bookings, setBookings] = useState([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const loadBookings = async () => {
            try {
                const response = await axiosInstance.get(
                    Config.END_POINT_LIST.GET_ALL_BOOKINGS ||
                    '/api/v1/bookings'
                )
                setBookings(response.data?.data || [])
            } catch (error) {
                console.error('Unable to load dashboard bookings:', error)
                setBookings([])
            } finally {
                setLoading(false)
            }
        }
        loadBookings()
    }, [])

    const confirmedCount = bookings.filter((booking) =>
        ['APPROVED', 'PROVIDER_ASSIGNED', 'PROVIDER_ACCEPTED', 'QUOTATION_APPROVED', 'WORK_IN_PROGRESS', 'CUSTOMER_CONFIRMED']
            .includes(booking.status)
    ).length

    const formatDate = (value) => value
        ? new Intl.DateTimeFormat('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date(value))
        : '-'

    return (
        <>
                        <div class="admin-page-head">
                            <div><span class="admin-kicker">Admin workspace</span><h1>Dashboard overview</h1><p>Monitor bookings, customers, providers and earnings in one place.</p></div>
                            <button class="admin-primary-button" type="button" data-admin-action="new-booking"><i data-lucide="plus"></i>New booking</button>
                        </div>

                        <section class="admin-stats" aria-label="Dashboard statistics">
                            <article class="stat-card" style={{ '--card-color': '#f97316' }}>
                                <div class="stat-card-head">
                                    <span>
                                        <i data-lucide="calendar-check"></i>
                                    </span>
                                    <small>+12%</small>
                                </div>
                                <h2>{loading ? '...' : bookings.length.toLocaleString('en-IN')}</h2>
                                <p>Total bookings</p>
                            </article>
                            <article class="stat-card" style={{ '--card-color': '#2563eb' }}>
                                <div class="stat-card-head">
                                    <span>
                                        <i data-lucide="users"></i>
                                    </span>
                                    <small>+8%</small>
                                </div>
                                <h2>{loading ? '...' : confirmedCount.toLocaleString('en-IN')}</h2>
                                <p>Active customers</p>
                            </article>
                            <article class="stat-card" style={{ '--card-color': '#16a34a' }}>
                                <div class="stat-card-head">
                                    <span>
                                        <i data-lucide="badge-indian-rupee"></i>
                                    </span>
                                    <small>+18%</small>
                                </div>
                                <h2>₹8.42L</h2>
                                <p>Total revenue</p>
                            </article>
                            <article class="stat-card" style={{ '--card-color': '#7c3aed' }}>
                                <div class="stat-card-head">
                                    <span>
                                        <i data-lucide="briefcase-business"></i>
                                    </span>
                                    <small>+5%</small>
                                </div>
                                <h2>348</h2>
                                <p>Verified providers</p>
                            </article>
                        </section>

                        <section class="admin-grid">
                            <article class="admin-panel chart-panel">
                                <div class="panel-head"><div><h2>Earnings overview</h2><span>Revenue performance</span></div><div class="chart-tabs"><button class="active" type="button" data-chart-period="week">Week</button><button type="button" data-chart-period="month">Month</button><button type="button" data-chart-period="year">Year</button></div></div>
                                <div class="chart-area">
                                    <div class="chart-column"><div class="chart-bar" style={{height:"38%"}}></div><span>Mon</span></div>
                                    <div class="chart-column"><div class="chart-bar" style={{height:"55%"}}></div><span>Tue</span></div>
                                    <div class="chart-column"><div class="chart-bar" style={{height:"46%"}}></div><span>Wed</span></div>
                                    <div class="chart-column"><div class="chart-bar" style={{height:"72%"}}></div><span>Thu</span></div>
                                    <div class="chart-column"><div class="chart-bar" style={{height:"63%"}}></div><span>Fri</span></div>
                                    <div class="chart-column"><div class="chart-bar" style={{height:"88%"}}></div><span>Sat</span></div>
                                    <div class="chart-column"><div class="chart-bar" style={{height:"76%"}}></div><span>Sun</span></div>
                                </div>
                            </article>

                            <article class="admin-panel">
                                <div class="panel-head"><div><h2>Recent activity</h2><span>Live platform updates</span></div><button type="button" data-admin-action="view-all">View all</button></div>
                                <div class="activity-list">
                                    <div class="activity-item"><span class="activity-icon"><i data-lucide="calendar-plus"></i></span><div><strong>New deep cleaning booking</strong><span>Priya Sharma • ₹1,499</span></div><time>2m</time></div>
                                    <div class="activity-item"><span class="activity-icon"><i data-lucide="user-plus"></i></span><div><strong>New provider joined</strong><span>Arjun Kumar • AC specialist</span></div><time>18m</time></div>
                                    <div class="activity-item"><span class="activity-icon"><i data-lucide="circle-check"></i></span><div><strong>Payment received</strong><span>Booking #LN-24018 • ₹536</span></div><time>42m</time></div>
                                    <div class="activity-item"><span class="activity-icon"><i data-lucide="star"></i></span><div><strong>New 5-star review</strong><span>Salon at home service</span></div><time>1h</time></div>
                                </div>
                            </article>
                        </section>

                        <section class="admin-panel admin-table-panel">
                            <div class="panel-head"><div><h2>Recent bookings</h2><span>Latest customer appointments</span></div><button class="admin-secondary-button" type="button" data-admin-action="export"><i data-lucide="download"></i>Export</button></div>
                            <div class="admin-table-wrap">
                                <table class="admin-table">
                                    <thead><tr><th>Customer</th><th>Service</th><th>Date & time</th><th>Provider</th><th>Amount</th><th>Status</th><th></th></tr></thead>
                                    <tbody>
                                        {loading ? (
                                            <tr><td colSpan="7">Loading bookings...</td></tr>
                                        ) : bookings.length === 0 ? (
                                            <tr><td colSpan="7">No bookings found.</td></tr>
                                        ) : bookings.slice(0, 8).map((booking) => (
                                            <tr key={booking._id}>
                                                <td>
                                                    <div className="customer-cell">
                                                        <div>
                                                            <strong>{booking.snapshot?.customerName || 'Customer'}</strong>
                                                            <span>{booking.snapshot?.customerPhone || '-'}</span>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td>{booking.snapshot?.serviceName || booking.service?.name || '-'}</td>
                                                <td>{formatDate(booking.preferredVisitAt)}</td>
                                                <td>{booking.assignedProviderName || '-'}</td>
                                                <td>{booking.snapshot?.initialEstimatePaise != null
                                                    ? `₹${(booking.snapshot.initialEstimatePaise / 100).toLocaleString('en-IN')}`
                                                    : '-'}</td>
                                                <td>
                                                    <span className={`admin-status ${String(booking.status).includes('COMPLETED') || String(booking.status).includes('CONFIRMED') ? 'completed' : String(booking.status).includes('APPROVED') ? 'confirmed' : 'pending'}`}>
                                                        {booking.status?.replaceAll('_', ' ') || '-'}
                                                    </span>
                                                </td>
                                                <td><button className="admin-table-action" type="button" aria-label="View booking"><i data-lucide="chevron-right"></i></button></td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </section>
        </>
    )
}
