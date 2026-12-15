import Link from 'next/link'
import type { User } from '@supabase/supabase-js'
import { Crown, History, LogOut, X } from 'lucide-react'

export default function BottomNavAccountSheet({ user, displayName, isVip, onClose, onUpgrade, onLogout }: {
    user: User
    displayName: string
    isVip: boolean
    onClose: () => void
    onUpgrade: () => void
    onLogout: () => void
}) {
    const initial = (displayName || 'U').trim().charAt(0).toUpperCase()

    return (
        <div className="md:hidden">
            <button type="button" aria-label="ปิดหน้าต่างบัญชี" onClick={onClose} className="fixed inset-0 z-[55] bg-black/65 backdrop-blur-sm sheet-fade" />
            <div role="dialog" aria-modal="true" aria-label="บัญชีของฉัน" className="sheet-up fixed bottom-[calc(62px+env(safe-area-inset-bottom))] inset-x-3 z-[56] rounded-3xl bg-[#151517]/98 backdrop-blur-xl border border-white/[0.09] shadow-[0_-8px_40px_rgba(0,0,0,0.6)] p-4">
                <div className="flex items-center gap-3 pb-3 border-b border-white/[0.07]">
                    <span className="relative w-11 h-11 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 text-[#1c1917] font-black text-lg flex items-center justify-center shrink-0 shadow-[0_0_18px_rgba(245,158,11,0.35)]">
                        {initial}
                    </span>
                    <div className="min-w-0 flex-1">
                        <p className="text-sm font-bold text-white truncate">{displayName || 'ผู้ใช้ MOVIES AI'}</p>
                        <p className="text-[11px] text-zinc-500 truncate">{user.email}</p>
                    </div>
                    {isVip ? (
                        <span className="flex items-center gap-1 bg-amber-500/15 text-amber-300 border border-amber-500/40 text-[10px] font-black px-2 py-1 rounded-full shrink-0">
                            <Crown className="w-3 h-3" aria-hidden="true" /> VIP
                        </span>
                    ) : (
                        <span className="bg-white/[0.06] text-zinc-400 text-[10px] font-bold px-2 py-1 rounded-full shrink-0">ฟรี</span>
                    )}
                    <button type="button" onClick={onClose} aria-label="ปิด" className="w-9 h-9 -mr-1 rounded-full text-zinc-400 hover:text-white hover:bg-white/[0.08] flex items-center justify-center transition shrink-0">
                        <X className="w-4 h-4" aria-hidden="true" />
                    </button>
                </div>

                <Link href="/#continue" onClick={onClose} className="mt-2 flex items-center gap-3 min-h-12 px-3 rounded-2xl text-zinc-200 hover:bg-white/[0.05] active:scale-[0.98] transition">
                    <History className="w-5 h-5 text-amber-400 shrink-0" aria-hidden="true" />
                    <span className="text-sm font-bold">ประวัติการดู</span>
                </Link>
                {!isVip && (
                    <button type="button" onClick={onUpgrade} className="mt-1 w-full flex items-center gap-3 min-h-12 px-3 rounded-2xl bg-amber-500/10 border border-amber-500/25 text-amber-300 active:scale-[0.98] transition">
                        <Crown className="w-5 h-5 shrink-0" aria-hidden="true" />
                        <span className="text-sm font-bold">สมัคร VIP ดูครบทุกตอน</span>
                    </button>
                )}
                <button type="button" onClick={onLogout} className="mt-1 w-full flex items-center gap-3 min-h-12 px-3 rounded-2xl text-red-400 hover:bg-red-500/10 active:scale-[0.98] transition">
                    <LogOut className="w-5 h-5 shrink-0" aria-hidden="true" />
                    <span className="text-sm font-bold">ออกจากระบบ</span>
                </button>
            </div>
        </div>
    )
}
