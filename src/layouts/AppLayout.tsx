import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import { Sidebar } from '@/components/nav/Sidebar'
import { Topbar } from '@/components/nav/Topbar'
import { MobileMenuButton } from '@/components/ui/MobileMenuButton'

export function AppLayout() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen)
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-cyber-black transition-colors duration-300">
      <div className="flex">
        {/* Mobile Sidebar Overlay */}
        {isMobileMenuOpen && (
          <div
            className="fixed inset-0 z-40 md:hidden bg-black bg-opacity-50"
            onClick={() => setIsMobileMenuOpen(false)}
          />
        )}

        {/* Mobile Sidebar */}
        <div className={`fixed inset-y-0 left-0 z-50 w-64 transform transition-transform duration-300 ease-in-out md:hidden ${
          isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}>
          <Sidebar />
        </div>

        {/* Desktop Sidebar - Fixed positioned */}
        <div className="hidden md:block">
          <Sidebar />
        </div>

        {/* Main content */}
        <div className="flex-1 flex flex-col min-w-0 md:ml-64">
          {/* Topbar with mobile menu button */}
          <div className="sticky top-0 z-30">
            <div className="flex items-center justify-between px-4 py-2 md:hidden bg-white dark:bg-cyber-dark border-b border-gray-200 dark:border-primary-300">
              <MobileMenuButton isOpen={isMobileMenuOpen} onClick={toggleMobileMenu} />
              <h1 className="text-lg font-bold text-white">Group7</h1>
              <div className="w-10" /> {/* Spacer for centering */}
            </div>
            <Topbar />
          </div>

          {/* Page content */}
          <main className="flex-1 p-4 sm:p-6 lg:p-8 bg-gray-50 dark:bg-cyber-black transition-colors duration-300">
            <div className="max-w-7xl mx-auto">
              <Outlet />
            </div>
          </main>
        </div>
      </div>
    </div>
  )
}
