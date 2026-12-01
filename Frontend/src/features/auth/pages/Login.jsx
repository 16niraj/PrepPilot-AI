import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router'
import '../auth.form.scss'
import { useAuth } from '../hooks/useAuth'
import BrandLogo from '../../../components/BrandLogo'
import LoadingScreen from '../../../components/LoadingScreen'
import ThemeToggle from '../../../components/ThemeToggle'

const Login = () => {
    const { loading, handleLogin } = useAuth()
    const navigate = useNavigate()

    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [showPassword, setShowPassword] = useState(false)
    const [error, setError] = useState('')
    const [submitting, setSubmitting] = useState(false)

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError('')

        if (!email.trim() || !password) {
            setError('Please enter both your email address and password.')
            return
        }

        setSubmitting(true)
        const result = await handleLogin({ email: email.trim(), password })
        setSubmitting(false)

        if (result?.ok) {
            navigate('/')
        } else {
            setError(result?.error || 'Invalid email or password.')
        }
    }

    if (loading && !submitting) {
        return (
            <LoadingScreen
                title="Checking session..."
                subtitle="Preparing PrepPilot AI sign in."
            />
        )
    }

    return (
        <main className="auth-page">
            <div className="auth-page__theme-toggle">
                <ThemeToggle />
            </div>
            <div className="auth-page__container">
                <div className="auth-page__brand">
                    <BrandLogo size="lg" />
                </div>

                <section className="auth-page__card" aria-labelledby="login-heading">
                    <div className="auth-page__header">
                        <h1 id="login-heading">Welcome back</h1>
                        <p>Sign in to access your personalized interview plans and resumes.</p>
                    </div>

                    {error && (
                        <div className="auth-page__alert" role="alert">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                <circle cx="12" cy="12" r="10" />
                                <line x1="12" y1="8" x2="12" y2="12" />
                                <line x1="12" y1="16" x2="12.01" y2="16" />
                            </svg>
                            <span>{error}</span>
                        </div>
                    )}

                    <form className="auth-page__form" onSubmit={handleSubmit} noValidate>
                        <div className="auth-page__field">
                            <label htmlFor="email">Email address</label>
                            <div className="auth-page__input-wrap">
                                <input
                                    id="email"
                                    name="email"
                                    type="email"
                                    autoComplete="email"
                                    placeholder="you@example.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                />
                            </div>
                        </div>

                        <div className="auth-page__field">
                            <label htmlFor="password">Password</label>
                            <div className="auth-page__input-wrap">
                                <input
                                    id="password"
                                    name="password"
                                    type={showPassword ? 'text' : 'password'}
                                    autoComplete="current-password"
                                    placeholder="Enter your password"
                                    className="has-trailing"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                />
                                <button
                                    type="button"
                                    className="auth-page__toggle-password"
                                    onClick={() => setShowPassword((prev) => !prev)}
                                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                                >
                                    {showPassword ? (
                                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                            <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                                            <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                                            <line x1="1" y1="1" x2="23" y2="23" />
                                        </svg>
                                    ) : (
                                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                                            <circle cx="12" cy="12" r="3" />
                                        </svg>
                                    )}
                                </button>
                            </div>
                        </div>

                        <button
                            type="submit"
                            className="button primary-button auth-page__submit"
                            disabled={submitting}
                        >
                            {submitting ? 'Signing in...' : 'Sign in'}
                        </button>
                    </form>

                    <div className="auth-page__footer">
                        Don&apos;t have an account?
                        <Link to="/register">Create one</Link>
                    </div>
                </section>

                <p className="auth-page__hint">
                    AI-powered interview strategy, skill gap analysis &amp; tailored resumes.
                </p>
            </div>
        </main>
    )
}

export default Login
