import Image from 'next/image'
import Link from 'next/link'
import type { Episode, Movie } from '@/lib/types'

export default function MovieSidebar({ movie, episodes, genreTags, similarMovies }: {
    movie: Movie
    episodes: Episode[]
    genreTags: string[]
    similarMovies: Movie[]
}) {
    return (
        <div className="lg:col-span-4 space-y-6">
            <div className="bg-zinc-900/50 border border-zinc-800/80 rounded-2xl p-5 space-y-2">
                <h3 className="text-sm font-bold text-white">เรื่องย่อ {movie.title}</h3>
                <p className="text-xs text-zinc-400 leading-relaxed">
                    {movie.description || 'ยังไม่มีรายละเอียดเรื่องย่อสำหรับละครเรื่องนี้'}
                </p>
            </div>

            <div className="bg-zinc-900/50 border border-zinc-800/80 rounded-2xl p-5 space-y-3">
                <h3 className="text-sm font-bold text-white border-b border-zinc-800 pb-2">ข้อมูลเรื่อง</h3>
                <div className="space-y-2 text-xs">
                    <InfoRow label="สถานะ" value={movie.is_completed ? 'จบแล้ว' : 'ยังไม่จบ'} valueClassName="text-emerald-400 font-bold" />
                    <InfoRow label="จำนวนตอน" value={`${episodes.length} ตอน`} />
                    <InfoRow label="แนวเรื่อง" value={genreTags.join(', ')} />
                    <InfoRow label="ผู้สร้าง" value="Movies AI" valueClassName="text-amber-400 font-bold" />
                </div>
            </div>

            {similarMovies.length > 0 && (
                <div className="bg-zinc-900/50 border border-zinc-800/80 rounded-2xl p-5 space-y-3">
                    <h3 className="text-sm font-bold text-white">ดูต่อเรื่องคล้ายกัน</h3>
                    <div className="space-y-3">
                        {similarMovies.map((similar) => (
                            <Link key={similar.id} href={`/title/${encodeURIComponent(similar.title)}`} className="flex items-center gap-3 group">
                                <div className="w-12 h-16 rounded-lg overflow-hidden bg-zinc-800 flex-shrink-0 relative">
                                    {similar.poster_url && (
                                        <Image src={similar.poster_url} alt={similar.title} fill sizes="48px" className="object-cover group-hover:scale-105 transition" />
                                    )}
                                </div>
                                <div className="overflow-hidden">
                                    <h4 className="text-xs font-bold text-zinc-200 group-hover:text-amber-400 transition truncate">{similar.title}</h4>
                                    <p className="text-[10px] text-zinc-500 mt-0.5">{similar.genre || 'ซีรีส์สั้น'}</p>
                                </div>
                            </Link>
                        ))}
                    </div>
                </div>
            )}
        </div>
    )
}

function InfoRow({ label, value, valueClassName = 'text-zinc-200 font-bold' }: { label: string; value: string; valueClassName?: string }) {
    return (
        <div className="flex justify-between">
            <span className="text-zinc-500">{label}</span>
            <span className={valueClassName}>{value}</span>
        </div>
    )
}
