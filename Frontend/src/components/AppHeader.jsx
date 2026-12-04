import { Link, useNavigate } from 'react-router'
import { useAuth } from '../features/auth/hooks/useAuth'
import { LogOutIcon } from './Icons'

export const Brand = ({ to = '/' }) => (
    <Link to={to} className='brand' aria-label='Interview AI home'>
        <span className='brand__mark' aria-hidden='true'>I</span>
        <span className='brand__name'>Interview<span className='brand__accent'>AI</span></span>
    </Link>
)

/**
 * Top navigation shared by authenticated pages.
 * `actions` lets a page add its own buttons before the user menu.
 */
const AppHeader = ({ actions }) => {
    const { user, handleLogout } = useAuth()
    const navigate = useNavigate()

    const onLogout = async () => {
        await handleLogout()
        navigate('/login')
    }

    const name = user?.username || user?.email || ''

    return (
        <header className='app-header'>
            <div className='app-header__inner'>
                <Brand />
                <div className='app-header__actions'>
                    {actions}
                    {name && (
                        <div className='app-header__user' title={user?.email}>
                            <span className='app-header__avatar' aria-hidden='true'>{name.charAt(0)}</span>
                            <span className='app-header__username'>{name}</span>
                        </div>
                    )}
                    <button type='button' onClick={onLogout} className='button ghost-button button--sm' aria-label='Log out'>
                        <LogOutIcon />
                        <span className='button__label'>Log out</span>
                    </button>
                </div>
            </div>
        </header>
    )
}

export default AppHeader
