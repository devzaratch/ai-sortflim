import Image from 'next/image'
import Link from 'next/link'
import { Flame } from 'lucide-react'
import type { Movie } from '@/lib/types'

export default function RecommendedMovies({ movies, onNavigate }: { movies: Movie[]; onNavigate: () => void }) {
    if (!movies.length) return null

    return (
        <section className="space-y-4 pt-6 border-t border-zinc-800/60">
            <h3 className="text-lg font-black text-white flex items-center gap-2">
                <span className="text-amber-500 inline-flex items-center gap-1"><Flame className="w-4 h-4" aria-hidden="true" /> เรื่องอื่นที่น่าดู</span>
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                {movies.map((movie) => (
                    <Link key={movie.id} href={`/title/${encodeURIComponent(movie.title)}/watch`} onClick={onNavigate} className="group flex flex-col">
                        <div className="relative aspect-[3/4] rounded-2xl overflow-hidden bg-zinc-900 border border-zinc-800/90 group-hover:border-amber-500/70 transition duration-300 shadow-xl">
                            {movie.poster_url ? (
                                <Image src={movie.poster_url} alt={movie.title} fill sizes="(max-width: 640px) 45vw, 15vw" className="object-cover group-hover:scale-105 transition duration-500" />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center text-zinc-700 text-xs">ไม่มีรูป</div>
                            )}
                            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-2.5">
                                <span className="text-[10px] font-bold text-amber-400 bg-black/60 px-2 py-0.5 rounded backdrop-blur">ดูเรื่องนี้ →</span>
                            </div>
                        </div>
                        <div className="mt-2 px-0.5">
                            <h4 className="text-xs sm:text-sm font-bold text-zinc-200 group-hover:text-amber-400 transition truncate">{movie.title}</h4>
                        </div>
                    </Link>
                ))}
            </div>
        </section>
    )
}
