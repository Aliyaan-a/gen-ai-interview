import React,{useState} from 'react'
import { useNavigate, Link } from 'react-router'
import "../auth.form.scss"
import { useAuth } from '../hooks/useAuth'
import AuthLayout, { AuthField, PasswordField } from '../components/AuthLayout'
import LoadingScreen from '../../../components/LoadingScreen'
import { MailIcon, LockIcon, ArrowRightIcon } from '../../../components/Icons'

const Login = () => {

    const { loading, handleLogin } = useAuth()
    const navigate = useNavigate()

    const [ email, setEmail ] = useState("")
    const [ password, setPassword ] = useState("")

    const handleSubmit = async (e) => {
        e.preventDefault()
        await handleLogin({email,password})
        navigate('/')
    }

    if(loading){
        return (<LoadingScreen title='Signing you in…' />)
    }


    return (
        <AuthLayout
            title='Welcome back'
            subtitle='Log in to continue preparing for your next interview.'
            footer={<>Don't have an account?<Link to={"/register"} >Create one</Link></>}
        >
            <form onSubmit={handleSubmit}>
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
                    autoComplete='current-password'
                    placeholder='Enter your password'
                    required
                />
                <button className='button primary-button button--lg button--block' >
                    Log in
                    <ArrowRightIcon />
                </button>
            </form>
        </AuthLayout>
    )
}

export default Login
