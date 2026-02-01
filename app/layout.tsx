import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Football Celebration Generator',
  description: 'Generate ultra-realistic football celebration photos',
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
