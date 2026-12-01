import React, { useState, useContext } from 'react'
import '../style/interview.scss'
import { useInterview } from '../hooks/useInterview.js'
import { useNavigate, useParams } from 'react-router'
import { logout } from '../../auth/services/auth.api.js'
import { AuthContext } from '../../auth/auth.context.jsx'
import Navbar from '../../../components/Navbar'
import LoadingScreen from '../../../components/LoadingScreen'

const NAV_ITEMS = [
    {
        id: 'technical',
        label: 'Technical',
        fullLabel: 'Technical Questions',
        icon: (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <polyline points="16 18 22 12 16 6" />
                <polyline points="8 6 2 12 8 18" />
            </svg>
        ),
    },
    {
        id: 'behavioral',
        label: 'Behavioral',
        fullLabel: 'Behavioral Questions',
        icon: (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            </svg>
        ),
    },
    {
        id: 'roadmap',
        label: 'Road Map',
        fullLabel: 'Preparation Road Map',
        icon: (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <polygon points="3 11 22 2 13 21 11 13 3 11" />
            </svg>
        ),
    },
]

// ── Sub-components ────────────────────────────────────────────────────────────
const QuestionCard = ({ item, index, isOpen, onToggle }) => {
    const [copied, setCopied] = useState(false)

    const handleCopyAnswer = async () => {
        if (!item.answer) return
        try {
            await navigator.clipboard.writeText(item.answer)
            setCopied(true)
            setTimeout(() => setCopied(false), 1800)
        } catch (err) {
            console.error(err)
        }
    }

    return (
        <article className={`q-card ${isOpen ? 'q-card--open' : ''}`}>
            <button
                type="button"
                className='q-card__header'
                onClick={onToggle}
                aria-expanded={isOpen}
            >
                <span className='q-card__index'>Q{index + 1}</span>
                <p className='q-card__question'>{item.question}</p>
                <span className={`q-card__chevron ${isOpen ? 'q-card__chevron--open' : ''}`}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <polyline points="6 9 12 15 18 9" />
                    </svg>
                </span>
            </button>
            {isOpen && (
                <div className='q-card__body'>
                    <div className='q-card__section'>
                        <span className='q-card__tag q-card__tag--intention'>Interviewer Intention</span>
                        <p>{item.intention}</p>
                    </div>
                    <div className='q-card__section'>
                        <div className='q-card__section-header'>
                            <span className='q-card__tag q-card__tag--answer'>Model Answer</span>
                            <button
                                type="button"
                                className={`q-card__copy ${copied ? 'q-card__copy--done' : ''}`}
                                onClick={handleCopyAnswer}
                            >
                                {copied ? (
                                    <>
                                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                            <polyline points="20 6 9 17 4 12" />
                                        </svg>
                                        <span>Copied</span>
                                    </>
                                ) : (
                                    <>
                                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                            <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                                            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                                        </svg>
                                        <span>Copy Answer</span>
                                    </>
                                )}
                            </button>
                        </div>
                        <p>{item.answer}</p>
                    </div>
                </div>
            )}
        </article>
    )
}

const RoadMapDay = ({ day, completedSet, onToggleTask }) => {
    const doneCount = day.tasks.reduce(
        (acc, _task, idx) => (completedSet.has(`${day.day}-${idx}`) ? acc + 1 : acc),
        0
    )

    return (
        <article className='roadmap-day'>
            <div className='roadmap-day__header'>
                <span className='roadmap-day__badge'>Day {day.day}</span>
                <h3 className='roadmap-day__focus'>{day.focus}</h3>
                <span className='roadmap-day__progress'>
                    {doneCount}/{day.tasks.length} done
                </span>
            </div>
            <ul className='roadmap-day__tasks'>
                {day.tasks.map((task, i) => {
                    const key = `${day.day}-${i}`
                    const isChecked = completedSet.has(key)
                    return (
                        <li key={i}>
                            <label className={`roadmap-day__task-label ${isChecked ? 'roadmap-day__task-label--done' : ''}`}>
                                <input
                                    type="checkbox"
                                    checked={isChecked}
                                    onChange={() => onToggleTask(key)}
                                />
                                <span>{task}</span>
                            </label>
                        </li>
                    )
                })}
            </ul>
        </article>
    )
}

