import type { RefObject } from 'react'
import { Lock } from 'lucide-react'
import type { Episode } from '@/lib/types'
import WatchVideo from './WatchVideo'

export const retryButtonClass = 'min-h-11 rounded-xl bg-amber-500 px-4 text-sm font-bold text-black hover:bg-amber-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400'

export default function WatchPlayerPanel({ currentEp, isLocked, videoFailed, loadIssue, videoRef, onUpgrade, onRetry, onEnded, onVideoError }: {
    currentEp: Episode | null
    isLocked: boolean
    videoFailed: boolean
    loadIssue: 'movie' | 'not-found' | 'episodes' | null
    videoRef: RefObject<HTMLVideoElement | null>
    onUpgrade: () => void
    onRetry: () => void
    onEnded: () => void
    onVideoError: () => void
}) {
    return (
        <div className="lg:col-span-5 flex justify-center">
            <div className="w-full max-w-[360px] aspect-[9/16] bg-black rounded-3xl overflow-hidden border border-zinc-800 shadow-2xl relative flex items-center justify-center">
                {isLocked ? (
                    <div className="w-full h-full bg-zinc-900/95 p-6 flex flex-col items-center justify-center text-center z-30 space-y-4">
                        <Lock className="w-12 h-12 text-amber-400" aria-hidden="true" />
                        <h3 className="text-lg font-extrabold text-amber-400">EP.{currentEp?.episode_number} เฉพาะสมาชิก VIP</h3>
                        <p className="text-xs text-zinc-400 leading-relaxed">ตอนนี้เป็นตอนพิเศษ Early Access สมัคร VIP เพื่อปลดล็อกดูทันที</p>
                        <button onClick={onUpgrade} className="w-full py-3 bg-gradient-to-r from-amber-400 to-amber-600 text-black font-extrabold rounded-2xl shadow-xl hover:brightness-110 transition text-sm">
                            สมัครสมาชิก VIP รับชมได้ทันที
                        </button>
                    </div>
                ) : currentEp?.stream_path && !videoFailed ? (
                    <div className="w-full h-full relative overflow-hidden bg-black flex items-center justify-center">
                        <WatchVideo episode={currentEp} videoRef={videoRef} onEnded={onEnded} onError={onVideoError} />
                    </div>
                ) : (
                    <div className="space-y-4 px-6 text-center">
                        <p role="status" className="text-sm font-semibold text-zinc-200">
                            {loadIssue === 'episodes' ? 'โหลดรายการตอนไม่สำเร็จ'
                                : videoFailed ? 'เล่นวิดีโอตอนนี้ไม่ได้'
                                    : currentEp ? 'ตอนนี้ยังไม่มีวิดีโอ'
                                        : 'เรื่องนี้ยังไม่มีตอนให้รับชม'}
                        </p>
                        <button type="button" onClick={onRetry} className={retryButtonClass}>
                            {videoFailed ? 'ลองเล่นอีกครั้ง' : 'ลองโหลดอีกครั้ง'}
                        </button>
                    </div>
                )}
            </div>
        </div>
    )
}
