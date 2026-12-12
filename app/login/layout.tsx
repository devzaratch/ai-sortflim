import type { Metadata } from 'next'

export const metadata: Metadata = {
    title: 'เข้าสู่ระบบ',
    robots: {
        index: false,
        follow: false,
    },
}

export default function LoginLayout({ children }: LayoutProps<'/login'>) {
    return children
}
