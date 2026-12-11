import React, { useEffect, useRef, useState } from 'react'
import {
  AlignCenter, AlignLeft, AlignRight, ArrowDownToLine, ArrowUpToLine,
  Bold, Copy, Italic, Lock, Minus, Palette, Plus, Trash2, Underline, Unlock,
} from 'lucide-react'

const FONTS = [
  ['Nunito, sans-serif', 'Nunito'],
  ['Quicksand, sans-serif', 'Quicksand'],
  ['"Baloo 2", sans-serif', 'Baloo 2'],
  ['"Comic Neue", cursive', 'Comic Neue'],
]

const BORDERS = [
  ['none', 'Không viền'],
  ['solid', 'Nét liền'],
  ['dashed', 'Nét đứt'],
  ['dotted', 'Nét chấm'],
]

const Sep = () => <span className="mx-1 h-5 w-px flex-none bg-slate-200" />
const IBtn = ({ active, title, onClick, children, danger }) => (
  <button
    type="button"
    title={title}
    aria-label={title}
    onClick={onClick}
    className={`flex h-8 w-8 flex-none cursor-pointer items-center justify-center rounded-lg border text-sm font-bold transition-colors ${
      danger ? 'border-transparent text-rose-600 hover:bg-rose-50'
      : active ? 'border-blue-600 bg-blue-100 text-blue-800'
      : 'border-transparent text-slate-700 hover:bg-slate-100'
    }`}
  >
    {children}
  </button>
)

