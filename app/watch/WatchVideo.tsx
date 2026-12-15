import { useRef, type RefObject } from 'react'
import type { Episode } from '@/lib/types'
import { reportPlayback } from '@/lib/playback-metrics'

export default function WatchVideo({ episode, videoRef, onEnded, onError }: {
    episode: Episode
    videoRef: RefObject<HTMLVideoElement | null>
    onEnded: () => void
    onError: () => void
}) {
    const playbackAttempts = useRef(new WeakMap<HTMLVideoElement, { startedAt: number; playing: boolean }>()).current

    return (
        <video
            ref={videoRef}
            key={episode.id || episode.stream_path}
            className="w-full h-full object-cover"
            controls
            autoPlay
            playsInline
            preload="metadata"
            controlsList="nodownload"
            src={episode.stream_path ?? undefined}
            onEnded={onEnded}
            onPlay={(event) => {
                const video = event.currentTarget
                if (playbackAttempts.has(video)) return
                playbackAttempts.set(video, { startedAt: performance.now(), playing: false })
                reportPlayback(episode, { event: 'play_attempt' })
            }}
            onPlaying={(event) => {
                const attempt = playbackAttempts.get(event.currentTarget)
                if (!attempt || attempt.playing) return
                attempt.playing = true
                reportPlayback(episode, {
                    event: 'play_started',
                    startupMs: Math.round(performance.now() - attempt.startedAt),
                })
            }}
            onError={(event) => {
                const video = event.currentTarget
                if (!video.hasAttribute('src')) return
                const attempt = playbackAttempts.get(video)
                reportPlayback(episode, {
                    event: 'video_error',
                    phase: attempt?.playing ? 'playback' : attempt ? 'startup' : 'load',
                    code: video.error?.code ?? 0,
                })
                onError()
            }}
        >
            เบราว์เซอร์ของคุณไม่รองรับการเล่นวิดีโอ
        </video>
    )
}
