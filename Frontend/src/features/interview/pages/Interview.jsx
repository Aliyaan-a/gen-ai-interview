import React, { useState, useEffect, useId } from 'react'
import '../style/interview.scss'
import { useInterview } from '../hooks/useInterview.js'
import { Link, useParams } from 'react-router'
import AppHeader from '../../../components/AppHeader'
import LoadingScreen from '../../../components/LoadingScreen'
import {
    CodeIcon, MessageIcon, RouteIcon, ChevronDownIcon, DownloadIcon,
    PlusIcon, ArrowLeftIcon, TargetIcon, CalendarIcon,
} from '../../../components/Icons'



const NAV_ITEMS = [
    { id: 'technical', label: 'Technical Questions', short: 'Technical', icon: <CodeIcon size={16} /> },
    { id: 'behavioral', label: 'Behavioral Questions', short: 'Behavioral', icon: <MessageIcon size={16} /> },
    { id: 'roadmap', label: 'Road Map', short: 'Road Map', icon: <RouteIcon size={16} /> },
]

const SEVERITY_GROUPS = [
    { id: 'high', label: 'High priority' },
    { id: 'medium', label: 'Medium priority' },
    { id: 'low', label: 'Low priority' },
]

// ── Sub-components ────────────────────────────────────────────────────────────
const QuestionCard = ({ item, index }) => {
    const [ open, setOpen ] = useState(false)
    const bodyId = useId()
    return (
        <div className={`q-card ${open ? 'q-card--open' : ''}`}>
            <button
                type='button'
                className='q-card__header'
                onClick={() => setOpen(o => !o)}
                aria-expanded={open}
                aria-controls={bodyId}
            >
                <span className='q-card__index'>Q{index + 1}</span>
                <span className='q-card__question'>{item.question}</span>
                <span className={`q-card__chevron ${open ? 'q-card__chevron--open' : ''}`}>
                    <ChevronDownIcon size={18} />
                </span>
            </button>
            {open && (
                <div className='q-card__body' id={bodyId}>
                    <div className='q-card__section'>
                        <span className='q-card__tag q-card__tag--intention'>Intention</span>
                        <p>{item.intention}</p>
                    </div>
                    <div className='q-card__section'>
                        <span className='q-card__tag q-card__tag--answer'>Model Answer</span>
                        <p>{item.answer}</p>
                    </div>
                </div>
            )}
        </div>
    )
}

const RoadMapDay = ({ day }) => (
    <li className='roadmap-day'>
        <span className='roadmap-day__dot' aria-hidden='true' />
        <div className='roadmap-day__card'>
            <div className='roadmap-day__header'>
                <span className='roadmap-day__badge'>Day {day.day}</span>
                <h3 className='roadmap-day__focus'>{day.focus}</h3>
            </div>
            <ul className='roadmap-day__tasks'>
                {day.tasks.map((task, i) => (
                    <li key={i}>
                        <span className='roadmap-day__bullet' />
                        {task}
                    </li>
                ))}
            </ul>
        </div>
    </li>
)

const ScoreRing = ({ score, tone }) => {
    const radius = 52
    const circumference = 2 * Math.PI * radius
    const value = Math.max(0, Math.min(100, Number(score) || 0))
    return (
        <div className={`match-score__ring match-score__ring--${tone}`} role='img' aria-label={`Match score ${value} percent`}>
            <svg viewBox='0 0 120 120' aria-hidden='true'>
                <circle className='match-score__track' cx='60' cy='60' r={radius} />
                <circle
                    className='match-score__progress'
                    cx='60' cy='60' r={radius}
                    strokeDasharray={circumference}
                    strokeDashoffset={circumference * (1 - value / 100)}
                />
            </svg>
            <span className='match-score__center'>
                <span className='match-score__value'>{value}</span>
                <span className='match-score__pct'>%</span>
            </span>
        </div>
    )
}

