import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import axiosInstance from '../../ApiHandler/axiosInstance'
import Config from '../../Config/Config'
import LanguageSelector from '../../Componants/LanguageSelector'
import { useTranslation } from 'react-i18next'

export default function Login() {
    const { t } = useTranslation()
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

            const roleName = typeof response.data?.user?.role === 'string'
              ? response.data.user.role
              : (response.data?.user?.role?.name || '')
            navigate(String(roleName).toLowerCase().replace(/[_-]/g, ' ').includes('provider')
              ? '/provider/dashboard'
              : '/admin-dashboard')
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
                            <div style={{ position: "absolute", top: 18, right: 18 }}><LanguageSelector compact /></div>
                            <a className="admin-brand" href="dashboard.html">
                                <span className="admin-brand-mark">
                                    <i data-lucide="home" />
                                </span>
                                <span>
                                    Damoh <span>Home Services</span>
                                </span>
                            </a>
                            <h1>{t("auth.manageMarketplace")}</h1>
                            <p>
                                {t("auth.manageText")}
                            </p>
                        </div>
                    </section>
                    <section className="admin-auth-content">
                        <h2>{t("auth.welcome")}</h2>
                        <p>{t("auth.signInText")}</p>
                        <form data-admin-auth-form="login" onSubmit={handleSubmit}>
                            <div
                                className="admin-auth-error"
                                data-auth-error=""
                                style={{ display: error ? 'block' : 'none' }}
                            >
                                {error}
                            </div>
                            <LanguageSelector />
                            <div className="admin-form-grid">
                                <div className="admin-form-field full">
                                    <label htmlFor="loginEmail">{t("provider.email")}</label>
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
                                    <label htmlFor="loginPassword">{t("provider.password")}</label>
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
                                    {t("auth.remember")}
                                </label>
                                <a href="#">{t("auth.forgot")}</a>
                            </div>
                            <button className="admin-auth-submit" type="submit" disabled={loading}>
                                {loading ? t("auth.signingIn") : t("auth.signIn")} <i data-lucide="arrow-right" />
                            </button>
                        </form>
                        <div className="admin-auth-switch">
                            {t("auth.needAccess")} <Link to="/">{t("auth.returnWebsite")}</Link>
                        </div>
                        <div className="admin-auth-switch">
                            {t("auth.providerPartner")} <Link to="/provider/register">{t("provider.register")}</Link>
                        </div>
                    </section>
                </main>
            </div>
        </>
    )
}
