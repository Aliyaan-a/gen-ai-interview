import React, { useState } from 'react'
import { Brand } from '../../../components/AppHeader'
import { CheckIcon, EyeIcon, EyeOffIcon } from '../../../components/Icons'

const HIGHLIGHTS = [
    'Tailored technical & behavioral questions',
    'Skill-gap analysis against the job description',
    'A day-by-day preparation roadmap',
]

/**
 * Split auth layout: brand story on the left, form card on the right.
 * The brand panel collapses on small screens.
 */
const AuthLayout = ({ title, subtitle, children, footer }) => {
    return (
        <main className='auth-page'>
            <aside className='auth-page__brand' aria-hidden='true'>
                <Brand to='/login' />
                <div className='auth-page__pitch'>
                    <h2>Walk into every interview <span className='highlight'>prepared.</span></h2>
                    <p>Share the role and your background. Our AI builds a focused interview plan in about 30 seconds.</p>
                    <ul>
                        {HIGHLIGHTS.map(item => (
                            <li key={item}><span><CheckIcon size={14} /></span>{item}</li>
                        ))}
                    </ul>
                </div>
                <p className='auth-page__fineprint'>Powered by generative AI</p>
            </aside>

            <section className='auth-page__panel'>
                <div className='form-container'>
                    <div className='auth-page__mobile-brand'><Brand to='/login' /></div>
                    <header className='form-container__header'>
                        <h1>{title}</h1>
                        {subtitle && <p>{subtitle}</p>}
                    </header>
                    {children}
                    {footer && <p className='form-container__footer'>{footer}</p>}
                </div>
            </section>
        </main>
    )
}

/** Field with a leading icon. */
export const AuthField = ({ id, label, icon, ...inputProps }) => (
    <div className='field'>
        <label className='field__label' htmlFor={id}>{label}</label>
        <div className='field__control'>
            <span className='field__icon'>{icon}</span>
            <input id={id} name={id} className='input input--with-icon' {...inputProps} />
        </div>
    </div>
)

/** Password field with show/hide toggle. */
export const PasswordField = ({ id = 'password', label = 'Password', icon, ...inputProps }) => {
    const [ visible, setVisible ] = useState(false)
    return (
        <div className='field'>
            <label className='field__label' htmlFor={id}>{label}</label>
            <div className='field__control'>
                <span className='field__icon'>{icon}</span>
                <input
                    id={id}
                    name={id}
                    type={visible ? 'text' : 'password'}
                    className='input input--with-icon input--with-action'
                    {...inputProps}
                />
                <button
                    type='button'
                    className='field__action'
                    onClick={() => setVisible(v => !v)}
                    aria-label={visible ? 'Hide password' : 'Show password'}
                    aria-pressed={visible}
                >
                    {visible ? <EyeOffIcon /> : <EyeIcon />}
                </button>
            </div>
        </div>
    )
}

export default AuthLayout
