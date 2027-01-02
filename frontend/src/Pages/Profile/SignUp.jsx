import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import axiosInstance from '../../ApiHandler/axiosInstance'
import Config from '../../Config/Config'

export default function SignUp() {
  const navigate = useNavigate()
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: ''
  })
  const [otp, setOtp] = useState('')
  const [userId, setUserId] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
  }

  const handleSignup = async (event) => {
    event.preventDefault()
    setError('')

    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setLoading(true)
    try {
      const response = await axiosInstance.post(
        Config.END_POINT_LIST.REGITER_USER,
        {
          username: `${form.firstName.trim()} ${form.lastName.trim()}`.trim(),
          email: form.email.trim(),
          password: form.password
        }
      )
      setUserId(response.data?.userId)
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to create account.')
    } finally {
      setLoading(false)
    }
  }

  const handleVerifyOtp = async (event) => {
    event.preventDefault()
    setError('')
    setLoading(true)

    try {
      const response = await axiosInstance.post(
        Config.END_POINT_LIST.VERIFY_OTP,
        { userId, otp }
      )
      if (response.data?.token) {
        localStorage.setItem('token', JSON.stringify({ value: response.data.token }))
      }
      if (response.data?.user) {
        localStorage.setItem('currentUser', JSON.stringify(response.data.user))
      }
      navigate('/admin-dashboard')
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Invalid or expired OTP.')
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
      <h1>Build a better local services marketplace.</h1>
      <p>
        Create a secure admin account and take control of every booking, payment
        and provider.
      </p>
    </div>
  </section>
  <section className="admin-auth-content">
    <h2>Create admin account</h2>
    <p>Set up your Damoh Home Services administrator profile.</p>
    <form data-admin-auth-form="signup" onSubmit={userId ? handleVerifyOtp : handleSignup}>
      <div
        className="admin-auth-error"
        data-auth-error=""
        style={{ display: error ? 'block' : 'none' }}
      >
        {error}
      </div>
      {userId ? (
        <div className="admin-form-grid">
          <div className="admin-form-field full">
            <label htmlFor="signupOtp">Email verification code</label>
            <div className="admin-input-wrap">
              <input
                id="signupOtp"
                name="otp"
                value={otp}
                onChange={(event) => setOtp(event.target.value)}
                required
                inputMode="numeric"
                maxLength={6}
                placeholder="Enter 6-digit OTP"
              />
            </div>
          </div>
        </div>
      ) : (
      <div className="admin-form-grid">
        <div className="admin-form-field">
          <label htmlFor="firstName">First name</label>
          <div className="admin-input-wrap">
            <input id="firstName" name="firstName" value={form.firstName} onChange={handleChange} required placeholder="First name" />
          </div>
        </div>
        <div className="admin-form-field">
          <label htmlFor="lastName">Last name</label>
          <div className="admin-input-wrap">
            <input id="lastName" name="lastName" value={form.lastName} onChange={handleChange} required placeholder="Last name" />
          </div>
        </div>
        <div className="admin-form-field full">
          <label htmlFor="signupEmail">Work email</label>
          <div className="admin-input-wrap">
            <input
              id="signupEmail"
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              required=""
              placeholder="admin@localnest.in"
            />
          </div>
        </div>
        <div className="admin-form-field full">
          <label htmlFor="signupPassword">Password</label>
          <div className="admin-input-wrap">
            <input
              id="signupPassword"
              data-password=""
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              required=""
              minLength={8}
              placeholder="Minimum 8 characters"
            />
            <button
              className="password-toggle"
              type="button"
              data-password-toggle="signupPassword"
              aria-label="Show password"
            >
              <i data-lucide="eye" />
            </button>
          </div>
        </div>
        <div className="admin-form-field full">
          <label htmlFor="confirmPassword">Confirm password</label>
          <div className="admin-input-wrap">
            <input
              id="confirmPassword"
              data-confirm-password=""
              type="password"
              name="confirmPassword"
              value={form.confirmPassword}
              onChange={handleChange}
              required=""
              minLength={8}
              placeholder="Re-enter password"
            />
            <button
              className="password-toggle"
              type="button"
              data-password-toggle="confirmPassword"
              aria-label="Show password"
            >
              <i data-lucide="eye" />
            </button>
          </div>
        </div>
      </div>
      )}
      <button className="admin-auth-submit" type="submit" disabled={loading}>
        {loading
          ? 'Please wait...'
          : userId
            ? 'Verify and create account'
            : 'Create account'} <i data-lucide="arrow-right" />
      </button>
    </form>
    <div className="admin-auth-switch">
      Already have an account? <Link to="/login">Sign in</Link>
    </div>
  </section>
</main>

      </div>

    </>
  )
}
