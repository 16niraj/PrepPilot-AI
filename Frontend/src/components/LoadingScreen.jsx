import React from 'react'
import BrandLogo from './BrandLogo'
import './LoadingScreen.scss'

const LoadingScreen = ({
    title = 'Loading...',
    subtitle = 'Preparing your workspace, please wait a moment.'
}) => {
    return (
        <main className="loading-screen" role="status" aria-live="polite">
            <div className="loading-screen__card">
                <BrandLogo />
                <div className="loading-screen__spinner" aria-hidden="true" />
                <div>
                    <h1 className="loading-screen__title">{title}</h1>
                    {subtitle && <p className="loading-screen__subtitle">{subtitle}</p>}
                </div>
            </div>
        </main>
    )
}

export default LoadingScreen