// ── Main Component ────────────────────────────────────────────────────────────
const Interview = () => {
    const navigate = useNavigate()
    const { user } = useContext(AuthContext)
    const [activeNav, setActiveNav] = useState('technical')
    const [openKeys, setOpenKeys] = useState({ 'technical-0': true, 'behavioral-0': true })
    const [questionFilter, setQuestionFilter] = useState('')
    const [pdfError, setPdfError] = useState('')
    const [editingTitle, setEditingTitle] = useState(false)
    const [titleDraft, setTitleDraft] = useState('')
    const [savingTitle, setSavingTitle] = useState(false)
    const { report, loading, pdfLoading, getResumePdf, updateReport } = useInterview()
    const { interviewId } = useParams()

    const handleLogout = async () => {
        try {
            await logout()
            navigate('/login', { replace: true })
        } catch (err) {
            console.error(err)
        }
    }

    const handleDownloadResume = async () => {
        setPdfError('')
        const result = await getResumePdf(interviewId)
        if (!result?.ok) {
            setPdfError(result?.error || 'Failed to generate your tailored resume PDF. Please try again.')
        }
    }

    const handleStartEditTitle = () => {
        setTitleDraft(report?.title || '')
        setEditingTitle(true)
    }

    const handleSaveTitle = async (e) => {
        if (e) e.preventDefault()
        const trimmed = titleDraft.trim()
        if (!trimmed) return
        setSavingTitle(true)
        await updateReport(interviewId, { title: trimmed })
        setSavingTitle(false)
        setEditingTitle(false)
    }

    const handleToggleTask = async (taskKey) => {
        const current = Array.isArray(report?.completedTasks) ? report.completedTasks : []
        const exists = current.includes(taskKey)
        const nextTasks = exists
            ? current.filter((item) => item !== taskKey)
            : [...current, taskKey]
        await updateReport(interviewId, { completedTasks: nextTasks })
    }

    if (loading) {
        return (
            <LoadingScreen
                title="Loading your interview plan..."
                subtitle="Fetching predicted questions, skill gaps, and preparation roadmap."
            />
        )
    }

    if (!report) {
        return (
            <div className='interview-page'>
                <Navbar user={user} onLogout={handleLogout} backTo="/" backLabel="All Plans" />
                <div className='interview-shell'>
                    <div className='empty-state empty-state--page'>
                        <h2>Interview report not found</h2>
                        <p>We couldn&apos;t load this interview strategy. It may have been removed or you may not have access to it.</p>
                        <button
                            type="button"
                            className='button primary-button'
                            onClick={() => navigate('/')}
                        >
                            Back to My Plans
                        </button>
                    </div>
                </div>
            </div>
        )
    }

    const technicalQuestions = report.technicalQuestions || []
    const behavioralQuestions = report.behavioralQuestions || []
    const preparationPlan = report.preparationPlan || []
    const skillGaps = report.skillGaps || []
    const completedSet = new Set(Array.isArray(report.completedTasks) ? report.completedTasks : [])
    const totalRoadmapTasks = preparationPlan.reduce((sum, day) => sum + (day.tasks?.length || 0), 0)
    const completedRoadmapTasks = preparationPlan.reduce(
        (sum, day) => sum + (day.tasks || []).filter((_t, idx) => completedSet.has(`${day.day}-${idx}`)).length,
        0
    )
    const roadmapPct = totalRoadmapTasks > 0 ? Math.round((completedRoadmapTasks / totalRoadmapTasks) * 100) : 0

    const matchScore = Math.max(0, Math.min(100, Number(report.matchScore) || 0))
    const scoreClass = matchScore >= 80 ? 'score--high' : matchScore >= 60 ? 'score--mid' : 'score--low'
    const scoreSummary =
        matchScore >= 80
            ? 'Strong match for this role'
            : matchScore >= 60
                ? 'Moderate match — targeted prep recommended'
                : 'Needs focused skill preparation'

    const radius = 46
    const circumference = 2 * Math.PI * radius
    const strokeDashoffset = circumference - (matchScore / 100) * circumference

    const getNavCount = (id) => {
        if (id === 'technical') return technicalQuestions.length
        if (id === 'behavioral') return behavioralQuestions.length
        return preparationPlan.length
    }

    const currentQuestions = activeNav === 'technical' ? technicalQuestions : behavioralQuestions
    const filteredQuestions = currentQuestions
        .map((q, idx) => ({ item: q, originalIndex: idx }))
        .filter(({ item }) => {
            if (!questionFilter.trim()) return true
            const term = questionFilter.trim().toLowerCase()
            return (
                item.question?.toLowerCase().includes(term) ||
                item.intention?.toLowerCase().includes(term) ||
                item.answer?.toLowerCase().includes(term)
            )
        })

    const allExpanded =
        filteredQuestions.length > 0 &&
        filteredQuestions.every(({ originalIndex }) => Boolean(openKeys[`${activeNav}-${originalIndex}`]))

    const handleToggleAll = () => {
        const nextState = { ...openKeys }
        filteredQuestions.forEach(({ originalIndex }) => {
            nextState[`${activeNav}-${originalIndex}`] = !allExpanded
        })
        setOpenKeys(nextState)
    }

    const handleToggleCard = (key) => {
        setOpenKeys((prev) => ({ ...prev, [key]: !prev[key] }))
    }

    const renderDownloadButton = () => (
        <button
            type="button"
            onClick={handleDownloadResume}
            disabled={pdfLoading}
            className='button primary-button'
        >
            {pdfLoading ? (
                <>
                    <span className='btn-spinner' aria-hidden="true" />
                    <span>Generating PDF...</span>
                </>
            ) : (
                <>
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                        <polyline points="7 10 12 15 17 10" />
                        <line x1="12" y1="15" x2="12" y2="3" />
                    </svg>
                    <span>Download Resume</span>
                </>
            )}
        </button>
    )

    return (
        <div className='interview-page'>
            <Navbar user={user} onLogout={handleLogout} backTo="/" backLabel="All Plans" />

            <div className='interview-shell'>
                {/* Report Banner */}
                <section className='report-banner' aria-label="Interview report summary">
                    <div className='report-banner__info'>
                        <span className='report-banner__eyebrow'>
                            Interview Strategy Report
                        </span>
                        {editingTitle ? (
                            <form className='report-banner__title-form' onSubmit={handleSaveTitle}>
                                <input
                                    type="text"
                                    value={titleDraft}
                                    onChange={(e) => setTitleDraft(e.target.value)}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Escape') setEditingTitle(false)
                                    }}
                                    maxLength={200}
                                    aria-label="Plan title"
                                    autoFocus
                                />
                                <button type="submit" className='button primary-button' disabled={savingTitle || !titleDraft.trim()}>
                                    {savingTitle ? 'Saving...' : 'Save'}
                                </button>
                                <button type="button" className='button secondary-button' onClick={() => setEditingTitle(false)}>
                                    Cancel
                                </button>
                            </form>
                        ) : (
                            <div className='report-banner__title-row'>
                                <h1>{report.title || 'Interview Preparation Plan'}</h1>
                                <button
                                    type="button"
                                    className='report-banner__edit-btn'
                                    onClick={handleStartEditTitle}
                                    title="Rename plan"
                                    aria-label="Rename plan title"
                                >
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                        <path d="M12 20h9" />
                                        <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
                                    </svg>
                                </button>
                            </div>
                        )}
                        <div className='report-banner__meta'>
                            {report.createdAt && (
                                <span>
                                    Created {new Date(report.createdAt).toLocaleDateString(undefined, {
                                        month: 'short',
                                        day: 'numeric',
                                        year: 'numeric',
                                    })}
                                </span>
                            )}
                            <span className='report-banner__dot' aria-hidden="true" />
                            <span>{technicalQuestions.length} Technical</span>
                            <span className='report-banner__dot' aria-hidden="true" />
                            <span>{behavioralQuestions.length} Behavioral</span>
                            <span className='report-banner__dot' aria-hidden="true" />
                            <span>{preparationPlan.length}-Day Roadmap</span>
                        </div>
                    </div>

                    <div className='report-banner__actions'>
                        {renderDownloadButton()}
                    </div>
                </section>

                {pdfError && (
                    <div className='pdf-alert' role="alert">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <circle cx="12" cy="12" r="10" />
                            <line x1="12" y1="8" x2="12" y2="12" />
                            <line x1="12" y1="16" x2="12.01" y2="16" />
                        </svg>
                        <span>{pdfError}</span>
                    </div>
                )}

                <div className='interview-layout'>
                    {/* ── Left Nav ── */}
                    <nav className='interview-nav' aria-label="Report sections">
                        <div className='nav-content'>
                            <p className='interview-nav__label'>Sections</p>
                            {NAV_ITEMS.map((item) => (
                                <button
                                    type="button"
                                    key={item.id}
                                    className={`interview-nav__item ${activeNav === item.id ? 'interview-nav__item--active' : ''}`}
                                    onClick={() => {
                                        setActiveNav(item.id)
                                        setQuestionFilter('')
                                    }}
                                >
                                    <span className='interview-nav__icon'>{item.icon}</span>
                                    <span className='interview-nav__text'>{item.label}</span>
                                    <span className='interview-nav__count'>{getNavCount(item.id)}</span>
                                </button>
                            ))}
                        </div>

                        <div className='interview-nav__actions'>
                            {renderDownloadButton()}
                            <button
                                type="button"
                                onClick={() => navigate('/')}
                                className='button secondary-button'
                            >
                                Back to Plans
                            </button>
                        </div>
                    </nav>

                    {/* ── Center Content ── */}
                    <main className='interview-content'>
                        {(activeNav === 'technical' || activeNav === 'behavioral') && (
                            <section>
                                <div className='content-header'>
                                    <div className='content-header__left'>
                                        <h2>
                                            {activeNav === 'technical' ? 'Technical Questions' : 'Behavioral Questions'}
                                        </h2>
                                        <span className='content-header__count'>
                                            {currentQuestions.length} questions
                                        </span>
                                    </div>

                                    {currentQuestions.length > 0 && (
                                        <div className='content-header__tools'>
                                            <div className='content-header__search'>
                                                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                                    <circle cx="11" cy="11" r="8" />
                                                    <line x1="21" y1="21" x2="16.65" y2="16.65" />
                                                </svg>
                                                <input
                                                    type="search"
                                                    value={questionFilter}
                                                    onChange={(e) => setQuestionFilter(e.target.value)}
                                                    placeholder="Filter questions..."
                                                    aria-label="Filter questions"
                                                />
                                            </div>
                                            <button
                                                type="button"
                                                className='content-header__toggle-all'
                                                onClick={handleToggleAll}
                                            >
                                                {allExpanded ? 'Collapse all' : 'Expand all'}
                                            </button>
                                        </div>
                                    )}
                                </div>

                                {filteredQuestions.length === 0 ? (
                                    <div className='empty-state'>
                                        {currentQuestions.length === 0
                                            ? 'No questions were generated for this section.'
                                            : `No questions matched "${questionFilter}".`}
                                    </div>
                                ) : (
                                    <div className='q-list'>
                                        {filteredQuestions.map(({ item, originalIndex }) => {
                                            const cardKey = `${activeNav}-${originalIndex}`
                                            return (
                                                <QuestionCard
                                                    key={cardKey}
                                                    item={item}
                                                    index={originalIndex}
                                                    isOpen={Boolean(openKeys[cardKey])}
                                                    onToggle={() => handleToggleCard(cardKey)}
                                                />
                                            )
                                        })}
                                    </div>
                                )}
                            </section>
                        )}

                        {activeNav === 'roadmap' && (
                            <section>
                                <div className='content-header'>
                                    <div className='content-header__left'>
                                        <h2>Preparation Road Map</h2>
                                        <span className='content-header__count'>
                                            {preparationPlan.length}-day plan
                                        </span>
                                    </div>
                                    {totalRoadmapTasks > 0 && (
                                        <div className='roadmap-summary'>
                                            <span className='roadmap-summary__text'>
                                                {completedRoadmapTasks} / {totalRoadmapTasks} tasks ({roadmapPct}%)
                                            </span>
                                            <div className='roadmap-summary__bar' aria-hidden="true">
                                                <div
                                                    className='roadmap-summary__fill'
                                                    style={{ width: `${roadmapPct}%` }}
                                                />
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {preparationPlan.length === 0 ? (
                                    <div className='empty-state'>
                                        No preparation roadmap days were generated for this report.
                                    </div>
                                ) : (
                                    <div className='roadmap-list'>
                                        {preparationPlan.map((day) => (
                                            <RoadMapDay
                                                key={day.day}
                                                day={day}
                                                completedSet={completedSet}
                                                onToggleTask={handleToggleTask}
                                            />
                                        ))}
                                    </div>
                                )}
                            </section>
                        )}
                    </main>

                    {/* ── Right Sidebar ── */}
                    <aside className='interview-sidebar' aria-label="Match score and skill gaps">
                        {/* Match Score Card */}
                        <div className='sidebar-card'>
                            <div className='match-score'>
                                <p className='match-score__label'>Role Match Score</p>
                                <div className='match-score__ring-wrap'>
                                    <svg className='match-score__svg' viewBox="0 0 112 112" aria-hidden="true">
                                        <circle
                                            className='match-score__track'
                                            cx="56"
                                            cy="56"
                                            r={radius}
                                        />
                                        <circle
                                            className={`match-score__progress ${scoreClass}`}
                                            cx="56"
                                            cy="56"
                                            r={radius}
                                            strokeDasharray={circumference}
                                            strokeDashoffset={strokeDashoffset}
                                        />
                                    </svg>
                                    <div className='match-score__center'>
                                        <span className='match-score__value'>{matchScore}</span>
                                        <span className='match-score__pct'>%</span>
                                    </div>
                                </div>
                                <span className={`match-score__badge ${scoreClass}`}>
                                    {scoreSummary}
                                </span>
                            </div>
                        </div>

                        {/* Skill Gaps Card */}
                        <div className='sidebar-card'>
                            <div className='skill-gaps'>
                                <div className='skill-gaps__header'>
                                    <p className='skill-gaps__label'>Skill Gaps</p>
                                    <span className='skill-gaps__count'>{skillGaps.length} identified</span>
                                </div>

                                {skillGaps.length === 0 ? (
                                    <p style={{ fontSize: '0.825rem', color: 'var(--text-muted)' }}>
                                        No critical skill gaps detected for this role.
                                    </p>
                                ) : (
                                    <>
                                        <div className='skill-gaps__list'>
                                            {skillGaps.map((gap, i) => (
                                                <span key={i} className={`skill-tag skill-tag--${gap.severity}`}>
                                                    {gap.skill}
                                                </span>
                                            ))}
                                        </div>

                                        <div className='skill-gaps__legend' aria-label="Severity legend">
                                            <span><i className='skill-gaps__dot skill-gaps__dot--high' /> High</span>
                                            <span><i className='skill-gaps__dot skill-gaps__dot--medium' /> Medium</span>
                                            <span><i className='skill-gaps__dot skill-gaps__dot--low' /> Low</span>
                                        </div>
                                    </>
                                )}
                            </div>
                        </div>
                    </aside>
                </div>
            </div>
        </div>
    )
}

export default Interview
