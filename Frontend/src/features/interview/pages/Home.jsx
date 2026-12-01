import React, { useState, useRef, useEffect } from 'react'
import "../style/home.scss"
import { useInterview } from '../hooks/useInterview.js'
import { useNavigate, Link } from 'react-router'
import { logout, getMe } from "../../auth/services/auth.api"
import Navbar from "../../../components/Navbar"
import LoadingScreen from "../../../components/LoadingScreen"

const formatFileSize = (bytes) => {
    if (!bytes) return ''
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

const Home = () => {
    const [user, setUser] = useState(null)
    const { loading, generateReport, reports, deleteReport } = useInterview()
    const [jobDescription, setJobDescription] = useState("")
    const [jdMode, setJdMode] = useState("paste")
    const [jdFile, setJdFile] = useState(null)
    const [isJdDragging, setIsJdDragging] = useState(false)
    const [selfDescription, setSelfDescription] = useState("")
    const [selectedFile, setSelectedFile] = useState(null)
    const [isDragging, setIsDragging] = useState(false)
    const [generating, setGenerating] = useState(false)
    const [deletingId, setDeletingId] = useState(null)
    const [formError, setFormError] = useState("")
    const [searchQuery, setSearchQuery] = useState("")
    const resumeInputRef = useRef()
    const jdInputRef = useRef()

    const navigate = useNavigate()

    const handleFileSelect = (file) => {
        if (!file) return
        setSelectedFile(file)
        setFormError("")
    }

    const handleFileInputChange = (e) => {
        const file = e.target.files?.[0]
        if (file) {
            handleFileSelect(file)
        }
    }

    const handleDragOver = (e) => {
        e.preventDefault()
        setIsDragging(true)
    }

    const handleDragLeave = (e) => {
        e.preventDefault()
        setIsDragging(false)
    }

    const handleDrop = (e) => {
        e.preventDefault()
        setIsDragging(false)
        const file = e.dataTransfer?.files?.[0]
        if (file) {
            if (resumeInputRef.current) {
                const dt = new DataTransfer()
                dt.items.add(file)
                resumeInputRef.current.files = dt.files
            }
            handleFileSelect(file)
        }
    }

    const handleRemoveFile = (e) => {
        e.preventDefault()
        e.stopPropagation()
        setSelectedFile(null)
        if (resumeInputRef.current) {
            resumeInputRef.current.value = ""
        }
    }

    const handleJdDrop = (e) => {
        e.preventDefault()
        setIsJdDragging(false)
        const file = e.dataTransfer?.files?.[0]
        if (file) {
            if (jdInputRef.current) {
                const dt = new DataTransfer()
                dt.items.add(file)
                jdInputRef.current.files = dt.files
            }
            setJdFile(file)
            setFormError("")
        }
    }

    const handleRemoveJdFile = (e) => {
        e.preventDefault()
        e.stopPropagation()
        setJdFile(null)
        if (jdInputRef.current) {
            jdInputRef.current.value = ""
        }
    }

    const handleGenerateReport = async () => {
        setFormError("")
        const resumeFile = resumeInputRef.current?.files?.[0] || selectedFile
        const activeJdFile = jdInputRef.current?.files?.[0] || jdFile

        if (jdMode === "paste" && !jobDescription.trim()) {
            setFormError("Please paste the target job description before generating your strategy.")
            return
        }

        if (jdMode === "upload" && !activeJdFile) {
            setFormError("Please upload a job description file (PDF, DOCX, or TXT).")
            return
        }

        if (!resumeFile) {
            setFormError("Please upload your resume (PDF or DOCX) so we can analyze your background accurately.")
            return
        }

        setGenerating(true)
        const data = await generateReport({
            jobDescription: jdMode === "paste" ? jobDescription : "",
            jobDescriptionFile: jdMode === "upload" ? activeJdFile : null,
            selfDescription,
            resumeFile,
        })
        setGenerating(false)
        if (data?._id) {
            navigate(`/interview/${data._id}`)
        } else {
            setFormError("Could not generate your interview plan. Please verify your inputs and try again.")
        }
    }

    const handleLogout = async () => {
        await logout()
        navigate("/login")
    }

    const handleDeleteReport = async (e, reportId) => {
        e.stopPropagation()
        if (!window.confirm("Delete this interview plan? This action cannot be undone.")) return
        setDeletingId(reportId)
        const ok = await deleteReport(reportId)
        setDeletingId(null)
        if (!ok) {
            setFormError("Could not delete the interview plan. Please try again.")
        }
    }

    useEffect(() => {
        const fetchUser = async () => {
            const data = await getMe()
            if (data?.user) {
                setUser(data.user)
            }
        }

        fetchUser()
    }, [])

    if (loading || generating) {
        return (
            <LoadingScreen
                title={generating ? "Generating your interview strategy..." : "Loading your dashboard..."}
                subtitle={
                    generating
                        ? "Analyzing the job description, resume, and skill alignment. This may take a moment."
                        : "Fetching your saved interview preparation plans."
                }
            />
        )
    }

    const filteredReports = reports.filter((item) => {
        if (!searchQuery.trim()) return true
        const title = (item.title || 'Untitled Position').toLowerCase()
        return title.includes(searchQuery.trim().toLowerCase())
    })

    return (
        <div className='home-page'>
            <Navbar user={user} onLogout={handleLogout} />

            <main className='home-main'>
                {/* Page Header */}
                <section className='page-header'>
                    <span className='page-header__eyebrow'>
                        AI Interview Strategist
                    </span>
                    <h1>
                        Create Your Custom <span className='highlight'>Interview Plan</span>
                    </h1>
                    <p>
                        Let our AI analyze the job requirements and your unique profile to build a tailored preparation roadmap and ATS-ready resume.
                    </p>
                </section>

                {/* Main Card */}
                <section className='interview-card' aria-label="Interview plan generator">
                    <div className='interview-card__body'>

                        {/* Left Panel - Job Description */}
                        <div className='panel panel--left'>
                            <div className='panel__header'>
                                <span className='panel__icon' aria-hidden="true">
                                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
                                        <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
                                    </svg>
                                </span>
                                <h2>Target Job Description</h2>
                                <span className='badge badge--required'>Required</span>
                            </div>

                            <div className='segmented-toggle' role="tablist" aria-label="Job description input mode">
                                <button
                                    type="button"
                                    role="tab"
                                    aria-selected={jdMode === 'paste'}
                                    className={`segmented-toggle__btn ${jdMode === 'paste' ? 'segmented-toggle__btn--active' : ''}`}
                                    onClick={() => {
                                        setJdMode('paste')
                                        if (formError) setFormError('')
                                    }}
                                >
                                    Paste Text
                                </button>
                                <button
                                    type="button"
                                    role="tab"
                                    aria-selected={jdMode === 'upload'}
                                    className={`segmented-toggle__btn ${jdMode === 'upload' ? 'segmented-toggle__btn--active' : ''}`}
                                    onClick={() => {
                                        setJdMode('upload')
                                        if (formError) setFormError('')
                                    }}
                                >
                                    Upload File
                                </button>
                            </div>

                            {jdMode === 'paste' ? (
                                <>
                                    <textarea
                                        value={jobDescription}
                                        onChange={(e) => {
                                            setJobDescription(e.target.value)
                                            if (formError) setFormError("")
                                        }}
                                        className='panel__textarea'
                                        placeholder={`Paste the full job description here...\ne.g. 'Senior Frontend Engineer at Acme requires proficiency in React, TypeScript, and large-scale system design...'`}
                                        maxLength={5000}
                                        aria-label="Target Job Description"
                                    />

                                    <div className='panel__meta-row'>
                                        <span>Include role responsibilities &amp; required skills</span>
                                        <span className={`char-counter ${jobDescription.length > 4500 ? 'char-counter--near-limit' : ''}`}>
                                            {jobDescription.length.toLocaleString()} / 5,000 chars
                                        </span>
                                    </div>
                                </>
                            ) : (
                                <>
                                    <label
                                        className={`dropzone dropzone--tall ${isJdDragging ? 'dropzone--dragging' : ''} ${jdFile ? 'dropzone--filled' : ''}`}
                                        htmlFor='jobDescriptionFile'
                                        onDragOver={(e) => { e.preventDefault(); setIsJdDragging(true) }}
                                        onDragLeave={(e) => { e.preventDefault(); setIsJdDragging(false) }}
                                        onDrop={handleJdDrop}
                                    >
                                        {jdFile ? (
                                            <div className='dropzone__file-row'>
                                                <span className='dropzone__file-icon' aria-hidden="true">
                                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                                                        <polyline points="14 2 14 8 20 8" />
                                                    </svg>
                                                </span>
                                                <div className='dropzone__file-info'>
                                                    <p className='dropzone__file-name'>{jdFile.name}</p>
                                                    <p className='dropzone__file-meta'>{formatFileSize(jdFile.size)} &bull; Click to replace</p>
                                                </div>
                                                <button
                                                    type="button"
                                                    className='dropzone__remove'
                                                    onClick={handleRemoveJdFile}
                                                >
                                                    Remove
                                                </button>
                                            </div>
                                        ) : (
                                            <>
                                                <span className='dropzone__icon' aria-hidden="true">
                                                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                        <polyline points="16 16 12 12 8 16" />
                                                        <line x1="12" y1="12" x2="12" y2="21" />
                                                        <path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3" />
                                                    </svg>
                                                </span>
                                                <p className='dropzone__title'>Click to upload or drag &amp; drop</p>
                                                <p className='dropzone__subtitle'>PDF, DOCX, or TXT (Max 3MB)</p>
                                            </>
                                        )}
                                        <input
                                            ref={jdInputRef}
                                            hidden
                                            type='file'
                                            id='jobDescriptionFile'
                                            name='jobDescriptionFile'
                                            accept='.pdf,.docx,.txt'
                                            onChange={(e) => {
                                                const file = e.target.files?.[0]
                                                if (file) {
                                                    setJdFile(file)
                                                    setFormError("")
                                                }
                                            }}
                                        />
                                    </label>
                                    <div className='panel__meta-row'>
                                        <span>We extract the job text automatically for AI analysis</span>
                                    </div>
                                </>
                            )}
                        </div>

                        {/* Vertical Divider */}
                        <div className='panel-divider' aria-hidden="true" />

                        {/* Right Panel - Profile */}
                        <div className='panel panel--right'>
                            <div className='panel__header'>
                                <span className='panel__icon' aria-hidden="true">
                                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                                        <circle cx="12" cy="7" r="4" />
                                    </svg>
                                </span>
                                <h2>Your Profile</h2>
                            </div>

                            {/* Upload Resume */}
                            <div className='upload-section'>
                                <label className='section-label' htmlFor='resume'>
                                    <span>Upload Resume</span>
                                    <span className='badge badge--best'>Best Results</span>
                                </label>
                                <label
                                    className={`dropzone ${isDragging ? 'dropzone--dragging' : ''} ${selectedFile ? 'dropzone--filled' : ''}`}
                                    htmlFor='resume'
                                    onDragOver={handleDragOver}
                                    onDragLeave={handleDragLeave}
                                    onDrop={handleDrop}
                                >
                                    {selectedFile ? (
                                        <div className='dropzone__file-row'>
                                            <span className='dropzone__file-icon' aria-hidden="true">
                                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                                                    <polyline points="14 2 14 8 20 8" />
                                                </svg>
                                            </span>
                                            <div className='dropzone__file-info'>
                                                <p className='dropzone__file-name'>{selectedFile.name}</p>
                                                <p className='dropzone__file-meta'>{formatFileSize(selectedFile.size)} &bull; Click to replace</p>
                                            </div>
                                            <button
                                                type="button"
                                                className='dropzone__remove'
                                                onClick={handleRemoveFile}
                                            >
                                                Remove
                                            </button>
                                        </div>
                                    ) : (
                                        <>
                                            <span className='dropzone__icon' aria-hidden="true">
                                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                    <polyline points="16 16 12 12 8 16" />
                                                    <line x1="12" y1="12" x2="12" y2="21" />
                                                    <path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3" />
                                                </svg>
                                            </span>
                                            <p className='dropzone__title'>Click to upload or drag &amp; drop</p>
                                            <p className='dropzone__subtitle'>PDF or DOCX (Max 3MB)</p>
                                        </>
                                    )}
                                    <input
                                        ref={resumeInputRef}
                                        hidden
                                        type='file'
                                        id='resume'
                                        name='resume'
                                        accept='.pdf,.docx'
                                        onChange={handleFileInputChange}
                                    />
                                </label>
                            </div>

                            {/* OR Divider */}
                            <div className='or-divider'><span>ADDITIONAL CONTEXT</span></div>

                            {/* Quick Self-Description */}
                            <div className='self-description'>
                                <label className='section-label' htmlFor='selfDescription'>
                                    <span>Quick Self-Description</span>
                                </label>
                                <textarea
                                    value={selfDescription}
                                    onChange={(e) => { setSelfDescription(e.target.value) }}
                                    id='selfDescription'
                                    name='selfDescription'
                                    className='panel__textarea panel__textarea--short'
                                    placeholder="Briefly describe your experience, key skills, and target focus areas..."
                                />
                            </div>

                            {/* Info Box */}
                            <div className='info-box'>
                                <span className='info-box__icon' aria-hidden="true">
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <circle cx="12" cy="12" r="10" />
                                        <line x1="12" y1="16" x2="12" y2="12" />
                                        <line x1="12" y1="8" x2="12.01" y2="8" />
                                    </svg>
                                </span>
                                <p>
                                    Upload your <strong>Resume</strong> and optionally add a <strong>Self Description</strong> to generate a personalized plan.
                                </p>
                            </div>
                        </div>
                    </div>

                    {formError && (
                        <div className='interview-card__error' role="alert">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                <circle cx="12" cy="12" r="10" />
                                <line x1="12" y1="8" x2="12" y2="12" />
                                <line x1="12" y1="16" x2="12.01" y2="16" />
                            </svg>
                            <span>{formError}</span>
                        </div>
                    )}

                    {/* Card Footer */}
                    <div className='interview-card__footer'>
                        <span className='footer-info'>
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                <circle cx="12" cy="12" r="10" />
                                <polyline points="12 6 12 12 16 14" />
                            </svg>
                            AI-Powered Strategy Generation &bull; Approx 30s
                        </span>
                        <button
                            type="button"
                            onClick={handleGenerateReport}
                            className='generate-btn'
                        >
                            Generate My Interview Strategy
                        </button>
                    </div>
                </section>

                {/* Recent Reports List */}
                <section className='recent-reports' aria-labelledby="recent-reports-heading">
                    <div className='recent-reports__header'>
                        <div className='recent-reports__title-wrap'>
                            <h2 id="recent-reports-heading">My Recent Interview Plans</h2>
                            <span className='recent-reports__count'>{reports.length}</span>
                        </div>

                        {reports.length > 0 && (
                            <div className='recent-reports__search'>
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                    <circle cx="11" cy="11" r="8" />
                                    <line x1="21" y1="21" x2="16.65" y2="16.65" />
                                </svg>
                                <input
                                    type="search"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder="Filter plans by role..."
                                    aria-label="Filter recent interview plans"
                                />
                            </div>
                        )}
                    </div>

                    {reports.length === 0 ? (
                        <div className='recent-reports__empty'>
                            <div className='recent-reports__empty-icon' aria-hidden="true">
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                                    <polyline points="14 2 14 8 20 8" />
                                    <line x1="16" y1="13" x2="8" y2="13" />
                                    <line x1="16" y1="17" x2="8" y2="17" />
                                </svg>
                            </div>
                            <h3>No interview plans yet</h3>
                            <p>Paste a job description and upload your resume above to generate your first personalized interview strategy.</p>
                        </div>
                    ) : filteredReports.length === 0 ? (
                        <div className='recent-reports__empty'>
                            <h3>No matching plans</h3>
                            <p>No saved interview plans matched &ldquo;{searchQuery}&rdquo;.</p>
                        </div>
                    ) : (
                        <ul className='reports-list'>
                            {filteredReports.map((report) => {
                                const scoreClass = report.matchScore >= 80
                                    ? 'score--high'
                                    : report.matchScore >= 60
                                        ? 'score--mid'
                                        : 'score--low'
                                return (
                                    <li key={report._id}>
                                        <div
                                            role="button"
                                            tabIndex={0}
                                            className='report-item'
                                            onClick={() => navigate(`/interview/${report._id}`)}
                                            onKeyDown={(e) => {
                                                if (e.key === 'Enter' || e.key === ' ') {
                                                    e.preventDefault()
                                                    navigate(`/interview/${report._id}`)
                                                }
                                            }}
                                        >
                                            <div className='report-item__top'>
                                                <div className='report-item__title-row'>
                                                    <h3>{report.title || 'Untitled Position'}</h3>
                                                    <button
                                                        type="button"
                                                        className='report-item__delete'
                                                        aria-label={`Delete ${report.title || 'Untitled Position'}`}
                                                        title="Delete plan"
                                                        disabled={deletingId === report._id}
                                                        onClick={(e) => handleDeleteReport(e, report._id)}
                                                    >
                                                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                                            <polyline points="3 6 5 6 21 6" />
                                                            <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                                                            <path d="M10 11v6" />
                                                            <path d="M14 11v6" />
                                                            <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
                                                        </svg>
                                                    </button>
                                                </div>
                                                <p className='report-meta'>
                                                    Generated on {new Date(report.createdAt).toLocaleDateString(undefined, {
                                                        month: 'short',
                                                        day: 'numeric',
                                                        year: 'numeric'
                                                    })}
                                                </p>
                                            </div>
                                            <div className='report-item__bottom'>
                                                <span className={`match-score ${scoreClass}`}>
                                                    Match {report.matchScore}%
                                                </span>
                                                <span className='report-item__cta'>
                                                    Open plan
                                                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                                        <line x1="5" y1="12" x2="19" y2="12" />
                                                        <polyline points="12 5 19 12 12 19" />
                                                    </svg>
                                                </span>
                                            </div>
                                        </div>
                                    </li>
                                )
                            })}
                        </ul>
                    )}
                </section>
            </main>

            {/* Page Footer */}
            <footer className='page-footer'>
                <div className='page-footer__inner'>
                    <span className='page-footer__brand'>
                        Made with
                        <svg className='page-footer__heart' width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-label="love">
                            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                        </svg>
                        by Niraj
                    </span>
                    <div className='page-footer__links'>
                        <Link to='/privacy-policy'>Privacy Policy</Link>
                        <a href='1niraj607@gmail.com?subject=PrepPilot%20AI%20Help'>Help Center</a>
                    </div>
                </div>
            </footer>
        </div>
    )
}

export default Home
