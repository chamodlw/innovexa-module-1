import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Innovexa — Module 1 | News Analysis Dashboard',
  description: 'Sinhala News Categorization & Similarity Detection',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="si" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body>{children}</body>
    </html>
  )
}
