import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'AI Call Answering Agent',
  description: 'Intelligent voice-based call answering system',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
