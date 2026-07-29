import { Outlet, useLocation } from 'react-router-dom'
import Sidebar from '../components/layout/Sidebar'
import Topbar from '../components/layout/Topbar'

const pageTitles = {
  '/': 'Home',
  '/dashboard': 'Dashboard',
  '/agents': 'AI Agents',
  '/analytics': 'Analytics',
  '/tasks': 'Tasks',
  '/calendar': 'Calendar',
  '/profile': 'Profile',
  '/settings': 'Settings',
}

export default function MainLayout() {
  const { pathname } = useLocation()
  const title = pageTitles[pathname] || 'Autonomous AI Agents'

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: 'var(--color-bg)' }}>
      <Sidebar />
      <div className="flex flex-col flex-1 overflow-hidden">
        <Topbar title={title} />
        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
