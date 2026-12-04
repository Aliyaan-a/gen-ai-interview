import React, { useState, useRef } from 'react'
import "../style/home.scss"
import { useInterview } from '../hooks/useInterview.js'
import { useNavigate } from 'react-router'
import AppHeader from '../../../components/AppHeader'
import LoadingScreen from '../../../components/LoadingScreen'
import {
    BriefcaseIcon, UserIcon, UploadIcon, FileIcon, InfoIcon,
    ArrowRightIcon, CalendarIcon, ClockIcon, XIcon,
} from '../../../components/Icons'

const JD_MAX = 5000

const scoreClass = (score) => score >= 80 ? 'score--high' : score >= 60 ? 'score--mid' : 'score--low'

const Home = () => {

    const { loading, generateReport,reports } = useInterview()
    const [ jobDescription, setJobDescription ] = useState("")
    const [ selfDescription, setSelfDescription ] = useState("")
    const resumeInputRef = useRef()

    // UI-only state for the dropzone
    const [ resumeName, setResumeName ] = useState("")
    const [ isDragging, setIsDragging ] = useState(false)
    const [ generating, setGenerating ] = useState(false) // UI-only: picks the loading message

    const navigate = useNavigate()

    const handleGenerateReport = async () => {
        const resumeFile = resumeInputRef.current.files[ 0 ]
        setGenerating(true)
        try {
            const data = await generateReport({ jobDescription, selfDescription, resumeFile })
            navigate(`/interview/${data._id}`)
        } finally {
            setGenerating(false)
        }
    }

    const handleResumeChange = (e) => {
        setResumeName(e.target.files?.[ 0 ]?.name || "")
    }

    const handleDrop = (e) => {
        e.preventDefault()
        setIsDragging(false)
        const files = e.dataTransfer?.files
        if (files && files.length && resumeInputRef.current) {
            resumeInputRef.current.files = files
            setResumeName(files[ 0 ].name)
        }
    }

    const clearResume = (e) => {
        e.preventDefault()
        if (resumeInputRef.current) resumeInputRef.current.value = ""
        setResumeName("")
    }

    if (loading && !generating) {
        return <LoadingScreen title='Loading your workspace…' />
    }

    if (loading) {
        return (
            <LoadingScreen
                title='Building your interview plan'
                message='This usually takes around 30 seconds.'
                steps={[ 'Analysing the job description', 'Matching it against your profile', 'Generating questions & roadmap' ]}
            />
        )
    }

    return (
        <div className='home-page'>
            <AppHeader />

            <main className='home-page__main'>

                {/* Page Header */}
                <header className='page-header'>
                    <span className='eyebrow'>AI interview coach</span>
                    <h1>Create your custom <span className='highlight'>Interview Plan</span></h1>
                    <p>Let our AI analyse the job requirements and your unique profile to build a winning strategy.</p>
                </header>

                {/* Main Card */}
                <section className='interview-card' aria-label='Generate an interview plan'>
                    <div className='interview-card__body'>

                        {/* Left Panel - Job Description */}
                        <div className='panel panel--left'>
                            <div className='panel__header'>
                                <span className='panel__step'>1</span>
                                <span className='panel__icon'><BriefcaseIcon /></span>
                                <h2>Target job description</h2>
                                <span className='badge badge--required'>Required</span>
                            </div>
                            <label htmlFor='jobDescription' className='visually-hidden'>Target job description</label>
                            <div className='panel__textarea-wrap'>
                                <textarea
                                    id='jobDescription'
                                    onChange={(e) => { setJobDescription(e.target.value) }}
                                    className='textarea panel__textarea'
                                    placeholder={`Paste the full job description here...\ne.g. 'Senior Frontend Engineer at Google requires proficiency in React, TypeScript, and large-scale system design...'`}
                                    maxLength={JD_MAX}
                                />
                                <div className={`char-counter ${jobDescription.length > JD_MAX * 0.9 ? 'char-counter--warn' : ''}`} aria-live='polite'>
                                    {jobDescription.length.toLocaleString()} / {JD_MAX.toLocaleString()}
                                </div>
                            </div>
                        </div>

                        {/* Right Panel - Profile */}
                        <div className='panel panel--right'>
                            <div className='panel__header'>
                                <span className='panel__step'>2</span>
                                <span className='panel__icon'><UserIcon /></span>
                                <h2>Your profile</h2>
                            </div>

                            {/* Upload Resume */}
                            <div className='upload-section'>
                                <span className='section-label'>
                                    Upload resume
                                    <span className='badge badge--best'>Best results</span>
                                </span>
                                <label
                                    className={`dropzone ${isDragging ? 'dropzone--active' : ''} ${resumeName ? 'dropzone--filled' : ''}`}
                                    htmlFor='resume'
                                    onDragOver={(e) => { e.preventDefault(); setIsDragging(true) }}
                                    onDragLeave={() => setIsDragging(false)}
                                    onDrop={handleDrop}
                                >
                                    {resumeName ? (
                                        <>
                                            <span className='dropzone__icon dropzone__icon--file'><FileIcon size={22} /></span>
                                            <span className='dropzone__text'>
                                                <span className='dropzone__title dropzone__title--file'>{resumeName}</span>
                                                <span className='dropzone__subtitle'>Click to replace</span>
                                            </span>
                                            <button type='button' className='dropzone__clear' onClick={clearResume} aria-label='Remove selected resume'>
                                                <XIcon size={16} />
                                            </button>
                                        </>
                                    ) : (
                                        <>
                                            <span className='dropzone__icon'><UploadIcon size={22} /></span>
                                            <span className='dropzone__text'>
                                                <span className='dropzone__title'><strong>Click to upload</strong> or drag &amp; drop</span>
                                                <span className='dropzone__subtitle'>PDF or DOCX · max 5MB</span>
                                            </span>
                                        </>
                                    )}
                                    <input ref={resumeInputRef} onChange={handleResumeChange} hidden type='file' id='resume' name='resume' accept='.pdf,.docx' />
                                </label>
                            </div>

                            {/* OR Divider */}
                            <div className='or-divider'><span>or</span></div>

                            {/* Quick Self-Description */}
                            <div className='self-description field'>
                                <label className='section-label' htmlFor='selfDescription'>Quick self-description</label>
                                <textarea
                                    onChange={(e) => { setSelfDescription(e.target.value) }}
                                    id='selfDescription'
                                    name='selfDescription'
                                    className='textarea panel__textarea panel__textarea--short'
                                    placeholder="Briefly describe your experience, key skills, and years of experience if you don't have a resume handy..."
                                />
                            </div>

                            {/* Info Box */}
                            <div className='info-box'>
                                <span className='info-box__icon'><InfoIcon size={16} /></span>
                                <p>Either a <strong>resume</strong> or a <strong>self-description</strong> is required to generate a personalised plan.</p>
                            </div>
                        </div>
                    </div>

                    {/* Card Footer */}
                    <div className='interview-card__footer'>
                        <span className='footer-info'>
                            <ClockIcon size={14} />
                            AI-powered strategy generation · approx. 30s
                        </span>
                        <button
                            onClick={handleGenerateReport}
                            className='button primary-button button--lg generate-btn'>
                            Generate my interview strategy
                            <ArrowRightIcon />
                        </button>
                    </div>
                </section>

                {/* Recent Reports List */}
                {reports.length > 0 && (
                    <section className='recent-reports' aria-labelledby='recent-reports-title'>
                        <div className='section-heading'>
                            <h2 id='recent-reports-title'>My recent interview plans</h2>
                            <span className='section-heading__count'>{reports.length}</span>
                        </div>
                        <ul className='reports-list'>
                            {reports.map(report => (
                                <li key={report._id}>
                                    <button type='button' className='report-item' onClick={() => navigate(`/interview/${report._id}`)}>
                                        <span className='report-item__top'>
                                            <span className='report-item__icon'><BriefcaseIcon size={16} /></span>
                                            <span className={`report-item__score ${scoreClass(report.matchScore)}`}>{report.matchScore}% match</span>
                                        </span>
                                        <h3>{report.title || 'Untitled Position'}</h3>
                                        <span className='report-item__bottom'>
                                            <span className='report-meta'><CalendarIcon size={14} />{new Date(report.createdAt).toLocaleDateString()}</span>
                                            <span className='report-item__arrow'><ArrowRightIcon size={16} /></span>
                                        </span>
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </section>
                )}
            </main>

            {/* Page Footer */}
            <footer className='page-footer'>
                <span>© {new Date().getFullYear()} Interview AI</span>
                <nav aria-label='Footer'>
                    <a href='#'>Privacy Policy</a>
                    <a href='#'>Terms of Service</a>
                    <a href='#'>Help Center</a>
                </nav>
            </footer>
        </div>
    )
}

export default Home
