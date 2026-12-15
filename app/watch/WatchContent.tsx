﻿﻿'use client'

import { useEffect, useState, useRef } from 'react'
import type { User } from '@supabase/supabase-js'
import { supabase } from '@/lib/supabase'
import Link from 'next/link'
import Footer from '@/components/Footer'
import Header from '@/components/Header'
import EpisodePicker from './EpisodePicker'
import RecommendedMovies from './RecommendedMovies'
import WatchPlayerPanel, { retryButtonClass } from './WatchPlayerPanel'
import WatchStructuredData from './WatchStructuredData'
import { saveWatchProgress } from '@/lib/history'
import { recordView } from '@/lib/views'
import type { Movie, Episode } from '@/lib/types'

interface WatchContentProps {
    movieId: string | null
    initialEp: number | null
}

function WatchContent({ movieId, initialEp }: WatchContentProps) {
    const videoRef = useRef<HTMLVideoElement | null>(null)
    const [user, setUser] = useState<User | null>(null)
    const [isVip, setIsVip] = useState<boolean>(false)
    const [movie, setMovie] = useState<Movie | null>(null)
    const [episodes, setEpisodes] = useState<Episode[]>([])
    const [currentEp, setCurrentEp] = useState<Episode | null>(null)
    const [otherMovies, setOtherMovies] = useState<Movie[]>([])
    const [loading, setLoading] = useState<boolean>(true)
    const [loadIssue, setLoadIssue] = useState<'movie' | 'not-found' | 'episodes' | null>(null)
    const [retry, setRetry] = useState<{ movieId: string; initialEp: number | null; episode: number | null } | null>(null)
    const [autoPlayNext, setAutoPlayNext] = useState<boolean>(true)
    const [watchedEpIds, setWatchedEpIds] = useState<Set<string>>(new Set())
    // เก็บ id ของตอนที่เล่นวิดีโอไม่สำเร็จ (ลิงก์ต้นทางมักมีอายุจำกัด)
    const [failedEpId, setFailedEpId] = useState<string | null>(null)

    // อัปเดตประวัติการดู (localStorage + Supabase ถ้าล็อกอินอยู่)
    useEffect(() => {
        if (movie && currentEp) {
            saveWatchProgress({
                user,
                movie,
                episodeNumber: currentEp.episode_number,
                totalEpisodes: episodes.length,
            })
            // eslint-disable-next-line react-hooks/set-state-in-effect -- sync watched-set กับตอนที่กำลังเล่น (external system: video player)
            setWatchedEpIds(prev => new Set(prev).add(currentEp.id))
        }
    }, [currentEp, movie, episodes, user])

    // บันทึกยอดวิวต่อเรื่อง โดยมี throttle ใน recordView
    useEffect(() => {
        if (movie?.id) {
            recordView(movie.id)
        }
    }, [movie?.id])

    // ฟังก์ชันสำหรับหยุดและทำลายแทรกวิดีโอ/เสียงแบบเด็ดขาด 100%
    const stopAndClearVideo = () => {
        if (videoRef.current) {
            videoRef.current.pause()
            videoRef.current.currentTime = 0
            videoRef.current.removeAttribute('src')
            videoRef.current.load()
        }
    }

    // สั่งหยุดทันทีเมื่อ Unmount หรือเปลี่ยนหน้า
    useEffect(() => {
        return () => {
            stopAndClearVideo()
        }
    }, [])

    const checkUserAndAccess = async (signal: AbortSignal) => {
        const { data: { user } } = await supabase.auth.getUser()
        if (signal.aborted) return
        setUser(user)

        if (user) {
            const { data: sub } = await supabase
                .from('subscriptions')
                .select('status')
                .eq('user_id', user.id)
                .abortSignal(signal)
                .maybeSingle()

            if (!signal.aborted) setIsVip(sub?.status === 'active')
        } else {
            setIsVip(false)
        }
    }

    const retryLoading = () => {
        if (!movieId) return
        const previousEpisode = retry?.movieId === movieId && retry.initialEp === initialEp ? retry.episode : initialEp
        setRetry({ movieId, initialEp, episode: currentEp?.episode_number ?? previousEpisode })
    }

    const fetchMovieAndEpisodes = async (id: string, requestedEpisode: number | null, signal: AbortSignal) => {
        setLoading(true)
        setLoadIssue(null)
        setFailedEpId(null)
        setCurrentEp(null)
        setEpisodes([])
        let issue: 'movie' | 'episodes' = 'movie'
        try {
            const { data: movieData, error: movieError } = await supabase
                .from('movies')
                .select('*')
                .eq('id', id)
                .abortSignal(signal)
                .maybeSingle()

            if (signal.aborted) return
            if (movieError) throw movieError
            if (!movieData) {
                setLoadIssue('not-found')
                return
            }
            setMovie(movieData)

            issue = 'episodes'
            const { data: epData, error: epError } = await supabase
                .from('episodes')
                .select('*')
                .eq('movie_id', id)
                .order('episode_number', { ascending: true })
                .abortSignal(signal)

            if (signal.aborted) return
            if (epError) throw epError

            setEpisodes(epData)
            const requested = epData.find((ep) => ep.episode_number === requestedEpisode)
            setCurrentEp(requested ?? epData[0] ?? null)
        } catch (err) {
            if (signal.aborted) return
            console.error(err)
            setEpisodes([])
            setCurrentEp(null)
            setLoadIssue(issue)
        } finally {
            if (!signal.aborted) setLoading(false)
        }
    }

    const selectEpisode = (episode: Episode) => {
        if (currentEp?.id === episode.id) return
        setFailedEpId(null)
        setCurrentEp(episode)
    }

    const fetchOtherMovies = async (currentMovieId: string, signal: AbortSignal) => {
        const { data } = await supabase
            .from('movies')
            .select('*')
            .neq('id', currentMovieId)
            .limit(6)
            .abortSignal(signal)
        if (!signal.aborted && data) setOtherMovies(data)
    }

    useEffect(() => {
        if (!movieId) return
        const controller = new AbortController()
        // eslint-disable-next-line react-hooks/set-state-in-effect -- auth state is set after getUser resolves
        void checkUserAndAccess(controller.signal)
        void fetchOtherMovies(movieId, controller.signal)
        return () => controller.abort()
    }, [movieId])

    useEffect(() => {
        if (!movieId) return
        const controller = new AbortController()
        const requested = retry && retry.movieId === movieId && retry.initialEp === initialEp
            ? retry.episode
            : initialEp
        // eslint-disable-next-line react-hooks/set-state-in-effect -- show the loading state while the current request is pending
        void fetchMovieAndEpisodes(movieId, requested, controller.signal)
        return () => controller.abort()
    }, [movieId, initialEp, retry])

    const handleVideoEnded = () => {
        if (!autoPlayNext || !currentEp) return
        const currentIndex = episodes.findIndex(e => e.id === currentEp.id)
        const nextEp = episodes[currentIndex + 1]

        if (nextEp) {
            selectEpisode(nextEp)
        }
    }

    const handleToggleFullscreen = () => {
        if (videoRef.current) {
            if (document.fullscreenElement) {
                document.exitFullscreen()
            } else {
                videoRef.current.requestFullscreen()
            }
        }
    }

    const handleUpgradeVip = async () => {
        if (!user) return alert('กรุณาล็อกอินก่อนครับ')

        const { data: { session } } = await supabase.auth.getSession()
        if (!session) return alert('เซสชันหมดอายุ กรุณาเข้าสู่ระบบใหม่')

        try {
            const res = await fetch('/api/vip/activate', {
                method: 'POST',
                headers: { Authorization: `Bearer ${session.access_token}` },
            })
            const body = await res.json().catch(() => ({}))

            if (!res.ok) {
                alert(body?.error || 'อัปเกรดสมาชิกไม่สำเร็จ กรุณาลองใหม่')
                return
            }

            setIsVip(true)
            alert('จำลองการชำระเงินสำเร็จ! คุณเป็นสมาชิก VIP เรียบร้อยแล้ว')
        } catch {
            alert('เชื่อมต่อเซิร์ฟเวอร์ไม่สำเร็จ กรุณาลองใหม่')
        }
    }

    if (!movieId) {
        return (
            <div className="min-h-screen bg-[#0b0b0d] text-white flex flex-col items-center justify-center p-6 text-center space-y-4">
                <p className="text-red-400 text-sm font-bold">ไม่พบรหัสภาพยนตร์ (movieId) ในลิงก์</p>
                <Link href="/" className="bg-amber-500 text-black px-4 py-2 rounded-xl font-bold text-xs">
                    กลับสู่หน้าแรก
                </Link>
            </div>
        )
    }

    if (loading) {
        return <div className="min-h-screen bg-[#0b0b0d] text-white flex items-center justify-center text-xs animate-pulse">กำลังโหลดวิดีโอ...</div>
    }

    if (loadIssue === 'movie' || loadIssue === 'not-found') {
        return (
            <div className="min-h-screen bg-[#0b0b0d] text-white flex flex-col items-center justify-center p-6 text-center space-y-4">
                <p role="alert" className="text-red-400 text-sm font-bold">
                    {loadIssue === 'movie' ? 'โหลดข้อมูลเรื่องนี้ไม่สำเร็จ' : 'ไม่พบเรื่องนี้ในระบบ'}
                </p>
                {loadIssue === 'movie' && (
                    <button type="button" onClick={retryLoading} className={retryButtonClass}>ลองโหลดอีกครั้ง</button>
                )}
                <Link href="/" className="text-amber-400 underline underline-offset-4">
                    กลับสู่หน้าแรก
                </Link>
            </div>
        )
    }

    const isLocked = currentEp?.access_level === 'early_access' && !isVip
    const videoFailed = Boolean(currentEp) && failedEpId === currentEp?.id
    const currentIndex = episodes.findIndex(e => e.id === currentEp?.id)
    const genreTags = movie?.genre ? movie.genre.split(',').map((t: string) => t.trim()) : []

    return (
        <div className="min-h-screen bg-[#0b0b0d] text-white font-sans selection:bg-amber-500 selection:text-black flex flex-col justify-between">

            <WatchStructuredData movie={movie} episode={currentEp} />

            <div>
                <Header activeGenre={genreTags[0] ?? null} onNavigate={stopAndClearVideo} />

                <main className="max-w-7xl mx-auto px-4 lg:px-8 py-6 space-y-8">

                    {/* Breadcrumb path */}
                    <div className="text-xs text-zinc-400 flex items-center gap-2 font-medium">
                        <Link href="/" onClick={stopAndClearVideo} className="hover:text-white transition">หน้าแรก</Link>
                        <span>&gt;</span>
                        <span className="text-zinc-200 truncate">{movie?.title}</span>
                    </div>

                    {/* Main Grid: Player + Episode Controls */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

                        <WatchPlayerPanel
                            currentEp={currentEp}
                            isLocked={isLocked}
                            videoFailed={videoFailed}
                            loadIssue={loadIssue}
                            videoRef={videoRef}
                            onUpgrade={handleUpgradeVip}
                            onRetry={retryLoading}
                            onEnded={handleVideoEnded}
                            onVideoError={() => setFailedEpId(currentEp?.id ?? null)}
                        />
                        {/* Right Column: Title, Buttons, Grid Selector & Description */}
                        <div className="lg:col-span-7 space-y-6">

                            {/* Title & Action Bar */}
                            <div className="space-y-4">
                                <h1 className="text-2xl md:text-3xl font-black text-white tracking-tight">
                                    {movie?.title} {currentEp && <span className="text-amber-500">EP.{currentEp.episode_number}</span>}
                                </h1>

                                <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-bold">
                                    <div className="flex items-center gap-2">
                                        <button
                                            disabled={currentIndex <= 0}
                                            onClick={() => selectEpisode(episodes[currentIndex - 1])}
                                            className="bg-zinc-800 hover:bg-zinc-700 disabled:opacity-40 px-4 py-2 rounded-xl transition flex items-center gap-1.5"
                                        >
                                            ⏮ ตอนก่อน
                                        </button>
                                        <button
                                            disabled={currentIndex < 0 || currentIndex >= episodes.length - 1}
                                            onClick={() => selectEpisode(episodes[currentIndex + 1])}
                                            className="bg-amber-500 hover:bg-amber-400 text-white disabled:opacity-40 px-5 py-2 rounded-xl transition flex items-center gap-1.5 shadow-lg shadow-amber-500/20"
                                        >
                                            ตอนถัดไป ⏭
                                        </button>
                                        <button
                                            disabled={isLocked || videoFailed || !currentEp?.stream_path}
                                            onClick={handleToggleFullscreen}
                                            className="bg-zinc-800/90 hover:bg-zinc-700 disabled:opacity-40 text-zinc-300 px-3.5 py-2 rounded-xl transition border border-zinc-700/60"
                                        >
                                            ⛶ เต็มจอ
                                        </button>
                                    </div>

                                    <label className="flex items-center gap-2 cursor-pointer text-xs text-zinc-300 select-none">
                                        <input
                                            type="checkbox"
                                            checked={autoPlayNext}
                                            onChange={(e) => setAutoPlayNext(e.target.checked)}
                                            className="w-4 h-4 accent-amber-500 rounded cursor-pointer"
                                        />
                                        <span>เล่นตอนถัดไปอัตโนมัติ</span>
                                    </label>
                                </div>
                            </div>

                            <EpisodePicker episodes={episodes} currentEp={currentEp} isVip={isVip} watchedEpIds={watchedEpIds} onSelect={selectEpisode} />

                            {/* เรื่องย่อ */}
                            <div className="bg-zinc-900/40 border border-zinc-800/60 rounded-3xl p-5 space-y-2">
                                <h3 className="text-sm font-bold text-zinc-200">เรื่องย่อ {movie?.title}</h3>
                                <p className="text-xs text-zinc-400 leading-relaxed">
                                    {movie?.description || 'ยังไม่มีคำอธิบายเรื่องย่อสำหรับภาพยนตร์เรื่องนี้'}
                                </p>
                            </div>

                        </div>
                    </div>

                    <RecommendedMovies movies={otherMovies} onNavigate={stopAndClearVideo} />

                </main>
            </div>

            {/* Footer Component ด้านล่างสุด */}
            <Footer />
        </div>
    )
}

export default WatchContent
