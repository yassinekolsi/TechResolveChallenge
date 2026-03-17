import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'EyeQ — Shaping Conscience',
  description: 'AI-powered security monitoring and incident detection platform',
  icons: {
    icon: '/eyeq-logo.svg',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className="font-sans antialiased">
        {children}
      </body>
    </html>
  )
}
