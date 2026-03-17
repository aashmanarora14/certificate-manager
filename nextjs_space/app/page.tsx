import { getServerSession } from 'next-auth/next'
import { redirect } from 'next/navigation'
import { authOptions } from '@/lib/auth'
import Link from 'next/link'
import Image from 'next/image'
import { Shield } from 'lucide-react'

export default async function Home() {
  const session = await getServerSession(authOptions)

  if (session) {
    redirect('/dashboard')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900">
      <div className="container mx-auto px-4 py-16 max-w-6xl">
        <div className="text-center mb-12">
          <div className="flex justify-center mb-6">
            <div className="relative w-32 h-32">
              <Image
                src="/logo.jpg"
                alt="Pentagon Infosec Logo"
                fill
                className="object-contain"
              />
            </div>
          </div>
          <h1 className="text-5xl font-bold text-white mb-4">
            Pentagon Infosec
          </h1>
          <p className="text-xl text-gray-300 mb-2">
            Certificate Expiry Tracker
          </p>
          <p className="text-gray-400 max-w-2xl mx-auto">
            Track and manage your IT compliance certificates with ease. Never miss an expiry date again.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 mb-12">
          <Link
            href="/login"
            className="group bg-white hover:bg-gray-50 rounded-lg p-8 shadow-xl transition-all duration-300 hover:shadow-2xl hover:-translate-y-1"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-bold text-gray-900">Sign In</h2>
              <Shield className="w-8 h-8 text-[#FF6B35] group-hover:scale-110 transition-transform" />
            </div>
            <p className="text-gray-600">
              Access your certificate dashboard and manage your compliance tracking.
            </p>
          </Link>

          <Link
            href="/signup"
            className="group bg-gradient-to-br from-[#FF6B35] to-orange-600 hover:from-orange-600 hover:to-[#FF6B35] rounded-lg p-8 shadow-xl transition-all duration-300 hover:shadow-2xl hover:-translate-y-1"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-bold text-white">Sign Up</h2>
              <Shield className="w-8 h-8 text-white group-hover:scale-110 transition-transform" />
            </div>
            <p className="text-orange-50">
              Create a new account and start tracking your certificates today.
            </p>
          </Link>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          <div className="bg-gray-800 bg-opacity-50 rounded-lg p-6 border border-gray-700">
            <h3 className="text-lg font-semibold text-white mb-2">Real-time Tracking</h3>
            <p className="text-gray-400 text-sm">
              Monitor certificate expiry dates with automatic status updates and visual indicators.
            </p>
          </div>
          <div className="bg-gray-800 bg-opacity-50 rounded-lg p-6 border border-gray-700">
            <h3 className="text-lg font-semibold text-white mb-2">Smart Alerts</h3>
            <p className="text-gray-400 text-sm">
              Get notified about expiring certificates with color-coded status badges.
            </p>
          </div>
          <div className="bg-gray-800 bg-opacity-50 rounded-lg p-6 border border-gray-700">
            <h3 className="text-lg font-semibold text-white mb-2">Easy Management</h3>
            <p className="text-gray-400 text-sm">
              Add, edit, and manage certificates with a simple and intuitive interface.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
