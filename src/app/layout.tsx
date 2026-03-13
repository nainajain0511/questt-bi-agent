import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Questt BI Agent — AI Business Intelligence',
  description: 'Enterprise-grade AI agents that 10x your data intelligence',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
