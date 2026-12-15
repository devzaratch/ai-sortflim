import Image from 'next/image'
import Link from 'next/link'
import { Play } from 'lucide-react'
import type { Episode, Movie } from '@/lib/types'

export default function MovieEpisodes({ movie, episodes, sortAsc, onSortChange }: {
    movie: Movie
    episodes: Episode[]
    sortAsc: boolean
    onSortChange: () => void
}) {
    const sortedEpisodes = [...episodes].sort((a, b) =>
        sortAsc ? a.episode_number - b.episode_number : b.episode_number - a.episode_number,
    )

    return (
        <div className="lg:col-span-8 space-y-4">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
                <h2 className="text-lg font-black text-white flex items-center gap-2">รายชื่อตอน {movie.title}</h2>
                <button onClick={onSortChange} className="text-xs bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 px-3 py-1.5 rounded-xl font-bold transition flex items-center gap-1">
                    เรียง: {sortAsc ? 'EP.1 → ตอนล่าสุด 💥' : 'ตอนล่าสุด → EP.1 🔃'}
                </button>
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
                {sortedEpisodes.map((episode) => (
                    <Link
                        key={episode.id}
                        href={`/title/${encodeURIComponent(movie.title)}/watch?ep=${episode.episode_number}`}
                        className="group flex flex-col active:scale-95 transition-transform"
                    >
                        <div className="relative aspect-[3/4] rounded-xl overflow-hidden bg-zinc-900 border border-zinc-800 group-hover:border-amber-500/80 transition duration-300 shadow-md">
                            {movie.poster_url ? (
                                <Image src={movie.poster_url} alt={`EP.${episode.episode_number}`} fill sizes="(max-width: 640px) 45vw, 180px" className="object-cover group-hover:scale-105 transition duration-500" />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center text-zinc-700 text-xs">EP.{episode.episode_number}</div>
                            )}
                            <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition flex items-center justify-center">
                                <div className="w-8 h-8 rounded-full bg-amber-500 text-white flex items-center justify-center text-xs shadow-lg">
                                    <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                                </div>
                            </div>
                        </div>
                        <span className="mt-1.5 text-xs font-bold text-zinc-300 group-hover:text-amber-400 transition">EP.{episode.episode_number}</span>
                    </Link>
                ))}
            </div>
        </div>
    )
}
