import './globals.css'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Figma Font Picker',
  description: 'A Figma-style font picker with Google Fonts integration',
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