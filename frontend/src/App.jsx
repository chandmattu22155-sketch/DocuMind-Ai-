import { Navigate, Route, Routes } from 'react-router-dom'
import { useSelector, useDispatch } from 'react-redux'
import { useQuery } from '@tanstack/react-query'
import { getProfile } from './services/api'
import { logout } from './store/authSlice'
import AuthPage from './pages/AuthPage'
import Home from './pages/Home'

function ProtectedHome() {
  const dispatch = useDispatch()
  const profile = useQuery({ queryKey: ['profile'], queryFn: getProfile })

  if (profile.isPending) return <div className="center">Loading your workspace…</div>
  if (!profile.data?.username) return (
    <div className="center">
      <p role="alert">{profile.error?.message || 'Could not read your profile.'}</p>
      <button onClick={() => profile.refetch()}>Retry</button>
      <button onClick={() => dispatch(logout())}>Logout</button>
    </div>
  )
  return <Home username={profile.data.username} onLogout={() => dispatch(logout())} />
}

export default function App() {
  const signedIn = useSelector(state => Boolean(state.auth.access))
  const home = <Navigate to="/home" replace />
  const login = <Navigate to="/login" replace />
  return (
    <Routes>
      <Route path="/signup" element={signedIn ? home : <AuthPage key="signup" signupMode />} />
      <Route path="/login" element={signedIn ? home : <AuthPage key="login" />} />
      <Route path="/home" element={signedIn ? <ProtectedHome /> : login} />
      <Route path="*" element={signedIn ? home : login} />
    </Routes>
  )
}