// ── Main Component ────────────────────────────────────────────────────────────
const Interview = () => {
    const [ activeNav, setActiveNav ] = useState('technical')
    const { report, getReportById, loading, getResumePdf } = useInterview()
    const { interviewId } = useParams()
    const [ downloading, setDownloading ] = useState(false) // UI-only: tailors the loading message

    useEffect(() => {
        if (interviewId) {
            getReportById(interviewId)
        }
    }, [ interviewId ])

    const handleDownload = async () => {
        setDownloading(true)
        try {
            await getResumePdf(interviewId)
        } finally {
            setDownloading(false)
        }
    }

    if (loading || !report) {
        return downloading
            ? <LoadingScreen title='Generating your tailored resume' message='Your PDF will download automatically when it is ready.' />
            : <LoadingScreen title='Loading your interview plan…' />
    }

    const scoreTone =
        report.matchScore >= 80 ? 'high' :
            report.matchScore >= 60 ? 'mid' : 'low'

    const scoreMessage = {
        high: 'Strong match for this role',
        mid: 'Good match with a few gaps to close',
        low: 'Developing match. Focus on the gaps below',
    }[ scoreTone ]

    const activeItem = NAV_ITEMS.find(item => item.id === activeNav)


    return (
        <div className='interview-page'>
            <AppHeader
                actions={
                    <Link to='/' className='button secondary-button button--sm'>
                        <PlusIcon />
                        <span className='button__label'>New plan</span>
                    </Link>
                }
            />

            <div className='interview-page__container'>

                {/* ── Report heading ── */}
                <header className='report-header'>
                    <Link to='/' className='report-header__back'><ArrowLeftIcon size={16} /> All plans</Link>
                    <h1>{report.title || 'Interview plan'}</h1>
                    {report.createdAt && (
                        <p className='report-header__meta'>
                            <CalendarIcon size={14} />
                            Generated on {new Date(report.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}
                        </p>
                    )}
                </header>

                <div className='interview-layout'>

                    {/* ── Left Nav ── */}
                    <nav className='interview-nav' aria-label='Report sections'>
                        <div className="nav-content" role='tablist' aria-orientation='vertical'>
                            <p className='interview-nav__label'>Sections</p>
                            {NAV_ITEMS.map(item => (
                                <button
                                    key={item.id}
                                    type='button'
                                    role='tab'
                                    id={`tab-${item.id}`}
                                    aria-selected={activeNav === item.id}
                                    aria-controls='interview-panel'
                                    className={`interview-nav__item ${activeNav === item.id ? 'interview-nav__item--active' : ''}`}
                                    onClick={() => setActiveNav(item.id)}
                                >
                                    <span className='interview-nav__icon'>{item.icon}</span>
                                    <span className='interview-nav__text interview-nav__text--long'>{item.label}</span>
                                    <span className='interview-nav__text interview-nav__text--short'>{item.short}</span>
                                </button>
                            ))}
                        </div>
                    </nav>

                    {/* ── Center Content ── */}
                    <main className='interview-content' id='interview-panel' role='tabpanel' aria-labelledby={`tab-${activeItem.id}`}>
                        {activeNav === 'technical' && (
                            <section key='technical'>
                                <div className='content-header'>
                                    <h2>Technical Questions</h2>
                                    <span className='content-header__count'>{report.technicalQuestions.length} questions</span>
                                </div>
                                <div className='q-list'>
                                    {report.technicalQuestions.map((q, i) => (
                                        <QuestionCard key={i} item={q} index={i} />
                                    ))}
                                </div>
                            </section>
                        )}

                        {activeNav === 'behavioral' && (
                            <section key='behavioral'>
                                <div className='content-header'>
                                    <h2>Behavioral Questions</h2>
                                    <span className='content-header__count'>{report.behavioralQuestions.length} questions</span>
                                </div>
                                <div className='q-list'>
                                    {report.behavioralQuestions.map((q, i) => (
                                        <QuestionCard key={i} item={q} index={i} />
                                    ))}
                                </div>
                            </section>
                        )}

                        {activeNav === 'roadmap' && (
                            <section key='roadmap'>
                                <div className='content-header'>
                                    <h2>Preparation Road Map</h2>
                                    <span className='content-header__count'>{report.preparationPlan.length}-day plan</span>
                                </div>
                                <ol className='roadmap-list'>
                                    {report.preparationPlan.map((day) => (
                                        <RoadMapDay key={day.day} day={day} />
                                    ))}
                                </ol>
                            </section>
                        )}
                    </main>

                    {/* ── Right Sidebar ── */}
                    <aside className='interview-sidebar' aria-label='Report summary'>

                        {/* Match Score */}
                        <div className='sidebar-card match-score'>
                            <p className='sidebar-card__label'><TargetIcon size={14} /> Match Score</p>
                            <div className='match-score__body'>
                                <ScoreRing score={report.matchScore} tone={scoreTone} />
                                <p className={`match-score__sub match-score__sub--${scoreTone}`}>{scoreMessage}</p>
                            </div>
                        </div>

                        {/* Skill Gaps */}
                        <div className='sidebar-card skill-gaps'>
                            <p className='sidebar-card__label'>Skill Gaps</p>
                            {report.skillGaps.length === 0 ? (
                                <p className='skill-gaps__empty'>No significant skill gaps found.</p>
                            ) : (
                                SEVERITY_GROUPS
                                    .map(group => ({ ...group, items: report.skillGaps.filter(g => g.severity === group.id) }))
                                    .filter(group => group.items.length > 0)
                                    .map(group => (
                                        <div key={group.id} className='skill-gaps__group'>
                                            <p className={`skill-gaps__group-label skill-gaps__group-label--${group.id}`}>
                                                <span className='skill-gaps__dot' aria-hidden='true' />
                                                {group.label}
                                            </p>
                                            <div className='skill-gaps__list'>
                                                {group.items.map((gap, i) => (
                                                    <span key={i} className={`skill-tag skill-tag--${gap.severity}`}>
                                                        {gap.skill}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    ))
                            )}
                        </div>

                        {/* Download */}
                        <div className='sidebar-card sidebar-card--cta'>
                            <p className='sidebar-card__title'>AI-tailored resume</p>
                            <p className='sidebar-card__text'>Download a resume rewritten for this role.</p>
                            <button
                                type='button'
                                onClick={handleDownload}
                                className='button primary-button button--block' >
                                <DownloadIcon />
                                Download Resume
                            </button>
                        </div>

                    </aside>
                </div>
            </div>
        </div>
    )
}

export default Interview
