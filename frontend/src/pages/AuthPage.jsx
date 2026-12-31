import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import { useDispatch } from 'react-redux'
import { Layers } from 'lucide-react'
import { login, signup } from '../services/api'
import { setTokens } from '../store/authSlice'

export default function AuthPage({ signupMode = false }) {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const location = useLocation()
  const title = signupMode ? 'Create account' : 'Log in'

  const auth = useMutation({
    mutationFn: signupMode ? signup : login,
    onSuccess(result, fields) {
      if (signupMode) {
        navigate('/login', { replace: true, state: { email: fields.email } })
      } else {
        dispatch(setTokens(result))
      }
    }
  })

  function submit(event) {
    event.preventDefault()
    if (auth.isPending) return
    const fields = Object.fromEntries(new FormData(event.currentTarget))
    fields.email = fields.email.trim()
    auth.mutate(fields)
  }

  return (
    <main className="center">
      <form className="auth-card" onSubmit={submit}>
        <div className="flex items-center gap-3 text-xl font-semibold">
          <span className="logo"><Layers size={22} /></span>DocuMind
        </div>
        <h1>{title}</h1>
        {location.state?.email && !auth.error &&
          <p role="status" className="text-sm text-emerald-300">Account created. Log in to continue.</p>}
        {signupMode && <label>Username
          <input name="username" autoComplete="username" maxLength={150} required />
        </label>}
        <label>Email
          <input type="email" name="email" autoComplete="email" defaultValue={location.state?.email} required />
        </label>
        <label>Password
          <input type="password" name="password" autoComplete={signupMode ? 'new-password' : 'current-password'} required />
        </label>
        {signupMode && <label>Confirm password
          <input type="password" name="confirm_password" autoComplete="new-password" required />
        </label>}
        {auth.error && <p role="alert" className="error text-sm">{auth.error.message}</p>}
        <button disabled={auth.isPending}>{auth.isPending ? 'Please wait…' : title}</button>
        <p className="text-center text-sm text-zinc-400">
          {signupMode ? 'Already registered? ' : 'New to DocuMind? '}
          {!auth.isPending && <Link to={signupMode ? '/login' : '/signup'}>
            {signupMode ? 'Log in' : 'Create account'}
          </Link>}
        </p>
      </form>
    </main>
  )
}
