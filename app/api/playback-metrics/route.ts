import type { PlaybackMetric } from '@/lib/playback-metrics'

const MAX_BODY_BYTES = 512
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export async function POST(request: Request) {
    const fetchSite = request.headers.get('sec-fetch-site')
    if (fetchSite && fetchSite !== 'same-origin') return new Response(null, { status: 403 })
    if (request.headers.get('content-type')?.split(';')[0].trim() !== 'application/json') {
        return new Response(null, { status: 415 })
    }

    const reader = request.body?.getReader()
    if (!reader) return new Response(null, { status: 400 })

    let payload: Record<string, unknown>
    try {
        const buffer = new Uint8Array(MAX_BODY_BYTES)
        let offset = 0
        for (;;) {
            const { done, value } = await reader.read()
            if (done) break
            if (offset + value.byteLength > MAX_BODY_BYTES) {
                await reader.cancel()
                return new Response(null, { status: 413 })
            }
            buffer.set(value, offset)
            offset += value.byteLength
        }
        const parsed: unknown = JSON.parse(new TextDecoder().decode(buffer.subarray(0, offset)))
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
            return new Response(null, { status: 400 })
        }
        payload = parsed as Record<string, unknown>
    } catch {
        return new Response(null, { status: 400 })
    }

    const { event, movieId, episodeNumber, startupMs, phase, code } = payload
    if (typeof movieId !== 'string' || !UUID.test(movieId) ||
        typeof episodeNumber !== 'number' || !Number.isSafeInteger(episodeNumber) || episodeNumber < 1) {
        return new Response(null, { status: 400 })
    }

    let metric: PlaybackMetric
    if (event === 'play_attempt') {
        metric = { event }
    } else if (event === 'play_started' && typeof startupMs === 'number' && Number.isSafeInteger(startupMs) && startupMs >= 0) {
        metric = { event, startupMs }
    } else if (event === 'video_error' && (phase === 'load' || phase === 'startup' || phase === 'playback') &&
        typeof code === 'number' && Number.isInteger(code) && code >= 0 && code <= 4) {
        metric = { event, phase, code }
    } else {
        return new Response(null, { status: 400 })
    }

    console.info(JSON.stringify({ source: 'playback', movieId, episodeNumber, ...metric }))
    return new Response(null, { status: 204 })
}
