import { expect, test } from '@playwright/test'

/**
 * E2E หลักของเว็บ — ทดสอบหน้าสำคัญบนข้อมูลจริงใน Supabase
 * เรื่องทดสอบ: "ปรารถนาอัลฟ่าต้องห้าม" (มี 58 ตอน)
 */

const TEST_TITLE = 'ปรารถนาอัลฟ่าต้องห้าม'
const TEST_TITLE_URL = `/title/${encodeURIComponent(TEST_TITLE)}`

test('หน้าดูแยกตอนว่างจากข้อผิดพลาดและลองเล่นตอนเดิมด้วยลิงก์ล่าสุด', async ({ page }) => {
    const requestedMovieId = '6ab796fe-a55a-4b38-917f-423b22e80361'
    const fixtureMovieId = '00000000-0000-4000-8000-000000000001'
    let stage: 'load-error' | 'empty' | 'broken' | 'ready' = 'load-error'
    const metrics: { event: string; episodeNumber: number; startupMs?: number; status: number }[] = []
    page.on('response', (response) => {
        if (new URL(response.url()).pathname === '/api/playback-metrics') {
            const metric = { ...response.request().postDataJSON(), status: response.status() }
            metrics.push(metric)
            console.info('Playback metric response:', JSON.stringify(metric))
        }
    })

    await page.route('**/rest/v1/**', async (route) => {
        const url = new URL(route.request().url())
        if (url.pathname.endsWith('/movies')) {
            const exactId = url.searchParams.get('id') === `eq.${requestedMovieId}`
            return route.fulfill({ json: exactId ? [{ id: fixtureMovieId, title: TEST_TITLE }] : [] })
        }
        if (!url.pathname.endsWith('/episodes')) return route.fulfill({ status: 204 })
        if (stage === 'load-error') return route.fulfill({ status: 400, json: { message: 'Fixture unavailable' } })
        if (stage === 'empty') return route.fulfill({ json: [] })
        return route.fulfill({
            json: [
                { id: 'episode-1', movie_id: fixtureMovieId, episode_number: 1, access_level: 'free', stream_path: null },
                {
                    id: 'episode-2',
                    movie_id: fixtureMovieId,
                    episode_number: 2,
                    access_level: 'free',
                    stream_path: stage === 'broken' ? '/watch-fixture-broken.mp4' : '/watch-fixture.wav',
                },
            ],
        })
    })
    await page.route('**/watch-fixture-broken.mp4', (route) => route.abort())
    // สร้าง PCM หนึ่งวินาทีให้ Chromium เล่นจริงโดยไม่เรียกเว็บวิดีโอภายนอก
    const pcm = Buffer.alloc(44 + 8_000 * 2)
    pcm.write('RIFF', 0)
    pcm.writeUInt32LE(pcm.length - 8, 4)
    pcm.write('WAVEfmt ', 8)
    pcm.writeUInt32LE(16, 16)
    pcm.writeUInt16LE(1, 20)
    pcm.writeUInt16LE(1, 22)
    pcm.writeUInt32LE(8_000, 24)
    pcm.writeUInt32LE(16_000, 28)
    pcm.writeUInt16LE(2, 32)
    pcm.writeUInt16LE(16, 34)
    pcm.write('data', 36)
    pcm.writeUInt32LE(pcm.length - 44, 40)
    await page.route('**/watch-fixture.wav', (route) => route.fulfill({ contentType: 'audio/wav', body: pcm }))

    await page.goto(`${TEST_TITLE_URL}/watch?ep=2`)
    await expect(page.getByText('โหลดรายการตอนไม่สำเร็จ')).toBeVisible()
    await expect(page.locator('video')).toHaveCount(0)

    stage = 'empty'
    await page.getByRole('button', { name: 'ลองโหลดอีกครั้ง' }).click()
    await expect(page.getByText('เรื่องนี้ยังไม่มีตอนให้รับชม')).toBeVisible()
    await expect(page.locator('video')).toHaveCount(0)

    stage = 'broken'
    await page.getByRole('button', { name: 'ลองโหลดอีกครั้ง' }).click()
    await expect(page.getByText('เล่นวิดีโอตอนนี้ไม่ได้')).toBeVisible()
    await expect.poll(() => metrics, { message: `Video error metric responses: ${JSON.stringify(metrics)}` })
        .toContainEqual(expect.objectContaining({ event: 'video_error', episodeNumber: 2, status: 204 }))

    stage = 'ready'
    await page.getByRole('button', { name: 'ลองเล่นอีกครั้ง' }).click()
    await expect(page.getByRole('heading', { level: 1 })).toContainText('EP.2')
    const video = page.locator('video')
    await expect(video).toHaveAttribute('src', '/watch-fixture.wav')
    await video.evaluate(async (element: HTMLVideoElement) => {
        element.muted = true
        await element.play()
    })
    await expect.poll(() => metrics.some((metric) =>
        metric.event === 'play_started' && metric.episodeNumber === 2 && metric.status === 204 &&
        typeof metric.startupMs === 'number')).toBe(true)
})

