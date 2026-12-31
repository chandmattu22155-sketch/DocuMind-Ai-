import { store } from '../store/store'
import { logout, setTokens } from '../store/authSlice'

const base = (import.meta.env.VITE_API_URL || '/api/').replace(/\/+$/, '')

async function request(path, body, token) {
  const headers = {}
  if (token) headers.Authorization = 'Bearer ' + token
  if (body && !(body instanceof FormData)) {
    headers['Content-Type'] = 'application/json'
    body = JSON.stringify(body)
  }

  let response
  try {
    response = await fetch(base + path, {
      method: body ? 'POST' : 'GET',
      headers, body,
      signal: AbortSignal.timeout(token && body ? 660000 : 30000)
    })
  } catch (error) {
    throw new Error(error.name === 'TimeoutError' ? 'Request timed out.' : 'Cannot reach the server.')
  }

  const data = await response.json().catch(() => null)
  if (!response.ok) {
    let message = 'Request failed. Please try again.'
    if (response.status >= 500) message = 'Service unavailable. Check Django and Ollama.'
    else if (response.status === 413) message = 'This file is too large.'
    else if (data) message = data.detail || data.error || Object.values(data).flat().join(' ')
    const error = new Error(message)
    error.status = response.status
    throw error
  }
  if (!data) throw new Error('Invalid server response. Check the API URL.')
  return data
}

export const signup = fields => request('/users/signup/', fields)

export async function login(fields) {
  const data = await request('/users/login/', fields)
  if (!data.access_token || !data.refresh_token) throw new Error('Missing login tokens.')
  return { access: data.access_token, refresh: data.refresh_token }
}

// SimpleJWT refresh uses "refresh" and "access" without the "_token" suffix.
async function renew(refresh) {
  try {
    const data = await request('/users/refresh/', { refresh })
    if (store.getState().auth.refresh !== refresh) throw new Error('Session changed.')
    if (!data.access) throw new Error('Missing access token.')
    store.dispatch(setTokens({ access: data.access, refresh: data.refresh || refresh }))
  } catch (error) {
    if ([400, 401, 403].includes(error.status) && store.getState().auth.refresh === refresh) {
      store.dispatch(logout())
    }
    throw error
  }
}

let refreshing
async function authorized(path, body) {
  const session = store.getState().auth
  if (!session.access) throw new Error('Please log in.')
  try {
    return await request(path, body, session.access)
  } catch (error) {
    if (error.status !== 401 || session.refresh !== store.getState().auth.refresh) throw error
    // Share a single refresh request and retry the original call once.
    if (session.access === store.getState().auth.access) {
      if (!refreshing) refreshing = renew(session.refresh).finally(() => { refreshing = null })
      await refreshing
    }
    const current = store.getState().auth
    if (!current.access) throw new Error('Please log in.')
    try {
      return await request(path, body, current.access)
    } catch (retryError) {
      if (retryError.status === 401 && current === store.getState().auth) store.dispatch(logout())
      throw retryError
    }
  }
}

export const getProfile = () => authorized('/users/profile/')

export async function uploadPDF(file) {
  const form = new FormData()
  form.append('file', file)
  const data = await authorized('/upload/', form)
  if (!data.document_id || data.total_chunks === 0) {
    throw new Error('Try a PDF with selectable text.')
  }
  return { id: data.document_id, name: file.name, pages: data.total_pages }
}

export async function askQuestion({ documentId, question }) {
  const data = await authorized('/ask/', { document_id: documentId, question })
  if (!data.answer?.trim()) throw new Error('No answer received. Please try again.')
  return data.answer
}