// Thanh công cụ ngữ cảnh 1 dòng duy nhất (chiều cao cố định 48px, Progressive Disclosure)
export default function CanvaToolbar({ selected, selectedCount = 0, onStyle, onLayer, onDuplicate, onToggleLock, onDelete }) {
  const [popOpen, setPopOpen] = useState(false)
  const popRef = useRef(null)

  useEffect(() => { setPopOpen(false) }, [selected?.id])
  useEffect(() => {
    if (!popOpen) return
    const h = (e) => { if (popRef.current && !popRef.current.contains(e.target)) setPopOpen(false) }
    document.addEventListener('mousedown', h)
    return () => document.removeEventListener('mousedown', h)
  }, [popOpen])

  if (!selected) return null
  const { kind, targetType, style = {}, locked, label } = selected
  const isRichStylable = kind === 'block' || kind === 'text' || kind === 'sticker' || kind === 'image' || kind === 'shape' || kind === 'mathviz'
  const hasText = kind === 'block' || kind === 'text' || (kind === 'shape' && !['gridPaper', 'rect', 'circle', 'starDivider', 'waveDivider', 'dashedCircle', 'dashedShapes'].includes(selected.shape))
  const hasBox = isRichStylable && kind !== 'sticker'
  const fs = style.fontSize || 15.5

  const badgeText = selectedCount > 1
    ? `Đã chọn ${selectedCount} đối tượng`
    : label || (kind === 'block' ? 'Khối bài tập' : kind === 'text' ? 'Văn bản' : kind === 'sticker' ? 'Sticker' : kind === 'image' ? 'Hình ảnh' : kind === 'mathviz' ? 'Đồ họa toán' : 'Hình khối')

  return (
    <div data-html2canvas-ignore="true" className="no-print print:hidden flex h-12 flex-none items-center gap-1 overflow-visible border-b border-slate-200 bg-slate-50/90 px-3.5 text-xs backdrop-blur-sm">
      <span className="mr-1 flex-none rounded-lg bg-teal-600 px-2.5 py-1 text-[11px] font-bold text-white shadow-xs">
        {badgeText}
      </span>

      {!isRichStylable && (
        <>
          <span className="text-[11px] font-bold text-slate-600">
            Bấm <kbd className="rounded border border-slate-300 bg-white px-1 py-0.5 text-[10px] font-extrabold text-slate-700">Delete</kbd> hoặc <kbd className="rounded border border-slate-300 bg-white px-1 py-0.5 text-[10px] font-extrabold text-slate-700">Backspace</kbd> để xóa chi tiết này · <kbd className="rounded border border-slate-300 bg-white px-1 py-0.5 text-[10px] font-extrabold text-slate-700">Ctrl+Z</kbd> để hoàn tác
          </span>
          <Sep />
          <IBtn danger title="Xóa (Delete / Backspace)" onClick={onDelete}><Trash2 size={15} /></IBtn>
        </>
      )}

      {isRichStylable && hasText && (
        <>
          <select
            aria-label="Chọn phông chữ tiểu học"
            title="Chọn phông chữ thân thiện học sinh tiểu học"
            value={style.fontFamily || FONTS[0][0]}
            onChange={(e) => onStyle({ fontFamily: e.target.value })}
            className="h-8 w-28 flex-none cursor-pointer rounded-lg border border-slate-300 bg-white px-2 font-bold text-slate-800"
          >
            {FONTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>

          <div className="flex flex-none items-center rounded-lg border border-slate-300 bg-white">
            <button type="button" title="Giảm cỡ chữ" aria-label="Giảm cỡ chữ" onClick={() => onStyle({ fontSize: Math.max(12, +(fs - 1).toFixed(1)) })} className="flex h-8 w-7 cursor-pointer items-center justify-center hover:bg-slate-100"><Minus size={13} /></button>
            <span className="w-8 text-center font-bold text-slate-800">{fs}</span>
            <button type="button" title="Tăng cỡ chữ" aria-label="Tăng cỡ chữ" onClick={() => onStyle({ fontSize: Math.min(48, +(fs + 1).toFixed(1)) })} className="flex h-8 w-7 cursor-pointer items-center justify-center hover:bg-slate-100"><Plus size={13} /></button>
          </div>

          <label title="Chọn màu chữ" className="flex h-8 flex-none cursor-pointer items-center gap-1 rounded-lg border border-slate-300 bg-white px-1.5 font-bold text-slate-800">
            <span>A</span>
            <input type="color" aria-label="Màu chữ" value={style.color || '#111827'} onChange={(e) => onStyle({ color: e.target.value })} className="h-5 w-5 cursor-pointer border-0 bg-transparent p-0" />
          </label>

          <IBtn active={style.bold} title="In đậm" onClick={() => onStyle({ bold: !style.bold })}><Bold size={15} /></IBtn>
          <IBtn active={style.italic} title="In nghiêng" onClick={() => onStyle({ italic: !style.italic })}><Italic size={15} /></IBtn>
          <IBtn active={style.underline} title="Gạch chân" onClick={() => onStyle({ underline: !style.underline })}><Underline size={15} /></IBtn>
          <Sep />
          <IBtn active={!style.align || style.align === 'left'} title="Căn trái" onClick={() => onStyle({ align: 'left' })}><AlignLeft size={15} /></IBtn>
          <IBtn active={style.align === 'center'} title="Căn giữa" onClick={() => onStyle({ align: 'center' })}><AlignCenter size={15} /></IBtn>
          <IBtn active={style.align === 'right'} title="Căn phải" onClick={() => onStyle({ align: 'right' })}><AlignRight size={15} /></IBtn>
          <Sep />
        </>
      )}

      {/* Popover Nền & Viền (Progressive Disclosure — giữ thanh công cụ đúng 1 dòng 48px) */}
      {isRichStylable && (
      <>
      <div ref={popRef} className="relative flex-none">
        <button
          type="button"
          title="Chỉnh màu nền, kiểu viền, bo góc và độ mờ"
          onClick={() => setPopOpen((o) => !o)}
          className={`inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 font-extrabold transition-colors ${popOpen ? 'border-blue-600 bg-blue-100 text-blue-800' : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'}`}
        >
          <Palette size={14} /> Nền &amp; Viền
        </button>

        {popOpen && (
          <div className="absolute left-0 top-full z-50 mt-1.5 w-64 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-2xl">
            {hasBox && (
              <>
                <div className="mb-2.5 flex items-center justify-between">
                  <span className="font-bold text-slate-700">Màu nền khối</span>
                  <div className="flex items-center gap-1.5">
                    <input type="color" value={style.bg && style.bg !== 'transparent' ? style.bg : '#ffffff'} onChange={(e) => onStyle({ bg: e.target.value })} className="h-6 w-8 cursor-pointer rounded border border-slate-300" />
                    {style.bg && style.bg !== 'transparent' && (
                      <button type="button" onClick={() => onStyle({ bg: 'transparent' })} className="cursor-pointer rounded border border-slate-200 px-2 py-0.5 text-[11px] font-bold text-slate-600 hover:bg-slate-100">Xóa</button>
                    )}
                  </div>
                </div>
                <div className="mb-2.5 flex items-center justify-between">
                  <span className="font-bold text-slate-700">Màu viền</span>
                  <input type="color" value={style.borderColor || '#94a3b8'} onChange={(e) => onStyle({ borderColor: e.target.value, borderStyle: style.borderStyle && style.borderStyle !== 'none' ? style.borderStyle : 'solid' })} className="h-6 w-8 cursor-pointer rounded border border-slate-300" />
                </div>
                <div className="mb-2.5 flex items-center justify-between">
                  <span className="font-bold text-slate-700">Kiểu viền</span>
                  <select
                    value={style.borderStyle || (style.borderColor ? 'solid' : 'none')}
                    onChange={(e) => onStyle({ borderStyle: e.target.value, borderColor: e.target.value === 'none' ? '' : (style.borderColor || '#94a3b8') })}
                    className="h-7 cursor-pointer rounded-lg border border-slate-300 bg-white px-2 font-bold"
                  >
                    {BORDERS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                  </select>
                </div>
                <div className="mb-2.5">
                  <div className="mb-0.5 flex justify-between font-bold text-slate-700"><span>Bo góc</span><span>{style.radius ?? 10}px</span></div>
                  <input type="range" min={0} max={32} value={style.radius ?? 10} onChange={(e) => onStyle({ radius: Number(e.target.value) })} className="w-full accent-blue-600" />
                </div>
              </>
            )}
            <div>
              <div className="mb-0.5 flex justify-between font-bold text-slate-700"><span>Độ mờ (Opacity)</span><span>{Math.round((style.opacity ?? 1) * 100)}%</span></div>
              <input type="range" min={0.2} max={1} step={0.05} value={style.opacity ?? 1} onChange={(e) => onStyle({ opacity: Number(e.target.value) })} className="w-full accent-blue-600" />
            </div>
          </div>
        )}
      </div>

      <Sep />
      <IBtn title="Đưa lên lớp trên (Bring Forward)" onClick={() => onLayer(1)}><ArrowUpToLine size={15} /></IBtn>
      <IBtn title="Đưa xuống lớp dưới (Send Backward)" onClick={() => onLayer(-1)}><ArrowDownToLine size={15} /></IBtn>
      <IBtn title="Nhân bản nhanh (Ctrl+D)" onClick={onDuplicate}><Copy size={15} /></IBtn>
      <IBtn active={locked} title={locked ? 'Mở khóa vị trí' : 'Khóa vị trí để không kéo lệch'} onClick={onToggleLock}>
        {locked ? <Lock size={15} /> : <Unlock size={15} />}
      </IBtn>
      <IBtn danger title="Xóa (Delete / Backspace)" onClick={onDelete}><Trash2 size={15} /></IBtn>
      </>
      )}
    </div>
  )
}
