'use client'
import { Bell, Search } from 'lucide-react'

interface HeaderProps {
  title: string
  subtitle?: string
}

export default function Header({ title, subtitle }: HeaderProps) {
  return (
    <header className="bg-white border-b border-gray-200 px-8 py-4 flex items-center justify-between sticky top-0 z-10">
      <div>
        <h1 className="font-display font-semibold text-ink-900 text-lg leading-tight">{title}</h1>
        {subtitle && <p className="text-ink-400 text-xs mt-0.5">{subtitle}</p>}
      </div>
      <div className="flex items-center gap-3">
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
          <input
            type="text"
            placeholder="Search articles..."
            className="pl-8 pr-3 py-1.5 text-sm bg-gray-50 border border-gray-200 rounded-lg w-48 focus:outline-none focus:ring-2 focus:ring-accent-300 focus:border-accent-400 transition-all"
          />
        </div>
        <button className="relative w-8 h-8 rounded-lg bg-gray-50 border border-gray-200 flex items-center justify-center hover:bg-gray-100 transition-colors">
          <Bell size={14} className="text-ink-500" />
          <span className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-accent rounded-full border border-white" />
        </button>
        <div className="w-8 h-8 rounded-lg bg-ink-800 flex items-center justify-center">
          <span className="text-white text-xs font-semibold">IN</span>
        </div>
      </div>
    </header>
  )
}
