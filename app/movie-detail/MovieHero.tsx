import Image from 'next/image'
import Link from 'next/link'
import { Play } from 'lucide-react'
import type { Movie } from '@/lib/types'

export default function MovieHero({ movie, episodeCount, genreTags, lastWatchedEp, isBookmarked, onBookmark, onShare }: {
    movie: Movie
    episodeCount: number
    genreTags: string[]
    lastWatchedEp: number
    isBookmarked: boolean
    onBookmark: () => void
    onShare: () => void
}) {
    const watchUrl = `/title/${encodeURIComponent(movie.title)}/watch`

    return (
        <section className="relative w-full rounded-3xl overflow-hidden p-6 sm:p-8 md:p-10 border border-zinc-800/80 shadow-2xl flex flex-col md:flex-row gap-8 items-center md:items-start">
            {movie.poster_url && (
                <div className="absolute inset-0 z-0">
                    <Image src={movie.poster_url} alt="" fill sizes="100vw" className="object-cover filter blur-2xl scale-125 opacity-40" aria-hidden="true" />
                    <div className="absolute inset-0 bg-gradient-to-r from-[#0b0b0d]/90 via-[#0b0b0d]/70 to-[#0b0b0d]/80 backdrop-blur-md" />
                </div>
            )}

            <div className="w-44 sm:w-56 aspect-[3/4] rounded-2xl overflow-hidden shadow-2xl border-2 border-amber-500/60 flex-shrink-0 relative z-10 group">
                {movie.poster_url ? (
                    <Image src={movie.poster_url} alt={movie.title} fill sizes="224px" className="object-cover" priority />
                ) : (
                    <div className="w-full h-full bg-zinc-900 flex items-center justify-center text-zinc-600 text-xs">ไม่มีรูปโปสเตอร์</div>
                )}
            </div>

            <div className="flex-1 space-y-5 relative z-10">
                <div>
                    <div className="flex items-center gap-2 mb-2">
                        {movie.is_completed && <span className="bg-emerald-500/20 text-emerald-400 text-[10px] font-black px-2 py-0.5 rounded border border-emerald-500/30">จบแล้ว</span>}
                    </div>
                    <h1 className="text-2xl sm:text-3xl md:text-4xl font-black text-white tracking-tight leading-snug">
                        {movie.title} <span className="text-lg sm:text-xl md:text-2xl text-zinc-300 font-bold">
                            (ดูครบทุกตอน EP.1-{episodeCount}{movie.is_completed ? ' (จบ)' : ''})
                        </span>
                    </h1>
                    <div className="flex flex-wrap items-center gap-2 mt-2.5">
                        {genreTags.map((tag, index) => (
                            <Link key={index} href={`/movies?genre=${encodeURIComponent(tag)}`} className="bg-zinc-800/90 text-zinc-300 text-[11px] font-bold px-3 py-1 rounded-lg border border-zinc-700/60 backdrop-blur-sm hover:text-white hover:border-amber-500/60 hover:bg-zinc-700/90 transition">
                                {tag}
                            </Link>
                        ))}
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-6 text-xs border-y border-zinc-700/60 py-3 bg-black/20 px-4 rounded-xl backdrop-blur-sm">
                    <div>
                        <p className="text-lg font-black text-white">{episodeCount}</p>
                        <p className="text-[11px] text-zinc-400">ตอนรวม</p>
                    </div>
                    <div className="border-l border-zinc-700 pl-6">
                        <p className="text-lg font-black text-white">ตามคลิป</p>
                        <p className="text-[11px] text-zinc-400">ความยาว</p>
                    </div>
                    <div className="border-l border-zinc-700 pl-6">
                        <p className="text-lg font-black text-amber-400">{lastWatchedEp}/{episodeCount}</p>
                        <p className="text-[11px] text-zinc-400">ดูแล้ว</p>
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                    <Link href={`${watchUrl}?ep=${lastWatchedEp}`} className="bg-amber-500 hover:bg-amber-400 text-white font-extrabold px-6 py-2.5 rounded-xl transition flex items-center gap-2 shadow-lg shadow-amber-500/30 text-xs sm:text-sm transform active:scale-95 min-h-11">
                        <Play className="w-4 h-4 fill-current" aria-hidden="true" /> ดูต่อ EP.{lastWatchedEp}
                    </Link>
                    <Link href={`${watchUrl}?ep=1`} className="bg-zinc-800/80 hover:bg-zinc-700 text-zinc-200 font-bold px-5 py-2.5 rounded-xl transition text-xs sm:text-sm border border-zinc-700/60 flex items-center gap-1.5 backdrop-blur-sm">
                        <span>⏭</span> เริ่ม EP.1
                    </Link>
                    <button onClick={onBookmark} className={`px-4 py-2.5 rounded-xl text-xs font-bold transition border flex items-center gap-1.5 backdrop-blur-sm ${isBookmarked ? 'bg-rose-500/20 text-rose-400 border-rose-500/40' : 'bg-zinc-800/80 hover:bg-zinc-700 text-zinc-300 border-zinc-700/60'}`}>
                        <span>{isBookmarked ? '♥' : '♡'}</span>
                        <span>{isBookmarked ? 'เก็บแล้ว' : 'เก็บเรื่องนี้'}</span>
                    </button>
                    <button onClick={onShare} className="bg-zinc-800/80 hover:bg-zinc-700 text-zinc-300 font-bold px-4 py-2.5 rounded-xl transition text-xs border border-zinc-700/60 flex items-center gap-1.5 backdrop-blur-sm">
                        <span>↗</span> แชร์
                    </button>
                </div>
                <p className="text-[11px] text-zinc-400">ดูไปแล้ว {lastWatchedEp} จาก {episodeCount} ตอน</p>
            </div>
        </section>
    )
}
