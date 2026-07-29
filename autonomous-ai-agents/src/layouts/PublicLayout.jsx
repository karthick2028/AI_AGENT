import { Outlet } from 'react-router-dom'
import Navbar from '../components/layout/Navbar'

export default function PublicLayout() {
  return (
    <>
      <div className="ai-bg" />
      {/* FIX: added overflow-x-hidden to clip any section children that
          escape their own overflow-hidden boundary (blobs, floating cards) */}
      <div className="flex flex-col min-h-screen overflow-x-hidden">
        <Navbar />
        <main className="flex-1">
          <Outlet />
        </main>
      </div>
    </>
  )
}
