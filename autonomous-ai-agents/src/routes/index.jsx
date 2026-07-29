import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import AppLayout from '../layouts/AppLayout'
import PublicLayout from '../layouts/PublicLayout'
import Home from '../pages/Home'
import Login from '../pages/Login'
import Register from '../pages/Register'
import Dashboard from '../pages/Dashboard'
import Agents from '../pages/Agents'
import Analytics from '../pages/Analytics'
import Tasks from '../pages/Tasks'
import Calendar from '../pages/Calendar'
import Profile from '../pages/Profile'
import Settings from '../pages/Settings'
import Documents from '../pages/Documents'
import Chat from '../pages/Chat'
import KnowledgeAgent from '../pages/KnowledgeAgent'

function RequireAuth({ children }) {
  const { user } = useAuth()
  return user ? children : <Navigate to="/login" replace />
}

export const routes = [
  {
    path: '/',
    element: <PublicLayout />,
    children: [
      { index: true, element: <Home /> },
    ],
  },
  { path: '/login',    element: <Login />    },
  { path: '/register', element: <Register /> },
  {
    path: '/',
    element: <RequireAuth><AppLayout /></RequireAuth>,
    children: [
      { path: 'dashboard', element: <Dashboard /> },
      { path: 'agents',    element: <Agents />    },
      { path: 'analytics', element: <Analytics /> },
      { path: 'tasks',     element: <Tasks />     },
      { path: 'calendar',  element: <Calendar />  },
      { path: 'profile',   element: <Profile />   },
      { path: 'settings',   element: <Settings />   },
      { path: 'documents',  element: <Documents />  },
      { path: 'chat',            element: <Chat />           },
      { path: 'knowledge-agent', element: <KnowledgeAgent /> },
    ],
  },
]
