import { configureStore } from '@reduxjs/toolkit'
import auth from './authSlice'

export const store = configureStore({
  reducer: { auth },
  devTools: false
})

// Keep this tab signed in on refresh. Remove both tokens on logout.
store.subscribe(() => {
  const { access, refresh } = store.getState().auth
  if (access && refresh) {
    sessionStorage.setItem('dm.access', access)
    sessionStorage.setItem('dm.refresh', refresh)
  } else {
    sessionStorage.removeItem('dm.access')
    sessionStorage.removeItem('dm.refresh')
  }
})
