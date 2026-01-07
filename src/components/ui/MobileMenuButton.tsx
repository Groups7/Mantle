import { Bars3Icon, XMarkIcon } from '@heroicons/react/24/outline'

interface MobileMenuButtonProps {
  isOpen: boolean
  onClick: () => void
}

export function MobileMenuButton({ isOpen, onClick }: MobileMenuButtonProps) {
  return (
    <button
      onClick={onClick}
      className="md:hidden p-2 rounded-lg text-gray-300 hover:text-primary-200 hover:bg-primary-500/10 transition-colors focus:outline-none focus:ring-2 focus:ring-primary-400"
      aria-label="Toggle menu"
    >
      {isOpen ? (
        <XMarkIcon className="w-6 h-6" />
      ) : (
        <Bars3Icon className="w-6 h-6" />
      )}
    </button>
  )
}
