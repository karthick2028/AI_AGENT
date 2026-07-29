import { Outlet, useLocation } from 'react-router-dom'
import Navbar from '../components/layout/Navbar'
import Sidebar from '../components/layout/Sidebar'
import Topbar from '../components/layout/Topbar'

const pageTitles = {
  '/':           'Home',
  '/dashboard':  'Dashboard',
  '/agents':     'AI Agents',
  '/analytics':  'Analytics',
  '/tasks':      'Tasks',
  '/calendar':   'Calendar',
  '/profile':    'Profile',
  '/settings':   'Settings',
}

export default function AppLayout() {
  const { pathname } = useLocation()
  const title = pageTitles[pathname] ?? 'Autonomous AI Agents'

  return (
    <>
      {/* Animated gradient background */}
      <div className="ai-bg" />

      <div className="flex flex-col h-screen overflow-hidden">
        {/* ── Top navbar (full-width, sticky) ── */}
        <Navbar />

        {/* ── Below navbar: sidebar + content ── */}
        <div className="flex flex-1 overflow-hidden">
          <Sidebar />
          <div className="flex flex-col flex-1 overflow-hidden">
            <Topbar title={title} />
            <main className="flex-1 overflow-y-auto p-6">
              <Outlet />
            </main>
          </div>
        </div>
      </div>
    </>
  )
}
