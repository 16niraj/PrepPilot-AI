import React from 'react'
import { Link } from 'react-router'
import BrandLogo from './BrandLogo'
import ThemeToggle from './ThemeToggle'
import './Navbar.scss'

const Navbar = ({ user, onLogout, backTo, backLabel = 'All Plans' }) => {
    const initial = user?.username ? user.username.charAt(0).toUpperCase() : 'U'

    return (
        <header className="app-navbar">
            <div className="app-navbar__inner">
                <div className="app-navbar__left">
                    <Link to="/" className="app-navbar__brand" aria-label="PrepPilot AI Home">
                        <BrandLogo />
                    </Link>

                    {backTo && (
                        <>
                            <span className="app-navbar__divider" aria-hidden="true" />
                            <Link to={backTo} className="app-navbar__back">
                                <svg
                                    width="15"
                                    height="15"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    aria-hidden="true"
                                >
                                    <path d="M19 12H5" />
                                    <polyline points="12 19 5 12 12 5" />
                                </svg>
                                <span>{backLabel}</span>
                            </Link>
                        </>
                    )}
                </div>

                <div className="app-navbar__right">
                    <ThemeToggle />

                    {user?.username && (
                        <div className="app-navbar__user" title={`Signed in as ${user.username}`}>
                            <span className="app-navbar__avatar" aria-hidden="true">
                                {initial}
                            </span>
                            <span className="app-navbar__username">{user.username}</span>
                        </div>
                    )}

                    {onLogout && (
                        <button
                            type="button"
                            className="app-navbar__logout"
                            onClick={onLogout}
                            aria-label="Log out"
                        >
                            <svg
                                width="15"
                                height="15"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                aria-hidden="true"
                            >
                                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                                <polyline points="16 17 21 12 16 7" />
                                <line x1="21" y1="12" x2="9" y2="12" />
                            </svg>
                            <span className="app-navbar__logout-label">Logout</span>
                        </button>
                    )}
                </div>
            </div>
        </header>
    )
}

export default Navbar
