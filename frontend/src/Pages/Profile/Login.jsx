import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import axiosInstance from '../../ApiHandler/axiosInstance'
import Config from '../../Config/Config'

export default function Login() {
    const navigate = useNavigate()
    const [form, setForm] = useState({ email: '', password: '' })
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)

    const handleChange = (event) => {
        setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
    }

    const handleSubmit = async (event) => {
        event.preventDefault()
        setError('')
        setLoading(true)

        try {
            const response = await axiosInstance.post(
                Config.END_POINT_LIST.LOGIN_USER,
                {
                    email: form.email.trim(),
                    password: form.password
                }
            )

            if (response.data?.token) {
                localStorage.setItem('token', JSON.stringify({ value: response.data.token }))
            }
            if (response.data?.user) {
                localStorage.setItem('currentUser', JSON.stringify(response.data.user))
            }

            navigate('/admin-dashboard')
        } catch (requestError) {
            setError(
                requestError.response?.data?.message ||
                'Unable to sign in. Please check your details.'
            )
        } finally {
            setLoading(false)
        }
    }

    return (
        <>
            <div className="admin-auth-page">
                <main className="admin-auth-shell">
                    <section className="admin-auth-visual">
                        <img
                            src="https://images.pexels.com/photos/3184465/pexels-photo-3184465.jpeg?auto=compress&cs=tinysrgb&w=900"
                            alt=""
                        />
                        <div className="admin-auth-copy">
                            <a className="admin-brand" href="dashboard.html">
                                <span className="admin-brand-mark">
                                    <i data-lucide="home" />
                                </span>
                                <span>
                                    Local<span>Nest</span>
                                </span>
                            </a>
                            <h1>Manage your marketplace with confidence.</h1>
                            <p>
                                Track bookings, customers, providers and revenue from one secure admin
                                workspace.
                            </p>
                        </div>
                    </section>
                    <section className="admin-auth-content">
                        <h2>Welcome back</h2>
                        <p>Sign in to access your LocalNest admin dashboard.</p>
                        <form data-admin-auth-form="login" onSubmit={handleSubmit}>
                            <div
                                className="admin-auth-error"
                                data-auth-error=""
                                style={{ display: error ? 'block' : 'none' }}
                            >
                                {error}
                            </div>
                            <div className="admin-form-grid">
                                <div className="admin-form-field full">
                                    <label htmlFor="loginEmail">Email address</label>
                                    <div className="admin-input-wrap">
                                        <input
                                            id="loginEmail"
                                            // type="email"
                                            name="email"
                                            value={form.email}
                                            onChange={handleChange}
                                            required=""
                                            placeholder="admin@localnest.in"
                                        />
                                    </div>
                                </div>
                                <div className="admin-form-field full">
                                    <label htmlFor="loginPassword">Password</label>
                                    <div className="admin-input-wrap">
                                        <input
                                            id="loginPassword"
                                            data-password=""
                                            type="password"
                                            name="password"
                                            value={form.password}
                                            onChange={handleChange}
                                            required=""
                                            placeholder="Enter your password"
                                        />
                                        <button
                                            className="password-toggle"
                                            type="button"
                                            data-password-toggle="loginPassword"
                                            aria-label="Show password"
                                        >
                                            <i data-lucide="eye" />
                                        </button>
                                    </div>
                                </div>
                            </div>
                            <div className="admin-form-options">
                                <label>
                                    <input type="checkbox" />
                                    Remember me
                                </label>
                                <a href="#">Forgot password?</a>
                            </div>
                            <button className="admin-auth-submit" type="submit" disabled={loading}>
                                {loading ? 'Signing in...' : 'Sign in to dashboard'} <i data-lucide="arrow-right" />
                            </button>
                        </form>
                        <div className="admin-auth-switch">
                            New to LocalNest? <Link to="/sign-up">Create an admin account</Link>
                        </div>
                    </section>
                </main>
            </div>
        </>
    )
}
