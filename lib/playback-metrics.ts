import type { Episode } from './types'

export type PlaybackMetric =
    | { event: 'play_attempt' }
    | { event: 'play_started'; startupMs: number }
    | { event: 'video_error'; phase: 'load' | 'startup' | 'playback'; code: number }

export function reportPlayback(episode: Pick<Episode, 'movie_id' | 'episode_number'>, metric: PlaybackMetric) {
    void fetch('/api/playback-metrics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            ...metric,
            movieId: episode.movie_id,
            episodeNumber: episode.episode_number,
        }),
        keepalive: true,
    }).catch(() => {
        // การส่งสถิติล้มเหลวได้โดยไม่กระทบการดูวิดีโอ
    })
}
