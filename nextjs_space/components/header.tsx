'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useSession, signOut } from 'next-auth/react'
import { Shield, LogOut, FileText, LayoutDashboard, Users } from 'lucide-react'
import { usePathname } from 'next/navigation'

export function Header() {
  const { data: session } = useSession() || {}
  const pathname = usePathname()

  const isAdmin = session?.user?.role === 'admin'

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
      <div className="container mx-auto px-4 max-w-7xl">
        <div className="flex items-center justify-between h-16">
          <Link href="/dashboard" className="flex items-center gap-3">
            <div className="relative w-10 h-10">
              <Image
                src="/logo.jpg"
                alt="Pentagon Infosec"
                fill
                className="object-contain"
              />
            </div>
            <div className="hidden sm:block">
              <div className="text-lg font-bold text-gray-900">Pentagon Infosec</div>
              <div className="text-xs text-gray-500">Certificate Tracker</div>
            </div>
          </Link>

          <nav className="flex items-center gap-2">
            <Link
              href="/dashboard"
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${
                pathname === '/dashboard'
                  ? 'bg-[#FF6B35] text-white'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              <LayoutDashboard className="w-4 h-4" />
              <span className="hidden sm:inline">Dashboard</span>
            </Link>
            <Link
              href="/certificates"
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${
                pathname?.startsWith?.('/certificates') ?? false
                  ? 'bg-[#FF6B35] text-white'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              <FileText className="w-4 h-4" />
              <span className="hidden sm:inline">Certificates</span>
            </Link>
            {isAdmin && (
              <Link
                href="/admin/users"
                className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${
                  pathname?.startsWith?.('/admin') ?? false
                    ? 'bg-[#FF6B35] text-white'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <Users className="w-4 h-4" />
                <span className="hidden sm:inline">Users</span>
              </Link>
            )}
            {session && (
              <button
                onClick={() => signOut({ callbackUrl: '/' })}
                className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-all"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            )}
          </nav>
        </div>
      </div>
    </header>
  )
}
