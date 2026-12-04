import React,{useState} from 'react'
import { useNavigate, Link } from 'react-router'
import "../auth.form.scss"
import { useAuth } from '../hooks/useAuth'
import AuthLayout, { AuthField, PasswordField } from '../components/AuthLayout'
import LoadingScreen from '../../../components/LoadingScreen'
import { UserIcon, MailIcon, LockIcon, ArrowRightIcon } from '../../../components/Icons'

const Register = () => {

    const navigate = useNavigate()
    const [ username, setUsername ] = useState("")
    const [ email, setEmail ] = useState("")
    const [ password, setPassword ] = useState("")

    const {loading,handleRegister} = useAuth()

    const handleSubmit = async (e) => {
        e.preventDefault()
        await handleRegister({username,email,password})
        navigate("/")
    }

    if(loading){
        return (<LoadingScreen title='Creating your account…' />)
    }

    return (
        <AuthLayout
            title='Create your account'
            subtitle='Get a personalised interview plan in minutes.'
            footer={<>Already have an account?<Link to={"/login"} >Log in</Link></>}
        >
            <form onSubmit={handleSubmit}>
                <AuthField
                    id='username'
                    label='Username'
                    icon={<UserIcon />}
                    onChange={(e) => { setUsername(e.target.value) }}
                    type='text'
                    autoComplete='username'
                    placeholder='Choose a username'
                    required
                />
                <AuthField
                    id='email'
                    label='Email'
                    icon={<MailIcon />}
                    onChange={(e) => { setEmail(e.target.value) }}
                    type='email'
                    autoComplete='email'
                    placeholder='you@example.com'
                    required
                />
                <PasswordField
                    icon={<LockIcon />}
                    onChange={(e) => { setPassword(e.target.value) }}
                    autoComplete='new-password'
                    placeholder='Create a password'
                    required
                />

                <button className='button primary-button button--lg button--block' >
                    Create account
                    <ArrowRightIcon />
                </button>
            </form>
        </AuthLayout>
    )
}

export default Register