test.describe('หน้าแรก', () => {
    test('โหลดหน้าแรกได้ มีแถบ Top 10 และการ์ดเรื่อง', async ({ page }) => {
        await page.goto('/')
        await expect(page).toHaveTitle(/ละคร AI|ซีรีส์ AI/)

        // ส่วนยอดนิยม Top 10
        await expect(page.getByText('ยอดนิยม Top 10')).toBeVisible()

        // การ์ดเรื่อง (ลิงก์ไปหน้า /title/...)
        const cards = page.locator('a[href^="/title/"]')
        await expect(cards.first()).toBeVisible()
    })
})

test.describe('หน้ารายการ + ค้นหา', () => {
    test('/movies แสดงการ์ดเรื่องอย่างน้อย 1 เรื่อง', async ({ page }) => {
        await page.goto('/movies')
        await expect(page.locator('a[href^="/title/"]').first()).toBeVisible()
    })

    test('ค้นหาด้วยชื่อเรื่องทดสอบ เจอเรื่องนั้น', async ({ page }) => {
        await page.goto(`/movies?search=${encodeURIComponent(TEST_TITLE)}`)
        await expect(page.getByText(TEST_TITLE).first()).toBeVisible()
    })
})

test.describe('หน้ารายละเอียดแบบ slug', () => {
    test(`/title/<ชื่อเรื่อง> มี H1 ชื่อเรื่อง + รายการตอน`, async ({ page }) => {
        await page.goto(TEST_TITLE_URL)

        const h1 = page.locator('h1')
        await expect(h1).toContainText(TEST_TITLE)

        // มีปุ่ม/การ์ดตอน (EP.)
        await expect(page.getByText(/EP\.\d+/).first()).toBeVisible()
    })

    test('slug ที่ไม่ตรงชื่อเรื่อง แสดงหน้า 404', async ({ page }) => {
        // PPR: shell ตอบ 200 แล้วสตรีม UI not-found ตามมา — เช็คที่เนื้อหาแทน status
        await page.goto('/title/ชื่อเรื่องไม่มีจริง-xyz')
        await expect(page.getByText('ไม่พบหน้าที่คุณต้องการ')).toBeVisible({ timeout: 30_000 })
    })
})

test.describe('route เก่า redirect ไป slug', () => {
    test('/watch?movieId= ของเรื่องทดสอบ (id คงที่ในชุดข้อมูล) พาไปหน้าดู canonical', async ({ page }) => {
        await page.goto('/watch?movieId=6ab796fe-a55a-4b38-917f-423b22e80361&ep=3')
        await expect(page).toHaveURL(/\/title\/[^/]+\/watch/, { timeout: 20_000 })
        await expect(page).toHaveURL(/ep=3/)
    })

    test('/watch ไม่มี movieId → แสดงหน้า 404', async ({ page }) => {
        await page.goto('/watch')
        await expect(page.getByText('ไม่พบหน้าที่คุณต้องการ')).toBeVisible({ timeout: 30_000 })
    })
})
