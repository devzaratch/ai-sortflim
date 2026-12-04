import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'
import puppeteer from 'puppeteer'

// โหลดค่าจากไฟล์ .env.local ให้ถูกต้องเมื่อรันผ่าน PM2 หรือสคริปต์แยก
dotenv.config({ path: '.env.local' })

const BASE_URL = 'https://xn--42c6de8aao8i7a.com/'
const REFRESH_MODE = (process.env.SCRAPE_REFRESH || 'expired').toLowerCase()
const EXPIRY_SAFETY_SECONDS = 60 * 60 // ใกล้หมดอายุภายใน 1 ชม. = รีเฟรช

function isLinkExpired(url) {
    if (!url) return true
    const now = Math.floor(Date.now() / 1000)

    const cloudfront = url.match(/Expires=(\d+)/)
    if (cloudfront) {
        return Number(cloudfront[1]) - EXPIRY_SAFETY_SECONDS < now
    }

    if (url.includes('dramaboxdb.com')) {
        const token = url.match(/\/([0-9a-f]{8})\//)
        if (token) {
            return parseInt(token[1], 16) - EXPIRY_SAFETY_SECONDS < now
        }
    }

    return false
}

async function scrapeAllMovies() {
    const summary = { movies: 0, moviesFailed: 0, added: 0, updated: 0, skipped: 0, episodesFailed: 0 }
    let browser
    console.log('🚀 เริ่มต้นบอทกวาดและรีเฟรชลิงก์สตรีมมิ่งทุกเรื่องแบบอัตโนมัติ...')

    try {
        const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
        const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY
        if (!supabaseUrl || !supabaseKey) {
            throw new Error('ไม่พบ NEXT_PUBLIC_SUPABASE_URL หรือ SUPABASE_SERVICE_ROLE_KEY')
        }
        const supabase = createClient(supabaseUrl, supabaseKey, {
            auth: { persistSession: false, autoRefreshToken: false },
        })
        const { data: movies, error: movieError } = await supabase.from('movies').select('id, title')

        if (movieError) throw movieError
        summary.movies = movies.length
        if (movies.length === 0) return

        browser = await puppeteer.launch({ headless: true })
        const page = await browser.newPage()
        for (const movie of movies) {
            console.log(`\n========================================`)
            console.log(`🎬 กำลังประมวลผลเรื่อง: ${movie.title}`)
            console.log(`========================================`)

            // เจนลิงก์หน้าเว็บตอนที่ 1 อัตโนมัติจากชื่อหนังใน DB (มี /ep-1/ ต่อท้ายตามโครงสร้างจริง)
            const targetUrl = `${BASE_URL}${encodeURIComponent(movie.title)}/ep-1/`
            console.log(`🔗 Target URL: ${targetUrl}`)

            try {
                const response = await page.goto(targetUrl, { waitUntil: 'networkidle2', timeout: 30000 })
                if (!response?.ok()) throw new Error('เปิดหน้าเรื่องไม่สำเร็จ')
            } catch {
                summary.moviesFailed++
                console.log(`❌ เปิดหน้าเว็บของเรื่อง "${movie.title}" ไม่สำเร็จ (ข้ามไปเรื่องถัดไป)`)
                continue
            }

            // รอให้ container รายชื่อตอนโหลด
            try {
                await page.waitForSelector('div#api-episodes a', { timeout: 10000 })
            } catch {
                summary.moviesFailed++
                console.log(`⚠️ ไม่พบพาร์ทรายการตอน (#api-episodes) ในเรื่องนี้ ข้าม...`)
                continue
            }

            // ดึงรายชื่อตอนทั้งหมดจากหน้าเว็บ
            const episodeUrls = await page.evaluate(() => {
                const links = Array.from(document.querySelectorAll('div#api-episodes a'))
                return links.map((link, index) => ({
                    episode_number: index + 1,
                    title: link.getAttribute('title') || `ตอนที่ ${index + 1}`,
                    url: link.href,
                }))
            })

            console.log(`📦 พบทั้งหมดบนเว็บ ${episodeUrls.length} ตอน`)

            // ดึงข้อมูลตอนที่มีอยู่แล้วใน Supabase ของเรื่องนี้
            const { data: existingEpisodes, error: episodesError } = await supabase
                .from('episodes')
                .select('id, episode_number, stream_path, origin_url')
                .eq('movie_id', movie.id)

            if (episodesError || episodeUrls.length === 0) {
                summary.moviesFailed++
                console.error(`ตรวจรายการตอนของ "${movie.title}" ไม่สำเร็จ`, episodesError?.code ?? '')
                continue
            }

            const existingByNumber = new Map(existingEpisodes.map((ep) => [ep.episode_number, ep]))

            for (const ep of episodeUrls) {
                const existing = existingByNumber.get(ep.episode_number)
                const expired = existing ? isLinkExpired(existing.stream_path) : false
                const shouldRefresh = !existing || REFRESH_MODE === 'all' || (REFRESH_MODE === 'expired' && (expired || !existing.stream_path))

                if (existing && existing.origin_url && !shouldRefresh) {
                    summary.skipped++
                    continue
                }

                try {
                    const response = await page.goto(ep.url, { waitUntil: 'networkidle2', timeout: 20000 })
                    if (!response?.ok()) throw new Error('เปิดหน้าตอนไม่สำเร็จ')

                    let videoSrc = null
                    let retries = 5

                    while (retries > 0) {
                        videoSrc = await page.evaluate(() => {
                            const video = document.querySelector('video#api-video')
                            return video ? video.src : null
                        })

                        if (videoSrc && /^https?:\/\//i.test(videoSrc)) break

                        await new Promise((resolve) => setTimeout(resolve, 1000))
                        retries--
                    }

                    if (!videoSrc || !/^https?:\/\//i.test(videoSrc)) {
                        throw new Error('ไม่พบลิงก์วิดีโอ')
                    }

                    const links = { stream_path: videoSrc, origin_url: ep.url }
                    if (existing) {
                        const { error } = await supabase.from('episodes').update(links)
                            .eq('id', existing.id).select('id').single()
                        if (error) throw new Error(`อัปเดตลิงก์ไม่สำเร็จ (${error.code})`)
                        summary.updated++
                    } else {
                        const { error } = await supabase.from('episodes').insert({
                            ...links,
                            movie_id: movie.id,
                            episode_number: ep.episode_number,
                            title: ep.title,
                            access_level: ep.episode_number <= 35 ? 'free' : 'early_access',
                            is_published: true,
                        })
                        if (error) throw new Error(`เพิ่มตอนไม่สำเร็จ (${error.code})`)
                        summary.added++
                    }
                } catch (err) {
                    summary.episodesFailed++
                    console.log(`❌ พลาดตอนที่ ${ep.episode_number}: ${err.message}`)
                }
            }
        }
    } catch (err) {
        process.exitCode = 1
        console.error('❌ เกิดข้อผิดพลาดภาพรวม:', err)
    } finally {
        try {
            await browser?.close()
        } catch (err) {
            process.exitCode = 1
            console.error('ปิดเบราว์เซอร์ไม่สำเร็จ:', err)
        }
        if (summary.moviesFailed || summary.episodesFailed) process.exitCode = 1
        console.info(JSON.stringify({ event: 'episode_refresh_summary', ...summary, success: !process.exitCode }))
    }
}

scrapeAllMovies()
