import { createSlice } from '@reduxjs/toolkit'

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    access: sessionStorage.getItem('dm.access'),
    refresh: sessionStorage.getItem('dm.refresh')
  },
  reducers: {
    setTokens(state, action) {
      state.access = action.payload.access
      state.refresh = action.payload.refresh
    },
    logout(state) {
      state.access = null
      state.refresh = null
    }
  }
})

export const { setTokens, logout } = authSlice.actions
export default authSlice.reducer
