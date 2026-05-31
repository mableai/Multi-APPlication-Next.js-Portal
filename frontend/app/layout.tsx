import type { Metadata } from 'next'
import './globals.css'
import Navigation from '../components/Navigation'
import ErrorBoundary from '../components/ErrorBoundary'
import LoadingSpinner from '../components/LoadingSpinner'
import { Suspense } from 'react'

export const metadata: Metadata = {
  title: '房产分析门户',
  description: '房产估值与市场分析平台',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="zh-CN">
      <body className="bg-gray-50 min-h-screen">
        <div className="flex flex-col min-h-screen">
          <Navigation />
          <main className="flex-grow container mx-auto px-4 py-8">
            <ErrorBoundary>
              <Suspense fallback={<LoadingSpinner />}>
                {children}
              </Suspense>
            </ErrorBoundary>
          </main>
          <footer className="bg-gray-800 text-white py-4 text-center">
            {/* <p>© 2024 Property Analytics Portal</p> */}
          </footer>
        </div>
      </body>
    </html>
  )
}
