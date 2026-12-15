'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import Link from 'next/link'
import Footer from '@/components/Footer'
import Header from '@/components/Header'
import Comments from '@/components/Comments'
import MovieEpisodes from './MovieEpisodes'
import MovieFaq from './MovieFaq'
import MovieHero from './MovieHero'
import MovieSidebar from './MovieSidebar'
import { getSiteUrl } from '@/lib/site-url'
import type { Movie, Episode, ContinueWatchingItem } from '@/lib/types'

const BOOKMARK_STORAGE_KEY = 'bookmarked_movies'

interface MovieDetailContentProps {
    movieId: string | null
}

function MovieDetailContent({ movieId }: MovieDetailContentProps) {
    const [movie, setMovie] = useState<Movie | null>(null)
    const [episodes, setEpisodes] = useState<Episode[]>([])
    const [similarMovies, setSimilarMovies] = useState<Movie[]>([])
    const [loading, setLoading] = useState<boolean>(Boolean(movieId))
    const [isBookmarked, setIsBookmarked] = useState<boolean>(false)
    const [sortAsc, setSortAsc] = useState<boolean>(true) // true = EP.1 -> ล่าสุด
    const [lastWatchedEp, setLastWatchedEp] = useState<number>(1)

    // ── ผู้ช่วยโหลดข้อมูล (ประกาศก่อน effect ที่เรียกใช้) ──

    const loadBookmark = (mId: string) => {
        try {
            const raw = localStorage.getItem(BOOKMARK_STORAGE_KEY)
            const ids: unknown = raw ? JSON.parse(raw) : []
            setIsBookmarked(Array.isArray(ids) && ids.includes(mId))
        } catch {
            setIsBookmarked(false)
        }
    }

    const loadWatchHistory = (mId: string) => {
        try {
            const saved = localStorage.getItem('continue_watching_history')
            if (saved) {
                const history: ContinueWatchingItem[] = JSON.parse(saved)
                const match = history.find((item) => item.movieId === mId)
                if (match) {
                    setLastWatchedEp(match.lastEp || 1)
                }
            }
        } catch (e) {
            console.error(e)
        }
    }

    const toggleBookmark = () => {
        if (!movieId) return

        setIsBookmarked((prev) => {
            const next = !prev
            try {
                const raw = localStorage.getItem(BOOKMARK_STORAGE_KEY)
                const parsed: unknown = raw ? JSON.parse(raw) : []
                const ids: string[] = Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === 'string') : []
                const updated = next ? Array.from(new Set([...ids, movieId])) : ids.filter((id) => id !== movieId)
                localStorage.setItem(BOOKMARK_STORAGE_KEY, JSON.stringify(updated))
            } catch (e) {
                console.error('Failed to save bookmark:', e)
            }
            return next
        })
    }

    const fetchMovieDetail = async (id: string) => {
        setLoading(true)
        try {
            const { data: movieData } = await supabase
                .from('movies')
                .select('*')
                .eq('id', id)
                .maybeSingle()

            if (movieData) {
                setMovie(movieData)

                const primaryGenre = movieData.genre ? movieData.genre.split(',')[0].trim() : 'ดราม่า'
                const { data: similar } = await supabase
                    .from('movies')
                    .select('*')
                    .neq('id', id)
                    .ilike('genre', `%${primaryGenre}%`)
                    .limit(3)

                if (similar) setSimilarMovies(similar)
            }

            const { data: epData } = await supabase
                .from('episodes')
                .select('*')
                .eq('movie_id', id)
                .order('episode_number', { ascending: true })

            if (epData) {
                setEpisodes(epData)
            }
        } catch (err) {
            console.error('Error fetching detail:', err)
        } finally {
            setLoading(false)
        }
    }

    /** เรียกครั้งเดียวตอนเปิดหน้า: ดึงเรื่อง+ตอน, ประวัติดูต่อ, bookmark */
    const loadMovieData = (id: string) => {
        fetchMovieDetail(id)
        loadWatchHistory(id)
        loadBookmark(id)
    }

    // โหลดข้อมูลเมื่อเปิดหน้า — pattern data-fetch-on-mount ที่ถูกต้อง
    // (setState ที่อยู่หลัง await ใน fetchMovieDetail ไม่ใช่ sync cascading render
    //  แต่กฎ set-state-in-effect ยังไม่แยกแยะ — รอ plugin แก้ จึง disable เฉพาะจุด)
    useEffect(() => {
        if (movieId) {
            // eslint-disable-next-line react-hooks/set-state-in-effect -- data fetch on mount (async + localStorage sync); helpers declared above
            loadMovieData(movieId)
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps -- โหลดเฉพาะตอนเปิดหน้า/เปลี่ยนเรื่อง
    }, [movieId])

    const handleShare = () => {
        if (typeof window !== 'undefined') {
            navigator.clipboard.writeText(window.location.href)
            alert('คัดลอกลิงก์เรื่องนี้เรียบร้อยแล้ว!')
        }
    }

    if (loading) {
        return (
            <div className="min-h-screen bg-[#0b0b0d] text-white flex items-center justify-center text-xs animate-pulse">
                กำลังโหลดข้อมูลละคร...
            </div>
        )
    }

    if (!movie) {
        return (
            <div className="min-h-screen bg-[#0b0b0d] text-white flex flex-col items-center justify-center space-y-4">
                <p className="text-zinc-400 text-sm">ไม่พบข้อมูลละครเรื่องนี้</p>
                <Link href="/" className="bg-amber-500 text-black font-bold px-4 py-2 rounded-xl text-xs">
                    กลับสู่หน้าแรก
                </Link>
            </div>
        )
    }

    // แปลงข้อความ genre ให้เป็นอาเรย์แท็ก
    const genreTags = movie.genre ? movie.genre.split(',').map((t: string) => t.trim()) : []
    const siteUrl = getSiteUrl()

    return (
        <div className="min-h-screen bg-[#0b0b0d] text-white font-sans selection:bg-amber-500 selection:text-black flex flex-col justify-between">

            {movie && (
                <script
                    type="application/ld+json"
                    dangerouslySetInnerHTML={{
                        __html: JSON.stringify({
                            '@context': 'https://schema.org',
                            '@type': 'TVSeries',
                            name: movie.title,
                            description: movie.description || undefined,
                            url: `${siteUrl}/title/${encodeURIComponent(movie.title)}`,
                            image: movie.poster_url || undefined,
                            numberOfEpisodes: episodes.length || undefined,
                            genre: genreTags.length > 0 ? genreTags : undefined,
                            datePublished: movie.created_at,
                            author: {
                                '@type': 'Organization',
                                name: 'MOVIES AI',
                            },
                            sameAs: `${siteUrl}/title/${encodeURIComponent(movie.title)}`,
                        }),
                    }}
                />
            )}

            <div>
                <Header activeGenre={genreTags[0] ?? null} />

                <main className="max-w-7xl mx-auto px-4 lg:px-8 py-6 space-y-8">

                    {/* Breadcrumb Path */}
                    <div className="text-xs text-zinc-400 flex items-center gap-2 font-medium">
                        <Link href="/" className="hover:text-white transition">หน้าแรก</Link>
                        <span>&gt;</span>
                        <Link href="/movies" className="hover:text-white transition">{genreTags[0] || 'ซีรีส์สั้น'}</Link>
                        <span>&gt;</span>
                        <span className="text-zinc-200 truncate">{movie.title}</span>
                    </div>

                    <MovieHero
                        movie={movie}
                        episodeCount={episodes.length}
                        genreTags={genreTags}
                        lastWatchedEp={lastWatchedEp}
                        isBookmarked={isBookmarked}
                        onBookmark={toggleBookmark}
                        onShare={handleShare}
                    />

                    {/* MAIN CONTENT GRID */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                        <MovieEpisodes movie={movie} episodes={episodes} sortAsc={sortAsc} onSortChange={() => setSortAsc(!sortAsc)} />
                        <MovieSidebar movie={movie} episodes={episodes} genreTags={genreTags} similarMovies={similarMovies} />
                    </div>
                    <MovieFaq movie={movie} episodeCount={episodes.length} lastWatchedEp={lastWatchedEp} />

                </main>
            </div>

            {/* Comments Section */}
            <section className="max-w-7xl mx-auto px-4 lg:px-8 pb-10">
                <Comments movieId={movieId || ''} />
            </section>

            {/* Footer Component ด้านล่างสุด */}
            <Footer />
        </div>
    )
}

export default MovieDetailContent
