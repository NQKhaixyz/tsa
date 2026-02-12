import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'TSA Master - Luyện thi TSA & HSA',
  description: 'Hệ thống luyện thi đánh giá năng lực TSA, HSA hàng đầu Việt Nam',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi">
      <body>{children}</body>
    </html>
  )
}
