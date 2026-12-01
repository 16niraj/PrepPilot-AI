import React from 'react'

const BrandLogo = ({ size = 'md' }) => {
    const iconSize = size === 'lg' ? 36 : 30

    return (
        <span className={`brand-logo brand-logo--${size}`} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.625rem' }}>
            <svg
                width={iconSize}
                height={iconSize}
                viewBox="0 0 32 32"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
                style={{ flexShrink: 0 }}
            >
                <rect width="32" height="32" rx="9" fill="#4F46E5" />
                <path
                    d="M9.5 16.5L14 21L22.5 11.5"
                    stroke="#FFFFFF"
                    strokeWidth="2.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
            </svg>
            <span
                style={{
                    fontWeight: 700,
                    fontSize: size === 'lg' ? '1.25rem' : '1.0625rem',
                    letterSpacing: '-0.02em',
                    color: 'var(--text-primary)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.35rem',
                }}
            >
                PrepPilot
                <span
                    style={{
                        fontSize: size === 'lg' ? '0.7rem' : '0.65rem',
                        fontWeight: 700,
                        letterSpacing: '0.04em',
                        textTransform: 'uppercase',
                        color: 'var(--accent)',
                        backgroundColor: 'var(--accent-soft)',
                        border: '1px solid var(--accent-border)',
                        padding: '0.1rem 0.4rem',
                        borderRadius: '9999px',
                        lineHeight: 1.3,
                    }}
                >
                    AI
                </span>
            </span>
        </span>
    )
}

export default BrandLogo
