import type { Movie } from '@/lib/types'

export default function MovieFaq({ movie, episodeCount, lastWatchedEp }: {
    movie: Movie
    episodeCount: number
    lastWatchedEp: number
}) {
    const faqs = [
        {
            q: `${movie.title} ทั้งหมดกี่ตอน เรื่องนี้จบหรือยัง?`,
            a: movie.is_completed
                ? `${movie.title} มีทั้งหมด ${episodeCount} ตอน และเรื่องนี้จบครบทุกตอนแล้ว เริ่มดูจาก EP.1 ได้ทันที`
                : `${movie.title} มีทั้งหมด ${episodeCount} ตอนตอนนี้ ยังมีอัปเดตตอนใหม่เรื่อย ๆ ติดตามได้ที่หน้านี้`,
        },
        {
            q: `เริ่มดู ${movie.title} ฟรีได้เลยไหม?`,
            a: 'ได้เลย กดปุ่ม ▶ ดูต่อ EP ด้านบนในหน้านี้ เริ่มรับชมจาก EP.1 ได้ทันที พร้อมพากย์ไทยคุณภาพคมชัด',
        },
        {
            q: 'ดูค้างไว้แล้วจะกลับมาดูต่อจากตอนที่ค้างยังไง?',
            a: `ระบบจำตอนล่าสุดที่คุณดูไว้ให้อัตโนมัติ กดปุ่ม ▶ ดูต่อ EP.${lastWatchedEp} ด้านบน มันจะเปิดตรงตอนที่คุณดูค้างไว้ทันที`,
        },
        {
            q: `ดู ${movie.title} บนมือถือได้ไหม?`,
            a: 'ดูได้ทุกอุปกรณ์ ทั้งมือถือ แท็บเล็ต และคอมพิวเตอร์ แนวตั้งเต็มจอ เหมือนดูวิดีโอสั้นในโซเชียล เปิดผ่านเบราว์เซอร์โดยไม่ต้องติดตั้งแอป',
        },
        {
            q: 'อยากดูเรื่องอื่นแนวเดียวกัน ต้องค้นยังไง?',
            a: 'กดที่แท็กแนวเรื่องด้านบนได้เลย ระบบจะพาไปหน้ารวมเรื่องแนวนั้น หรือเลื่อนไปดูต่อเรื่องคล้ายกัน ด้านขวาของหน้านี้',
        },
    ]

    return (
        <section className="space-y-3">
            <h2 className="text-lg font-black text-white border-b border-zinc-800 pb-3">
                คำถามที่พบบ่อยเกี่ยวกับ {movie.title}
            </h2>
            <div className="space-y-2.5 max-w-3xl">
                {faqs.map(({ q, a }) => (
                    <details key={q} className="group bg-zinc-900/50 border border-zinc-800/80 rounded-xl overflow-hidden">
                        <summary className="flex items-center justify-between gap-3 text-sm font-bold text-zinc-200 px-4 py-3 cursor-pointer list-none hover:text-white transition">
                            <span>{q}</span>
                            <span className="text-amber-400 text-base leading-none shrink-0 transition-transform group-open:rotate-45">＋</span>
                        </summary>
                        <p className="text-xs text-zinc-400 leading-relaxed px-4 pb-3.5 pt-1">{a}</p>
                    </details>
                ))}
            </div>
        </section>
    )
}
