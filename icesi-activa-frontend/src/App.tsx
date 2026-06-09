import { Provider } from 'react-redux'
import { PersistGate } from 'redux-persist/integration/react'
import { QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { store, persistor } from './store'
import { queryClient } from './lib/queryClient'
import AuthBootstrap from './components/AuthBootstrap'
import SocketBridge from './components/SocketBridge'
import AppRouter from './router/AppRouter'
import { Spinner } from './components/ui/Spinner'
import './styles/base.css'

const PersistLoading = (
  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', background: 'var(--bg)' }}>
    <Spinner />
  </div>
)

export default function App() {
  return (
    // QueryClientProvider envuelve todo: Redux, persist, router. Esto
    // permite que cualquier componente use useQuery/useMutation.
    <QueryClientProvider client={queryClient}>
      <Provider store={store}>
        <PersistGate loading={PersistLoading} persistor={persistor}>
          <AuthBootstrap>
            <SocketBridge />
            <AppRouter />
          </AuthBootstrap>
        </PersistGate>
      </Provider>
      {import.meta.env.DEV && (
        <ReactQueryDevtools initialIsOpen={false} buttonPosition="bottom-left" />
      )}
    </QueryClientProvider>
  )
}
