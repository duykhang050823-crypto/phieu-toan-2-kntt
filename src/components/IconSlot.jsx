import React, { useEffect, useRef, useState } from 'react'
import { Icon, ICON_NAMES, ICON_LABELS } from './icons'
import { ImageOff } from 'lucide-react'

// Nhấp vào hình để đổi sang hình khác trong thư viện SVG hoặc ẩn đi.
export default function IconSlot({ name, onChange, size = '2.4em', ghost = true, className = '', lineArt = false }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  useEffect(() => {
    if (!open) return
    const h = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false) }
    const k = (e) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', h); document.addEventListener('keydown', k)
    return () => { document.removeEventListener('mousedown', h); document.removeEventListener('keydown', k) }
  }, [open])
  if (!name && !ghost) return null
  return (
    <span ref={ref} className={`relative inline-flex align-middle ${className}`} style={{ fontSize: 'inherit' }}>
      <button
        type="button" onClick={() => setOpen((o) => !o)} aria-label="Đổi hình minh họa"
        className={`icon-slot ${name ? '' : 'no-print icon-ghost'}`}
        style={{ width: size, height: size }}
      >
        {name ? <Icon name={name} size="100%" lineArt={lineArt} /> : <span className="text-[10px] leading-none text-slate-400">+ hình</span>}
      </button>
      {open && (
        <div className="no-print absolute left-0 top-full z-50 mt-1 w-64 rounded-xl border border-slate-200 bg-white p-2 shadow-xl" style={{ fontSize: '14px' }}>
          <div className="grid grid-cols-5 gap-1">
            {ICON_NAMES.map((n) => (
              <button key={n} type="button" title={ICON_LABELS[n]} aria-label={ICON_LABELS[n]}
                onClick={() => { onChange(n); setOpen(false) }}
                className={`flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg hover:bg-amber-100 focus-visible:ring-2 focus-visible:ring-amber-500 ${n === name ? 'bg-amber-100 ring-2 ring-amber-400' : ''}`}>
                <Icon name={n} size="30px" />
              </button>
            ))}
          </div>
          <button type="button" onClick={() => { onChange(null); setOpen(false) }}
            className="mt-2 flex w-full cursor-pointer items-center justify-center gap-1 rounded-lg border border-slate-200 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50">
            <ImageOff size={16} /> Ẩn hình này
          </button>
        </div>
      )}
    </span>
  )
}
