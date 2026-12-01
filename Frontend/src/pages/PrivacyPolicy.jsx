import React from 'react'
import { Link } from 'react-router'
import BrandLogo from '../components/BrandLogo'
import ThemeToggle from '../components/ThemeToggle'
import './PrivacyPolicy.scss'

const PrivacyPolicy = () => {
    return (
        <div className='privacy-page'>
            <header className='privacy-page__header'>
                <div className='privacy-page__header-inner'>
                    <Link to='/' aria-label='PrepPilot AI Home'>
                        <BrandLogo />
                    </Link>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
                        <ThemeToggle />
                        <Link to='/' className='button secondary-button'>
                            Back to App
                        </Link>
                    </div>
                </div>
            </header>

            <main className='privacy-page__main'>
                <article className='privacy-page__card'>
                    <header className='privacy-page__intro'>
                        <span className='privacy-page__updated'>Last updated: December 2026</span>
                        <h1>Privacy Policy</h1>
                        <p>
                            PrepPilot AI is designed to help you prepare for interviews while keeping your account data and uploaded documents under your control.
                        </p>
                    </header>

                    <section className='privacy-page__section'>
                        <h2>1. Information We Collect</h2>
                        <ul>
                            <li>
                                <strong>Account Information:</strong> Your username, email address, and a securely hashed password (via bcrypt) when you register.
                            </li>
                            <li>
                                <strong>Interview Inputs:</strong> Text extracted from your uploaded resume (PDF or DOCX), target job description (pasted or extracted from PDF/DOCX/TXT), and optional self-description.
                            </li>
                            <li>
                                <strong>Generated Reports:</strong> Your match score, predicted technical and behavioral questions, skill gaps, and preparation roadmap saved to your account.
                            </li>
                        </ul>
                    </section>

                    <section className='privacy-page__section'>
                        <h2>2. How Files &amp; AI Processing Work</h2>
                        <p>
                            Uploaded resume and job description files are processed in memory to extract plain text and are not stored as raw binary files on the server. Extracted text is sent to the Google Gemini API solely to generate your personalized interview report and tailored resume PDF.
                        </p>
                    </section>

                    <section className='privacy-page__section'>
                        <h2>3. Authentication &amp; Cookies</h2>
                        <p>
                            PrepPilot AI uses an HTTP-only JWT cookie to keep your session authenticated across requests. When you log out, your session cookie is cleared and the token is invalidated.
                        </p>
                    </section>

                    <section className='privacy-page__section'>
                        <h2>4. Your Control &amp; Data Deletion</h2>
                        <p>
                            Your interview reports are private to your account. You can permanently delete any saved interview plan directly from your dashboard at any time, which immediately removes the record from our database.
                        </p>
                    </section>

                    <section className='privacy-page__section'>
                        <h2>5. Contact</h2>
                        <p>
                            If you have questions about your data or privacy, please reach out via the{' '}
                            <a href='mailto:1niraj607@gmail.com?subject=PrepPilot%20AI%20Privacy%20Inquiry'>
                                Help Center email
                            </a>
                            .
                        </p>
                    </section>
                </article>
            </main>
        </div>
    )
}

export default PrivacyPolicy
