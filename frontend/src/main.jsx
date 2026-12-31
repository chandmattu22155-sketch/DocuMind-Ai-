import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { BrowserRouter } from 'react-router-dom'
import { store } from './store/store'
import App from './App'
import './index.css'

const client = new QueryClient({
  defaultOptions: {
    queries: { retry: false, staleTime: 60000 },
    mutations: { retry: false, gcTime: 0 }
  }
})

store.subscribe(() => {
  if (!store.getState().auth.access) client.clear()
})

createRoot(document.getElementById('root')).render(
  <Provider store={store}>
    <QueryClientProvider client={client}>
      <BrowserRouter><App /></BrowserRouter>
    </QueryClientProvider>
  </Provider>
)
