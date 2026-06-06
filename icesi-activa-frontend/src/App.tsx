import { Provider } from 'react-redux'
import { PersistGate } from 'redux-persist/integration/react'
import { store, persistor } from './store'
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
    <Provider store={store}>
      <PersistGate loading={PersistLoading} persistor={persistor}>
        <AuthBootstrap>
          <SocketBridge />
          <AppRouter />
        </AuthBootstrap>
      </PersistGate>
    </Provider>
  )
}
