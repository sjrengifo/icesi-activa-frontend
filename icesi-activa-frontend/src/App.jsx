import { AuthProvider } from './context/AuthContext'
import AppRouter from './router/AppRouter'
import './styles/base.css'

export default function App() {
  return (
    <AuthProvider>
      <AppRouter />
    </AuthProvider>
  )
}
