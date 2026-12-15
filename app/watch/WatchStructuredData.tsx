import type { Episode, Movie } from '@/lib/types'
import { getSiteUrl } from '@/lib/site-url'

export default function WatchStructuredData({ movie, episode }: { movie: Movie | null; episode: Episode | null }) {
    if (!movie || !episode) return null

    const siteUrl = getSiteUrl()

    return (
        <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
                __html: JSON.stringify({
                    '@context': 'https://schema.org',
                    '@type': 'VideoObject',
                    name: `${movie.title} EP.${episode.episode_number}`,
                    description: movie.description || undefined,
                    url: `${siteUrl}/watch?movieId=${movie.id}&episode=${episode.episode_number}`,
                    thumbnailUrl: movie.poster_url || undefined,
                    uploadDate: episode.created_at,
                    isPartOf: {
                        '@type': 'TVSeries',
                        name: movie.title,
                        url: `${siteUrl}/title/${encodeURIComponent(movie.title)}`,
                    },
                }),
            }}
        />
    )
}
