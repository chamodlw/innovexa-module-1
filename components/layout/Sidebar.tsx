'use client'
import { LayoutDashboard, FileText, Tags, GitMerge, Settings, ChevronRight, Newspaper, Layers } from 'lucide-react'

interface SidebarProps {
  activeTab: string
  onTabChange: (tab: string) => void
}

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'articles', label: 'News Articles', icon: FileText },
  { id: 'categorize', label: 'Categorize', icon: Tags },
  { id: 'similar', label: 'Similar News', icon: GitMerge },
]

export default function Sidebar({ activeTab, onTabChange }: SidebarProps) {
  return (
    <aside className="sidebar">
      {/* Logo */}
      <div className="px-6 py-5 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-accent-500 flex items-center justify-center flex-shrink-0">
            <Newspaper size={18} className="text-white" />
          </div>
          <div>
            <p className="text-white font-display font-semibold text-sm leading-tight">Innovexa</p>
            <p className="text-ink-400 text-xs leading-tight">Module 1 Dashboard</p>
          </div>
        </div>
      </div>

      {/* Module badge */}
      <div className="mx-4 mt-4 mb-2 bg-white/5 rounded-lg px-3 py-2.5 border border-white/10">
        <div className="flex items-center gap-2">
          <Layers size={14} className="text-accent-300" />
          <p className="text-accent-300 text-xs font-semibold tracking-wide uppercase">Module 1</p>
        </div>
        <p className="text-white/60 text-xs mt-0.5 leading-snug">News Categorization &amp; Similarity</p>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-2 space-y-0.5">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const active = activeTab === id
          return (
            <button
              key={id}
              onClick={() => onTabChange(id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-150 group ${
                active
                  ? 'bg-accent-500 text-white font-medium'
                  : 'text-ink-300 hover:bg-white/8 hover:text-white'
              }`}
            >
              <Icon size={16} className={active ? 'text-white' : 'text-ink-400 group-hover:text-white'} />
              <span className="flex-1 text-left">{label}</span>
              {active && <ChevronRight size={13} className="text-white/60" />}
            </button>
          )
        })}
      </nav>

      {/* Bottom */}
      <div className="p-4 border-t border-white/10">
        <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-ink-400 hover:bg-white/8 hover:text-white transition-all duration-150">
          <Settings size={15} />
          <span>API Settings</span>
        </button>
        <div className="mt-3 mx-1">
          <p className="text-ink-500 text-xs">Faculty of IT</p>
          <p className="text-ink-500 text-xs">University of Moratuwa</p>
        </div>
      </div>
    </aside>
  )
}
