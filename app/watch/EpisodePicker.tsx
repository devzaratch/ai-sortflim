import { Lock } from 'lucide-react'
import type { Episode } from '@/lib/types'

export default function EpisodePicker({ episodes, currentEp, isVip, watchedEpIds, onSelect }: {
    episodes: Episode[]
    currentEp: Episode | null
    isVip: boolean
    watchedEpIds: Set<string>
    onSelect: (episode: Episode) => void
}) {
    return (
        <section className="bg-zinc-900/60 border border-zinc-800/80 rounded-3xl p-5 md:p-6 space-y-4">
            <div className="flex items-center justify-between text-xs font-bold text-zinc-400">
                <span>เลือกตอน ({episodes.length} ตอน)</span>
                <span className="text-amber-400 inline-flex items-center gap-1"><Lock className="w-3.5 h-3.5" aria-hidden="true" /> ตอนพิเศษสำหรับ VIP</span>
            </div>
            <div className="grid grid-cols-6 sm:grid-cols-8 md:grid-cols-10 gap-2 max-h-64 overflow-y-auto pr-1">
                {episodes.map((episode) => {
                    const isLocked = episode.access_level === 'early_access' && !isVip
                    const isSelected = currentEp?.id === episode.id
                    const isWatched = watchedEpIds.has(episode.id)

                    return (
                        <button
                            key={episode.id}
                            onClick={() => onSelect(episode)}
                            className={`relative py-2.5 rounded-xl text-xs font-bold transition flex items-center justify-center ${isSelected
                                ? 'bg-amber-500 text-white shadow-lg shadow-amber-500/30 ring-2 ring-amber-400'
                                : isLocked
                                    ? 'bg-zinc-800/50 text-zinc-500 hover:bg-zinc-700/60'
                                    : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700 hover:text-white'
                                }`}
                        >
                            {episode.episode_number}
                            {isLocked ? (
                                <span className="absolute -top-1 -right-1 bg-amber-500 text-black rounded-full p-0.5">
                                    <Lock className="w-2 h-2" aria-hidden="true" />
                                </span>
                            ) : isWatched && !isSelected ? (
                                <span className="absolute top-0.5 right-1 text-[9px] text-emerald-400 font-bold">✓</span>
                            ) : null}
                        </button>
                    )
                })}
            </div>
        </section>
    )
}
