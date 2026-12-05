import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
    testDir: './e2e',
    testMatch: 'pages.spec.ts',
    grep: /หน้าดูแยกตอนว่างจากข้อผิดพลาดและลองเล่นตอนเดิมด้วยลิงก์ล่าสุด/,
    fullyParallel: false,
    workers: 1,
    timeout: 60_000,
    retries: 1,
    use: {
        ...devices['Desktop Chrome'],
        baseURL: 'https://ai-sortflim.vercel.app',
        serviceWorkers: 'block',
        trace: 'on-first-retry',
    },
})
