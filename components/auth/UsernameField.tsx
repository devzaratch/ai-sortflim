import { Check, X } from 'lucide-react'

export default function UsernameField({ username, isValid, isFormatValid, onChange }: {
    username: string
    isValid: boolean
    isFormatValid: boolean
    onChange: (value: string) => void
}) {
    return (
        <div className="space-y-1">
            <label className="text-xs font-bold text-zinc-300">ชื่อผู้ใช้ (Username)</label>
            <div className="relative">
                <input
                    type="text"
                    required
                    value={username}
                    onChange={(event) => onChange(event.target.value)}
                    className={`w-full px-4 py-3 bg-[#110f17] rounded-xl border text-white text-sm focus:outline-none transition placeholder:text-zinc-600 pr-10 ${username.length > 0
                        ? isValid
                            ? 'border-emerald-500/80 focus:border-emerald-500'
                            : 'border-red-500/80 focus:border-red-500'
                        : 'border-zinc-800 focus:border-amber-500'
                        }`}
                    placeholder="อย่างน้อย 4 ตัว"
                />
                {username.length > 0 && (
                    <div className="absolute right-3 top-1/2 -translate-y-1/2">
                        {isValid ? (
                            <Check size={16} className="text-emerald-400" />
                        ) : (
                            <X size={16} className="text-red-400 cursor-pointer" onClick={() => onChange('')} />
                        )}
                    </div>
                )}
            </div>
            {username.length > 0 ? (
                isValid ? (
                    <p className="text-[11px] text-emerald-400 pt-0.5 font-medium">ใช้ชื่อนี้ได้</p>
                ) : !isFormatValid ? (
                    <p className="text-[11px] text-red-400 pt-0.5 font-medium">ใช้อักษร a-z, A-Z และตัวเลข 0-9 เท่านั้น</p>
                ) : (
                    <p className="text-[11px] text-red-400 pt-0.5 font-medium">ต้องมีอย่างน้อย 4 ตัวอักษร</p>
                )
            ) : (
                <p className="text-[11px] text-zinc-500 pt-0.5">ใช้อักษร a-z, A-Z และตัวเลข 0-9 เท่านั้น</p>
            )}
        </div>
    )
}
