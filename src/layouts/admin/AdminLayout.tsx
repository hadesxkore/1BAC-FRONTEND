import { useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import {
  Gauge,
  Shield,
  Command,
  LayoutGrid,
  AlertTriangle,
  FileText,
  UsersRound,
  Settings,
  LogOut,
  ChevronRight,
  Menu,
} from 'lucide-react'

const NAV_ITEMS = [
  { to: '/admin', label: 'Dashboard', icon: Gauge },
  { to: '/admin/i-patroller', label: 'I-Patroller', icon: Shield },
  { to: '/admin/command-center', label: 'Command Center', icon: Command },
  { to: '/admin/action-center', label: 'Action Center', icon: LayoutGrid },
  { to: '/admin/incidents', label: 'Incidents', icon: AlertTriangle },
  { to: '/admin/reports', label: 'Reports', icon: FileText },
  { to: '/admin/users', label: 'Users', icon: UsersRound },
]

function Sidebar({
  collapsed,
  onToggle,
  onCloseMobile,
  className = '',
}: {
  collapsed: boolean
  onToggle: () => void
  onCloseMobile?: () => void
  className?: string
}) {
  const targetWidth = collapsed ? 76 : 260
  return (
    <motion.aside
      className={`h-full p-2 ${className}`}
      initial={{ width: targetWidth }}
      animate={{ width: targetWidth }}
      transition={{ type: 'spring', stiffness: 260, damping: 30 }}
      onClick={(e) => {
        // Prevent closing when interacting inside
        e.stopPropagation()
      }}
    >
      <div className="h-full rounded-2xl border border-black/5 dark:border-white/10 bg-white/70 dark:bg-zinc-900/60 backdrop-blur-xl shadow-[0_10px_40px_rgba(0,0,0,0.08)] flex flex-col overflow-hidden">
        <div className="flex items-center gap-2 px-2 py-2 border-b border-black/5 dark:border-white/10">
          <button
            onClick={onToggle}
            className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-black/5 dark:bg-white/10 hover:bg-black/10 dark:hover:bg-white/15"
            aria-label="Toggle sidebar"
          >
            <ChevronRight className={`h-4 w-4 transition-transform ${collapsed ? '' : 'rotate-180'}`} />
          </button>
          <AnimatePresence initial={false}>
            {!collapsed && (
              <motion.div
                key="brand"
                initial={{ opacity: 0, x: 8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 8 }}
                transition={{ duration: 0.18 }}
                className="text-base font-semibold tracking-wide"
              >
                1BAC <span className="ml-1 text-xs font-normal opacity-70">Admin</span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <nav className="flex-1 overflow-y-auto px-2 py-2">
          <AnimatePresence initial={false}>
            {!collapsed && (
              <motion.div
                key="section-main"
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.15 }}
                className="px-2 pb-1 text-[10px] font-semibold uppercase tracking-wider text-foreground/60"
              >
                Main
              </motion.div>
            )}
          </AnimatePresence>
          <ul className="space-y-0.5">
            {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
              <li key={to}>
                <NavLink to={to} end={to === '/admin'} onClick={onCloseMobile}
                  className={({ isActive }) =>
                    [
                      'group block rounded-lg transition-colors',
                      isActive ? 'bg-blue-600 text-white' : 'text-foreground/80 hover:bg-blue-600/90 hover:text-white',
                    ].join(' ')
                  }
                >
                  {({ isActive }) => (
                    <div className="flex items-center px-2 py-1.5 text-[13px]">
                      <span
                        className={[
                          'inline-flex h-8 w-8 items-center justify-center rounded-md',
                          isActive
                            ? 'bg-white/20 text-white'
                            : 'bg-black/5 dark:bg-white/10 group-hover:bg-white/15',
                        ].join(' ')}
                      >
                        <Icon className="h-4 w-4" />
                      </span>
                      <AnimatePresence initial={false}>
                        {!collapsed && (
                          <motion.span
                            key={`label-${label}`}
                            initial={{ opacity: 0, x: 6 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 6 }}
                            transition={{ duration: 0.15 }}
                            className="ml-3 font-medium tracking-wide"
                          >
                            {label}
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </div>
                  )}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="px-2 py-2 border-t border-black/5 dark:border-white/10 grid gap-1">
          <button className="group flex items-center rounded-lg px-2 py-1.5 text-[13px] hover:bg-blue-50/70 dark:hover:bg-blue-500/10">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-black/5 dark:bg-white/10 group-hover:bg-blue-100/80 dark:group-hover:bg-blue-500/15">
              <Settings className="h-4 w-4" />
            </span>
            <AnimatePresence initial={false}>
              {!collapsed && (
                <motion.span
                  key="settings"
                  initial={{ opacity: 0, x: 6 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 6 }}
                  transition={{ duration: 0.15 }}
                  className="ml-3 font-medium tracking-wide"
                >
                  Settings
                </motion.span>
              )}
            </AnimatePresence>
          </button>
          <button className="group flex items-center rounded-lg px-2 py-1.5 text-[13px] hover:bg-blue-50/70 dark:hover:bg-blue-500/10">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-black/5 dark:bg-white/10 group-hover:bg-blue-100/80 dark:group-hover:bg-blue-500/15">
              <LogOut className="h-4 w-4" />
            </span>
            <AnimatePresence initial={false}>
              {!collapsed && (
                <motion.span
                  key="logout"
                  initial={{ opacity: 0, x: 6 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 6 }}
                  transition={{ duration: 0.15 }}
                  className="ml-3 font-medium tracking-wide"
                >
                  Logout
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        </div>
      </div>
    </motion.aside>
  )
}

export default function AdminLayout() {
  const [collapsed, setCollapsed] = useState(true)
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Top bar for mobile */}
      <div className="lg:hidden sticky top-0 z-30 bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b">
        <div className="h-14 flex items-center px-3">
          <button
            aria-label="Open menu"
            onClick={() => setMobileOpen(true)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border hover:bg-accent"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="ml-3 font-semibold">1BAC Admin</div>
        </div>
      </div>

      <div className="flex">
        {/* Desktop sidebar */}
        <div className="hidden lg:block sticky top-0 h-screen">
          <Sidebar collapsed={collapsed} onToggle={() => setCollapsed((v) => !v)} />
        </div>

        {/* Mobile overlay & sidebar */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              key="overlay"
              className="lg:hidden fixed inset-0 z-40 bg-black/40"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setMobileOpen(false)}
            >
              <motion.div
                initial={{ x: -320 }}
                animate={{ x: 0 }}
                exit={{ x: -320 }}
                transition={{ type: 'spring', stiffness: 260, damping: 30 }}
                className="absolute left-0 top-0 h-full"
              >
                <Sidebar
                  collapsed={false}
                  onToggle={() => {}}
                  onCloseMobile={() => setMobileOpen(false)}
                  className="h-full w-[85vw] max-w-[320px]"
                />
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Content */}
        <main className="min-h-screen flex-1 w-0">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
