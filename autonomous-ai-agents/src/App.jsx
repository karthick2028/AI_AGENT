import { useRoutes } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { routes } from './routes'

export default function App() {
  const element = useRoutes(routes)
  return <AuthProvider>{element}</AuthProvider>
}
