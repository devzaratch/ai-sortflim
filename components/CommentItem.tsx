import Image from 'next/image'
import { Trash2, X } from 'lucide-react'
import type { Comment } from '@/lib/types'

export default function CommentItem({ comment, isOwn, confirmingDelete, onDelete, onCancelDelete }: {
    comment: Comment
    isOwn: boolean
    confirmingDelete: boolean
    onDelete: (id: string) => void
    onCancelDelete: () => void
}) {
    return (
        <div className="p-3 bg-zinc-800/50 rounded-xl border border-zinc-800/60">
            <div className="flex items-center gap-2 mb-1">
                <Image
                    className="w-6 h-6 rounded-full object-cover"
                    src={`https://gravatar.com/avatar/${comment.user_id ?? '000000'}?d=mp&s=40`}
                    alt=""
                    width={24}
                    height={24}
                />
                <span className="text-xs text-zinc-300 font-medium">
                    {comment.user_id ? (isOwn ? 'คุณ' : 'ผู้ใช้งาน') : 'ผู้ไม่ระบุชื่อ'}
                </span>
                <span className="text-xs text-zinc-500 ml-auto">
                    {new Date(comment.created_at).toLocaleDateString('th-TH')}
                </span>
            </div>

            <div className="flex items-start gap-2">
                <p className="text-sm text-white whitespace-pre-wrap flex-1">{comment.content}</p>
                {isOwn && (confirmingDelete ? (
                    <div className="flex items-center gap-1 shrink-0">
                        <button onClick={() => onDelete(comment.id)} className="min-h-9 px-3 rounded-lg bg-rose-500/90 hover:bg-rose-500 text-white text-[11px] font-black transition active:scale-95" aria-label="ยืนยันการลบความคิดเห็น">
                            ยืนยันลบ
                        </button>
                        <button onClick={onCancelDelete} className="min-h-9 min-w-9 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 flex items-center justify-center transition active:scale-95" aria-label="ยกเลิกการลบ">
                            <X className="w-4 h-4" aria-hidden="true" />
                        </button>
                    </div>
                ) : (
                    <button onClick={() => onDelete(comment.id)} className="min-h-9 min-w-9 shrink-0 rounded-lg text-zinc-600 hover:text-rose-400 hover:bg-zinc-800 flex items-center justify-center transition active:scale-95" aria-label="ลบความคิดเห็นนี้">
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                ))}
            </div>
        </div>
    )
}
