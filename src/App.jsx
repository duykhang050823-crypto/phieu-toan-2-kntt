import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  Check, ChevronDown, ChevronLeft, ChevronRight, Contrast, Download, Eye, EyeOff, FileImage,
  FilePlus2, FileText, Layers, LayoutList, Loader2, Maximize2, Move,
  Printer, Redo2, RotateCcw, Ruler, Shuffle, Undo2, ZoomIn, ZoomOut,
} from 'lucide-react'
import { useSheetStore } from './hooks/useSheetStore'
import ControlPanel from './components/ControlPanel'
import SheetPreview from './components/SheetPreview'
import CanvaToolbar from './components/CanvaToolbar'
import ErrorBoundary from './components/ErrorBoundary'
import { cloneItemBumped, newBlockOfType, uid } from './lib/generate'
import { lessonByNo } from './data/curriculum'
import { buildABVariants, buildThreeLevelDifferentiation } from './lib/variants'

const move = (arr, from, to) => { const a = [...arr]; const [x] = a.splice(from, 1); a.splice(to, 0, x); return a }
const DRAWER_KEY = 'ptt2:drawer'
const DRAWER_MIN = 280
const DRAWER_MAX = 440
const DRAWER_DEFAULT = 320
const clampDrawerW = (w) => Math.max(DRAWER_MIN, Math.min(DRAWER_MAX, Math.round(Number(w) || DRAWER_DEFAULT)))
function loadDrawerPref() {
  try {
    const raw = JSON.parse(localStorage.getItem(DRAWER_KEY) || 'null')
    if (raw && typeof raw === 'object') {
      return { open: raw.open !== false, width: clampDrawerW(raw.width) }
    }
  } catch {
    // Bỏ qua lỗi đọc localStorage
  }
  return { open: true, width: DRAWER_DEFAULT }
}
function saveDrawerPref(open, width) {
  try { localStorage.setItem(DRAWER_KEY, JSON.stringify({ open: !!open, width: clampDrawerW(width) })) } catch {}
}

const Btn = ({ icon: I, children, primary, active, violet, dark, ...p }) => (
  <button
    type="button"
    {...p}
    className={`inline-flex min-h-[36px] flex-none cursor-pointer items-center gap-1 rounded-xl border-2 px-2 text-xs font-extrabold transition-colors disabled:cursor-default disabled:opacity-40 ${
      primary ? 'border-amber-500 bg-amber-500 text-white hover:bg-amber-600'
      : dark ? 'border-slate-900 bg-slate-900 text-white hover:bg-slate-800'
      : violet ? 'border-violet-300 bg-violet-50 text-violet-900 hover:bg-violet-100'
      : active ? 'border-blue-600 bg-blue-50 text-blue-800'
      : 'border-slate-200 bg-white text-slate-700 hover:border-amber-300 hover:bg-amber-50'
    }`}
  >
    {I && <I size={15} />}{children}
  </button>
)

export default function App() {
  const st = useSheetStore()
  const { sheet, commit, setMeta, updatePage, updateBlock, updateCanvasItem } = st
  const pages = sheet.pages || []

  const [activePageId, setActivePageId] = useState(() => pages[0]?.id)
  const [showTeacherAnswers, setShowTeacherAnswers] = useState(false)
  const [zoom, setZoom] = useState(0.8)
  const [overflowMap, setOverflowMap] = useState({})
  const [fitting, setFitting] = useState(false)
  const [notice, setNotice] = useState(null)
  const [selected, setSelected] = useState(null) // { id, kind: 'block'|'canvas', pageId }
  const [exportOpen, setExportOpen] = useState(false)
  const [variantOpen, setVariantOpen] = useState(false)
  const [exporting, setExporting] = useState(false)
  const [exportPageIds, setExportPageIds] = useState(null) // null = Tất cả các trang
  const [drawerOpen, setDrawerOpen] = useState(() => loadDrawerPref().open)
  const [drawerWidth, setDrawerWidth] = useState(() => loadDrawerPref().width)
  const [isResizingDrawer, setIsResizingDrawer] = useState(false)

  const drawerWidthRef = useRef(drawerWidth)
  drawerWidthRef.current = drawerWidth
  const drawerOpenRef = useRef(drawerOpen)
  drawerOpenRef.current = drawerOpen

  const toggleDrawer = useCallback(() => {
    setDrawerOpen((prev) => {
      const next = !prev
      saveDrawerPref(next, drawerWidthRef.current)
      return next
    })
  }, [])

  const openDrawer = useCallback(() => {
    setDrawerOpen(true)
    saveDrawerPref(true, drawerWidthRef.current)
  }, [])

  const startResizeDrawer = useCallback((e) => {
    if (!drawerOpenRef.current) return
    e.preventDefault()
    const startX = e.clientX
    const startW = drawerWidthRef.current
    setIsResizingDrawer(true)
    document.body.style.userSelect = 'none'
    document.body.style.cursor = 'col-resize'

    const onMove = (ev) => {
      const nextW = clampDrawerW(startW + (ev.clientX - startX))
      drawerWidthRef.current = nextW
      setDrawerWidth(nextW)
    }
    const onUp = () => {
      setIsResizingDrawer(false)
      document.body.style.userSelect = ''
      document.body.style.cursor = ''
      saveDrawerPref(drawerOpenRef.current, drawerWidthRef.current)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
    }
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
  }, [])

  // Phím tắt Ctrl + \ (hoặc Cmd + \) bật/tắt bảng điều khiển bên trái
  useEffect(() => {
    const onToggleKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && (e.code === 'Backslash' || e.key === '\\')) {
        e.preventDefault()
        toggleDrawer()
      }
    }
    window.addEventListener('keydown', onToggleKey)
    return () => window.removeEventListener('keydown', onToggleKey)
  }, [toggleDrawer])

  const overRef = useRef(false)
  const dragId = useRef(null)
  const scroller = useRef(null)
  const pageRefs = useRef({})
  const exportRef = useRef(null)
  const variantRef = useRef(null)

  useEffect(() => {
    if (!variantOpen) return
    const h = (e) => { if (variantRef.current && !variantRef.current.contains(e.target)) setVariantOpen(false) }
    document.addEventListener('mousedown', h)
    return () => document.removeEventListener('mousedown', h)
  }, [variantOpen])

  const activePage = pages.find((p) => p.id === activePageId) || pages[0]
  const land = sheet.meta.orientation === 'landscape'
  const freeform = sheet.meta.layoutMode === 'freeform'
  const photocopy = !!sheet.meta.photocopy

  useEffect(() => {
    if (!pages.some((p) => p.id === activePageId) && pages[0]) setActivePageId(pages[0].id)
  }, [pages, activePageId])

  useEffect(() => {
    if (!exportOpen) return
    const h = (e) => { if (exportRef.current && !exportRef.current.contains(e.target)) setExportOpen(false) }
    document.addEventListener('mousedown', h)
    return () => document.removeEventListener('mousedown', h)
  }, [exportOpen])

  const toast = useCallback((text, type = 'info') => setNotice({ text, type }), [])
  useEffect(() => { if (!notice) return; const t = setTimeout(() => setNotice(null), 5500); return () => clearTimeout(t) }, [notice])

  const registerPageRef = useCallback((pid, el) => {
    if (el) pageRefs.current[pid] = el
    else delete pageRefs.current[pid]
  }, [])

  const onOverflow = useCallback((pid, val) => {
    setOverflowMap((prev) => {
      if (prev[pid] === val) return prev
      const next = { ...prev, [pid]: val }
      overRef.current = Object.values(next).some(Boolean)
      return next
    })
  }, [])

  const anyOverflow = useMemo(() => Object.values(overflowMap).some(Boolean), [overflowMap])
  useEffect(() => { overRef.current = anyOverflow }, [anyOverflow])

  const fitWidth = useCallback(() => {
    const w = scroller.current?.clientWidth || 900
    setZoom(Math.max(0.5, Math.min(1.25, +((w - 64) / (land ? 1123 : 794)).toFixed(2))))
  }, [land])
  useEffect(() => { fitWidth() }, [fitWidth])

  // Tự động co gọn vừa 1 trang A4 (trong ngưỡng đọc được ≥ 13pt)
  useEffect(() => {
    if (!fitting) return
    const t = setTimeout(() => {
      if (!overRef.current) { setFitting(false); toast('Đã tự động co gọn vừa khít 1 trang A4.', 'ok'); return }
      if (sheet.meta.margin > 5) setMeta({ margin: sheet.meta.margin - 1 }, 'fit')
      else if (sheet.meta.fontPt > 13) setMeta({ fontPt: +(sheet.meta.fontPt - 0.5).toFixed(1) }, 'fit')
      else { setFitting(false); toast('Đã đạt ngưỡng chữ tối thiểu 13pt. Hãy bấm “Đẩy bài dư sang Trang 2” hoặc bớt câu.', 'info') }
    }, 65)
    return () => clearTimeout(t)
  }, [fitting, sheet.meta.margin, sheet.meta.fontPt, setMeta, toast])

  // Chuyển hướng trang A4 Dọc <-> Ngang và tự động kẹp tọa độ (clamp) trong sự kiện onClick (không chạy trong useEffect)
  const setOrientation = useCallback((nextOri) => {
    if (nextOri === sheet.meta.orientation) return
    const newW = nextOri === 'landscape' ? 1123 : 794
    const newH = nextOri === 'landscape' ? 794 : 1123
    const pad = 28
    const clampBox = (box) => {
      if (!box) return box
      const w = Math.min(box.w || 200, newW - pad * 2)
      const h = Math.min(box.h || 120, newH - pad * 2)
      const x = Math.max(pad, Math.min(box.x || pad, newW - w - pad))
      const y = Math.max(pad, Math.min(box.y || pad, newH - h - pad))
      return { ...box, x: Math.round(x), y: Math.round(y), w: Math.round(w), h: Math.round(h) }
    }
    commit((s) => ({
      ...s,
      meta: { ...s.meta, orientation: nextOri },
      pages: s.pages.map((pg) => ({
        ...pg,
        blocks: pg.blocks.map((b) => (b.box ? { ...b, box: clampBox(b.box) } : b)),
        canvasItems: (pg.canvasItems || []).map((c) => clampBox(c)),
      })),
    }))
  }, [sheet.meta.orientation, commit])

  // Chuyển đổi Auto-Flow <-> Thiết kế tự do (đo tọa độ DOM từng trang để không nhảy vị trí)
  const toggleLayoutMode = () => {
    if (!freeform) {
      commit((s) => ({
        ...s,
        meta: { ...s.meta, layoutMode: 'freeform' },
        pages: s.pages.map((pg) => {
          const sheetEl = pageRefs.current[pg.id]
          const sRect = sheetEl?.getBoundingClientRect()
          return {
            ...pg,
            blocks: pg.blocks.map((b, i) => {
              if (b.box) return b
              const el = sheetEl?.querySelector(`[data-block-id="${b.id}"]`)
              if (el && sRect) {
                const r = el.getBoundingClientRect()
                return {
                  ...b,
                  box: {
                    x: Math.round((r.left - sRect.left) / zoom),
                    y: Math.round((r.top - sRect.top) / zoom),
                    w: Math.round(r.width / zoom),
                    h: Math.round(r.height / zoom),
                    rotate: 0, z: 12 + i, locked: false,
                  },
                }
              }
              return { ...b, box: { x: 56, y: 190 + i * 175, w: (land ? 1123 : 794) - 112, h: 155, rotate: 0, z: 12 + i, locked: false } }
            }),
          }
        }),
      }))
      toast('Đã bật chế độ Thiết kế tự do (Canva): kéo, đổi cỡ 8 điểm, xoay & căn lề thông minh.', 'ok')
    } else {
      setMeta({ layoutMode: 'auto' })
      toast('Đã chuyển về chế độ Tự động xếp gọn (không đè chữ).', 'info')
    }
  }

  const onAdd = useCallback((type, targetPid) => {
    const pid = targetPid || activePage?.id
    if (!pid) return
    const nb = newBlockOfType(type, sheet.meta)
    if (sheet.meta.layoutMode === 'freeform') {
      nb.box = { x: 64, y: 220, w: (land ? 1123 : 794) - 128, h: 165, rotate: 0, z: 30, locked: false }
    }
    updatePage(pid, (p) => ({ ...p, blocks: [...p.blocks, nb] }))
    setSelected({ id: nb.id, kind: 'block', pageId: pid })
  }, [activePage?.id, sheet.meta, land, updatePage])

  const onAddCanvas = useCallback((spec) => {
    const pid = activePage?.id
    if (!pid) return
    const item = {
      id: uid(),
      x: Math.round((land ? 1123 : 794) / 2 - (spec.w || 120) / 2),
      y: 260,
      w: spec.w || 120,
      h: spec.h || 80,
      rotate: 0,
      z: 30 + (activePage?.canvasItems?.length || 0),
      locked: false,
      style: spec.style || {},
      ...spec,
    }
    updatePage(pid, (p) => ({ ...p, canvasItems: [...(p.canvasItems || []), item] }))
    setSelected({ id: item.id, kind: 'canvas', pageId: pid })
  }, [activePage, land, updatePage])

  const onUpdateBlockBox = useCallback((pid, id, patch, key) => {
    updateBlock(pid, id, (b) => ({ ...b, box: { ...(b.box || { x: 56, y: 200, w: 680, h: 160, rotate: 0, z: 12 }), ...patch } }), key)
  }, [updateBlock])

  const selectedObj = useMemo(() => {
    if (!selected) return null
    const pg = pages.find((p) => p.id === selected.pageId)
    if (!pg) return null
    if (selected.kind === 'block') {
      const b = pg.blocks.find((x) => x.id === selected.id)
      return b ? { id: b.id, kind: 'block', style: b.style || {}, locked: !!b.box?.locked, raw: b, pageId: pg.id } : null
    }
    const c = (pg.canvasItems || []).find((x) => x.id === selected.id)
    return c ? { id: c.id, kind: c.kind, shape: c.shape, style: c.style || {}, locked: !!c.locked, raw: c, pageId: pg.id } : null
  }, [selected, pages])

  const handleToolbarStyle = (patch) => {
    if (!selectedObj) return
    if (selected.kind === 'block') {
      updateBlock(selected.pageId, selected.id, (b) => ({ ...b, style: { ...(b.style || {}), ...patch } }), 'style')
    } else {
      updateCanvasItem(selected.pageId, selected.id, (c) => ({ ...c, style: { ...(c.style || {}), ...patch } }), 'style')
    }
  }

  const handleToolbarLayer = (delta) => {
    if (!selectedObj) return
    if (selected.kind === 'block') {
      onUpdateBlockBox(selected.pageId, selected.id, { z: Math.max(1, (selectedObj.raw.box?.z ?? 15) + delta) })
    } else {
      updateCanvasItem(selected.pageId, selected.id, (c) => ({ ...c, z: Math.max(1, (c.z ?? 20) + delta) }))
    }
  }

  const handleDuplicateSelected = useCallback(() => {
    if (!selected) return
    const pg = pages.find((p) => p.id === selected.pageId)
    if (!pg) return
    if (selected.kind === 'block') {
      const idx = pg.blocks.findIndex((b) => b.id === selected.id)
      if (idx < 0) return
      const copy = JSON.parse(JSON.stringify(pg.blocks[idx]))
      copy.id = uid()
      if (copy.box) { copy.box.x += 20; copy.box.y += 20; copy.box.z = (copy.box.z || 15) + 1 }
      updatePage(pg.id, (p) => ({ ...p, blocks: [...p.blocks.slice(0, idx + 1), copy, ...p.blocks.slice(idx + 1)] }))
      setSelected({ id: copy.id, kind: 'block', pageId: pg.id })
    } else {
      const orig = (pg.canvasItems || []).find((c) => c.id === selected.id)
      if (!orig) return
      const copy = { ...JSON.parse(JSON.stringify(orig)), id: uid(), x: orig.x + 20, y: orig.y + 20, z: (orig.z || 20) + 1 }
      updatePage(pg.id, (p) => ({ ...p, canvasItems: [...(p.canvasItems || []), copy] }))
      setSelected({ id: copy.id, kind: 'canvas', pageId: pg.id })
    }
  }, [selected, pages, updatePage])

  const handleDeleteSelected = useCallback(() => {
    if (!selected) return
    if (selected.kind === 'block') {
      updatePage(selected.pageId, (p) => ({ ...p, blocks: p.blocks.filter((b) => b.id !== selected.id) }))
    } else {
      updatePage(selected.pageId, (p) => ({ ...p, canvasItems: (p.canvasItems || []).filter((c) => c.id !== selected.id) }))
    }
    setSelected(null)
  }, [selected, updatePage])

  const handleToggleLock = () => {
    if (!selectedObj) return
    if (selected.kind === 'block') onUpdateBlockBox(selected.pageId, selected.id, { locked: !selectedObj.locked })
    else updateCanvasItem(selected.pageId, selected.id, (c) => ({ ...c, locked: !c.locked }))
  }

  // Phím tắt Canva
  useEffect(() => {
    const h = (e) => {
      if (e.target.isContentEditable || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return
      const mod = e.ctrlKey || e.metaKey
      if (mod && e.key.toLowerCase() === 'z') { e.preventDefault(); e.shiftKey ? st.redo() : st.undo(); return }
      if (mod && e.key.toLowerCase() === 'y') { e.preventDefault(); st.redo(); return }
      if (mod && e.key.toLowerCase() === 'd' && selected) { e.preventDefault(); handleDuplicateSelected(); return }
      if (e.key === 'Escape') { setSelected(null); setExportOpen(false); setVariantOpen(false); return }
      if ((e.key === 'Delete' || e.key === 'Backspace') && selected) { e.preventDefault(); handleDeleteSelected(); return }
      if (selected && ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        if (selected.kind === 'block' && !freeform) return
        if (selectedObj?.locked) return
        e.preventDefault()
        const step = e.shiftKey ? 10 : 1
        const dx = e.key === 'ArrowLeft' ? -step : e.key === 'ArrowRight' ? step : 0
        const dy = e.key === 'ArrowUp' ? -step : e.key === 'ArrowDown' ? step : 0
        if (selected.kind === 'canvas') {
          updateCanvasItem(selected.pageId, selected.id, (c) => ({ ...c, x: c.x + dx, y: c.y + dy }), 'nudge')
        } else if (selectedObj?.raw) {
          onUpdateBlockBox(selected.pageId, selected.id, { x: (selectedObj.raw.box?.x || 56) + dx, y: (selectedObj.raw.box?.y || 200) + dy }, 'nudge')
        }
      }
    }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [st, selected, selectedObj, freeform, handleDuplicateSelected, handleDeleteSelected, updateCanvasItem, onUpdateBlockBox])

  // Tổng hợp dữ liệu động cho "Trang Đáp án GV" trực tiếp từ toàn bộ các trang phiếu học sinh (không bao giờ lệch dữ liệu)
  const resolvedPages = useMemo(() => {
    const studentPages = pages.filter((p) => !p.forceAnswer && !p.isAnswerSheet)
    const derivedBlocks = studentPages.flatMap((sp) =>
      (sp.blocks || [])
        .filter((b) => !['selfeval', 'praise', 'footer'].includes(b.type) && !b.hidden)
        .map((b) => ({
          ...b,
          id: `ans_${sp.id}_${b.id}`,
          _srcPageId: sp.id,
          _srcBlockId: b.id,
        })),
    )
    return pages.map((pg) =>
      pg.forceAnswer || pg.isAnswerSheet
        ? { ...pg, isAnswerSheet: true, blocks: derivedBlocks }
        : pg,
    )
  }, [pages])

  /* ---------- Chọn trang & Xuất file đa định dạng (PDF / Word .docx / PNG Zalo) ---------- */
  const selectedExportPages = useMemo(() => {
    if (!exportPageIds) return resolvedPages
    const valid = resolvedPages.filter((p) => exportPageIds.includes(p.id))
    return valid.length > 0 ? valid : resolvedPages
  }, [exportPageIds, resolvedPages])

  const selectedExportIdSet = useMemo(
    () => new Set(selectedExportPages.map((p) => p.id)),
    [selectedExportPages],
  )
  const isAllExportSelected = selectedExportPages.length === resolvedPages.length
  const lastPrintPageId = selectedExportPages[selectedExportPages.length - 1]?.id

  const toggleExportPage = useCallback((pid) => {
    setExportPageIds((prev) => {
      const currentIds = prev ? resolvedPages.filter((p) => prev.includes(p.id)).map((p) => p.id) : resolvedPages.map((p) => p.id)
      const exists = currentIds.includes(pid)
      if (exists) {
        if (currentIds.length <= 1) return currentIds // Luôn giữ ít nhất 1 trang được chọn
        return currentIds.filter((id) => id !== pid)
      }
      const next = resolvedPages.filter((p) => currentIds.includes(p.id) || p.id === pid).map((p) => p.id)
      return next.length === resolvedPages.length ? null : next
    })
  }, [resolvedPages])

  const handlePrintPdf = () => {
    setExportOpen(false)
    setSelected(null)
    setTimeout(() => window.print(), 60)
  }

  const handleExportWord = async () => {
    setExportOpen(false)
    setExporting(true)
    try {
      const { exportToDocx } = await import('./lib/exportEngine')
      const pageNums = isAllExportSelected
        ? null
        : selectedExportPages.map((p) => resolvedPages.findIndex((x) => x.id === p.id) + 1)
      await exportToDocx({ ...sheet, pages: selectedExportPages }, showTeacherAnswers, pageNums)
      toast(`Đã xuất file Word (.docx) gồm ${selectedExportPages.length} trang đã chọn!`, 'ok')
    } catch (err) {
      toast(`Lỗi xuất file Word: ${err.message}`, 'error')
    } finally {
      setExporting(false)
    }
  }

  const handleExportPng = async () => {
    setExportOpen(false)
    setSelected(null)
    setExporting(true)
    try {
      await new Promise((r) => setTimeout(r, 80))
      const { exportPagesToPng } = await import('./lib/exportEngine')
      const items = selectedExportPages
        .map((p) => ({
          el: pageRefs.current[p.id],
          pageNo: resolvedPages.findIndex((x) => x.id === p.id) + 1,
        }))
        .filter((item) => Boolean(item.el))
      await exportPagesToPng(items, sheet.meta.lessonNo)
      toast(`Đã xuất ${items.length} ảnh PNG siêu nét (3x) cho các trang đã chọn!`, 'ok')
    } catch (err) {
      toast(`Lỗi xuất ảnh PNG: ${err.message}`, 'error')
    } finally {
      setExporting(false)
    }
  }

  const makePageCtx = (pg) => {
    const pid = pg.id
    const resolveTarget = (bid) => {
      const found = (pg.blocks || []).find((b) => b.id === bid)
      if (found?._srcPageId && found?._srcBlockId) {
        return { targetPid: found._srcPageId, targetBid: found._srcBlockId }
      }
      return { targetPid: pid, targetBid: bid }
    }
    return {
      show: showTeacherAnswers,
      ub: (bid, fn, key) => {
        const { targetPid, targetBid } = resolveTarget(bid)
        updateBlock(targetPid, targetBid, fn, key)
      },
      dragId,
      move: (bid, d) => {
        const { targetPid, targetBid } = resolveTarget(bid)
        updatePage(targetPid, (p) => { const i = p.blocks.findIndex((b) => b.id === targetBid); const j = i + d; return j < 0 || j >= p.blocks.length ? p : { ...p, blocks: move(p.blocks, i, j) } })
      },
      reorder: (from, to) => {
        const { targetPid, targetBid: fromBid } = resolveTarget(from)
        const { targetBid: toBid } = resolveTarget(to)
        updatePage(targetPid, (p) => { const i = p.blocks.findIndex((b) => b.id === fromBid); const j = p.blocks.findIndex((b) => b.id === toBid); return i < 0 || j < 0 || i === j ? p : { ...p, blocks: move(p.blocks, i, j) } })
      },
      dup: (bid) => {
        const { targetPid, targetBid } = resolveTarget(bid)
        updatePage(targetPid, (p) => { const i = p.blocks.findIndex((b) => b.id === targetBid); if (i < 0) return p; const c = { ...JSON.parse(JSON.stringify(p.blocks[i])), id: uid() }; return { ...p, blocks: [...p.blocks.slice(0, i + 1), c, ...p.blocks.slice(i + 1)] } })
      },
      del: (bid) => {
        const { targetPid, targetBid } = resolveTarget(bid)
        updatePage(targetPid, (p) => ({ ...p, blocks: p.blocks.filter((b) => b.id !== targetBid) }))
        setSelected((s) => (s?.id === bid || s?.id === targetBid ? null : s))
      },
      addItem: (bid) => {
        const { targetPid, targetBid } = resolveTarget(bid)
        updateBlock(targetPid, targetBid, (b) => {
          if (b.type === 'match') {
            const left = b.left || []
            const right = b.right || []
            const l = left[left.length - 1] || { icon: 'cat', label: '5 + 5' }
            const r = right[right.length - 1] || { icon: 'fish', label: '10' }
            return { ...b, left: [...left, { ...l }], right: [...right, { ...r }], map: [...(b.map || []), left.length] }
          }
          if (b.type === 'chain') return { ...b, steps: [...(b.steps || []), { op: '+ 5' }] }
          const items = Array.isArray(b.items) ? b.items : []
          return { ...b, items: [...items, cloneItemBumped(items[items.length - 1])] }
        })
      },
      removeItem: (bid) => {
        const { targetPid, targetBid } = resolveTarget(bid)
        updateBlock(targetPid, targetBid, (b) => {
          if (b.type === 'match') {
            const left = b.left || []
            const right = b.right || []
            if (left.length <= 1) return b
            const n = left.length - 1
            return { ...b, left: left.slice(0, n), right: right.slice(0, n), map: left.slice(0, n).map((_, i) => (b.map?.[i] < n ? b.map[i] : i)) }
          }
          if (b.type === 'chain') return (b.steps || []).length <= 1 ? b : { ...b, steps: b.steps.slice(0, -1) }
          const items = Array.isArray(b.items) ? b.items : []
          return items.length <= 1 ? b : { ...b, items: items.slice(0, -1) }
        })
      },
    }
  }

  const words = (activePage?.blocks || []).filter((b) => b.type === 'word')
  const globalLines = {
    value: words[0]?.lines ?? 4,
    set: (v) => commit((s) => ({ ...s, pages: s.pages.map((p) => ({ ...p, blocks: p.blocks.map((b) => (b.type === 'word' ? { ...b, lines: v } : b)) })) }), 'gl'),
  }
  const tpl = {
    list: st.templates,
    save: st.saveTemplate,
    rename: st.renameTemplate,
    duplicate: st.duplicateTemplate,
    load: st.loadTemplate,
    remove: st.deleteTemplate,
  }

  const handleMakeAB = () => {
    setVariantOpen(false)
    const abPages = buildABVariants(sheet, activePage)
    commit((s) => ({ ...s, pages: abPages }))
    setActivePageId(abPages[0].id)
    toast('Đã tạo bộ Phiếu Mã đề A & Mã đề B (2 trang liên tiếp, tự tính lại 100% đáp án)!', 'ok')
  }

  const handleMake3Levels = () => {
    setVariantOpen(false)
    const lvPages = buildThreeLevelDifferentiation(sheet, activePage)
    commit((s) => ({ ...s, pages: lvPages }))
    setActivePageId(lvPages[0].id)
    toast('Đã xuất bộ 3 trang phân hóa: Mức 1 (Hỗ trợ có gợi ý) – Mức 2 (Chuẩn SGK) – Mức 3 (Nâng cao)!', 'ok')
  }

  return (
    <div className="app-shell flex h-full flex-col lg:flex-row">
      <style>{`@page{size:A4 ${land ? 'landscape' : 'portrait'};margin:0}`}</style>

      {/* Cột trái kiểu Canva: Thanh icon cố định + Ngăn kéo thu gọn & kéo giãn mượt mà */}
      <aside
        className="no-print relative z-30 flex-none border-r border-slate-200 bg-slate-50 lg:h-full"
        aria-label="Bảng công cụ Canva"
      >
        <ErrorBoundary zone="Thanh công cụ bên trái" compact>
          <ControlPanel
            sheet={sheet}
            setMeta={setMeta}
            setOrientation={setOrientation}
            selectLesson={st.selectLesson}
            onAdd={onAdd}
            onAddCanvas={onAddCanvas}
            tpl={tpl}
            globalLines={globalLines}
            drawerOpen={drawerOpen}
            drawerWidth={drawerWidth}
            isResizing={isResizingDrawer}
            onToggleDrawer={toggleDrawer}
            onOpenDrawer={openDrawer}
          />
        </ErrorBoundary>

        {/* Thanh kéo điều chỉnh độ rộng mép phải (280px – 440px) */}
        {drawerOpen && (
          <div
            role="separator"
            aria-orientation="vertical"
            aria-label="Kéo để chỉnh độ rộng bảng điều khiển"
            title="Kéo để thay đổi độ rộng bảng điều khiển (280px – 440px)"
            onPointerDown={startResizeDrawer}
            className={`hidden lg:block absolute right-0 top-0 bottom-0 z-30 w-1.5 cursor-col-resize transition-colors ${
              isResizingDrawer ? 'bg-amber-500/80' : 'bg-transparent hover:bg-amber-400/60'
            }`}
          />
        )}

        {/* Nút tai thỏ gạt đóng/mở nằm chính giữa mép phải */}
        <button
          type="button"
          onClick={toggleDrawer}
          aria-expanded={drawerOpen}
          aria-label={drawerOpen ? 'Thu gọn bảng điều khiển' : 'Mở bảng điều khiển'}
          title={drawerOpen ? 'Thu gọn bảng điều khiển (Ctrl+\\)' : 'Mở bảng điều khiển (Ctrl+\\)'}
          className="hidden lg:flex absolute -right-[18px] top-1/2 z-40 h-14 w-[18px] -translate-y-1/2 cursor-pointer items-center justify-center rounded-r-xl border border-l-0 border-slate-300 bg-white text-slate-500 shadow-md transition-colors hover:border-amber-400 hover:bg-amber-50 hover:text-amber-700"
        >
          {drawerOpen ? <ChevronLeft size={14} /> : <ChevronRight size={14} />}
        </button>
      </aside>

      <main className={`relative flex min-h-0 min-w-0 flex-1 flex-col ${land ? 'land' : ''}`}>
        {/* Thanh công cụ trên cùng — Khóa cứng 1 hàng duy nhất (h-14, flex-nowrap, không rớt dòng) */}
        <header className="app-toolbar no-print relative z-50 flex h-14 flex-none flex-nowrap items-center justify-between gap-2 border-b border-slate-200 bg-white px-3">
          {/* Cụm Trái: Thao tác đề */}
          <div className="flex flex-none items-center gap-1.5">
            <Btn icon={Undo2} onClick={st.undo} disabled={!st.canUndo} aria-label="Hoàn tác" title="Hoàn tác (Ctrl+Z)" />
            <Btn icon={Redo2} onClick={st.redo} disabled={!st.canRedo} aria-label="Làm lại" title="Làm lại (Ctrl+Y)" />

            <div ref={variantRef} className="relative">
              <Btn
                icon={Layers}
                active={variantOpen}
                onClick={() => { setVariantOpen((o) => !o); setExportOpen(false) }}
                title="Sinh đề mới, khôi phục bản gốc SGK, trộn đề A/B hoặc phân hóa 3 mức độ"
              >
                <span className="whitespace-nowrap">Đề &amp; Trộn đề</span>
                <ChevronDown size={13} />
              </Btn>
              {variantOpen && (
                <div className="absolute left-0 top-full z-50 mt-1.5 w-72 rounded-2xl border border-slate-200 bg-white p-2 shadow-2xl">
                  <button
                    type="button"
                    onClick={() => {
                      setVariantOpen(false)
                      st.freshSeed()
                      const curLesson = lessonByNo(sheet.meta.lessonNo)
                      toast(`Đã tạo bộ số liệu mới cho Bài ${curLesson.no}: ${curLesson.title}!`, 'ok')
                    }}
                    className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-xs font-bold text-slate-800 hover:bg-amber-50"
                  >
                    <Shuffle size={15} className="flex-none text-amber-600" />
                    <span>Sinh đề số liệu mới</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => { setVariantOpen(false); if (window.confirm('Khôi phục phiếu về bản gốc SGK? (Có thể Hoàn tác)')) st.restore() }}
                    className="mb-1.5 flex w-full cursor-pointer items-center gap-2.5 rounded-xl border-b border-slate-100 px-2.5 py-2 text-left text-xs font-bold text-slate-700 hover:bg-slate-50"
                  >
                    <RotateCcw size={15} className="flex-none text-slate-500" />
                    <span>Khôi phục bản gốc SGK</span>
                  </button>
                  <button type="button" onClick={handleMakeAB} className="flex w-full cursor-pointer items-start gap-2.5 rounded-xl p-2 text-left hover:bg-amber-50">
                    <span className="flex h-7 w-7 flex-none items-center justify-center rounded-lg bg-amber-100 font-head text-xs font-extrabold text-amber-800">A/B</span>
                    <div>
                      <div className="text-xs font-extrabold text-slate-900">Tạo Phiếu A &amp; Phiếu B</div>
                      <div className="text-[11px] font-semibold text-slate-500">Chống chép bài, tự tính lại 100% đáp án</div>
                    </div>
                  </button>
                  <button type="button" onClick={handleMake3Levels} className="flex w-full cursor-pointer items-start gap-2.5 rounded-xl p-2 text-left hover:bg-violet-50">
                    <span className="flex h-7 w-7 flex-none items-center justify-center rounded-lg bg-violet-100 font-head text-xs font-extrabold text-violet-800">3M</span>
                    <div>
                      <div className="text-xs font-extrabold text-slate-900">Phân hóa 3 mức độ (1-Click)</div>
                      <div className="text-[11px] font-semibold text-slate-500">Hỗ trợ (gợi ý mờ) · Chuẩn SGK · Nâng cao</div>
                    </div>
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Cụm Giữa: Chế độ thiết kế [Xếp gọn | Tự do] & Hiển thị */}
          <div className="flex flex-none items-center gap-1.5">
            <div role="group" aria-label="Chế độ bố cục phiếu" className="inline-flex h-9 items-center rounded-xl border-2 border-slate-200 bg-slate-100 p-0.5">
              <button
                type="button"
                onClick={() => { if (freeform) toggleLayoutMode() }}
                title="Tự động xếp gọn các bài tập nối tiếp nhau, không đè chữ"
                className={`inline-flex h-full cursor-pointer items-center gap-1 whitespace-nowrap rounded-lg px-2.5 text-xs font-extrabold transition-colors ${!freeform ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'}`}
              >
                <LayoutList size={14} /> Xếp gọn
              </button>
              <button
                type="button"
                onClick={() => { if (!freeform) toggleLayoutMode() }}
                title="Thiết kế tự do kiểu Canva: kéo thả, xoay, đổi cỡ mọi khối & phần tử trên tờ A4"
                className={`inline-flex h-full cursor-pointer items-center gap-1 whitespace-nowrap rounded-lg px-2.5 text-xs font-extrabold transition-colors ${freeform ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'}`}
              >
                <Move size={14} /> Tự do
              </button>
            </div>

            <Btn
              icon={showTeacherAnswers ? EyeOff : Eye}
              active={showTeacherAnswers}
              onClick={() => setShowTeacherAnswers((v) => !v)}
              aria-pressed={showTeacherAnswers}
              title="Bật hoặc tắt hiển thị đáp án giáo viên đồng loạt trên tất cả các trang"
            >
              <span className="whitespace-nowrap">Đáp án GV</span>
            </Btn>

            <Btn
              icon={Contrast}
              dark={photocopy}
              onClick={() => setMeta({ photocopy: !photocopy })}
              aria-pressed={photocopy}
              title="Chế độ Photocopy Đen Trắng: nền trắng tinh #FFF, chữ & viền đen đậm #000, hình nét mảnh để HS tự tô màu"
            >
              <span className="whitespace-nowrap">In Đen Trắng</span>
            </Btn>
          </div>

          {/* Cụm Phải: Nút Xuất & Chia sẻ ghim gọn sát lề phải */}
          <div className="flex flex-none items-center gap-1.5">
            <div ref={exportRef} className="relative">
              <Btn
                icon={exporting ? Loader2 : Download}
                primary
                disabled={exporting}
                onClick={() => { setExportOpen((o) => !o); setVariantOpen(false) }}
                title="Xuất phiếu sang PDF A4, Word (.docx) hoặc ảnh PNG gửi Zalo"
              >
                <span className="whitespace-nowrap">Xuất &amp; Chia sẻ</span>
                <ChevronDown size={14} />
              </Btn>
              {exportOpen && (
                <div className="absolute right-0 top-full z-50 mt-1.5 w-80 rounded-2xl border border-slate-200 bg-white p-2.5 shadow-2xl">
                  {/* Bộ chọn trang xuất (áp dụng đồng bộ cho PDF, Word & PNG) */}
                  <div className="mb-2 border-b border-slate-100 pb-2.5">
                    <div className="mb-1.5 flex items-center justify-between px-0.5">
                      <span className="text-[11px] font-extrabold uppercase tracking-wide text-slate-500">Chọn trang xuất</span>
                      <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-extrabold text-amber-900">
                        {selectedExportPages.length}/{pages.length} trang
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() => setExportPageIds(null)}
                        aria-pressed={isAllExportSelected}
                        className={`inline-flex h-7 cursor-pointer items-center gap-1 rounded-lg border px-2.5 text-[11px] font-extrabold transition-colors ${
                          isAllExportSelected
                            ? 'border-amber-500 bg-amber-500 text-white'
                            : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-amber-300 hover:bg-amber-50'
                        }`}
                      >
                        {isAllExportSelected && <Check size={12} />} Tất cả
                      </button>
                      {pages.map((pg, idx) => {
                        const checked = selectedExportIdSet.has(pg.id)
                        const isLastRemaining = checked && selectedExportPages.length === 1
                        return (
                          <button
                            key={pg.id}
                            type="button"
                            onClick={() => toggleExportPage(pg.id)}
                            aria-pressed={checked}
                            title={isLastRemaining ? 'Cần giữ ít nhất 1 trang để xuất' : `Chọn hoặc bỏ chọn Trang ${idx + 1}`}
                            className={`inline-flex h-7 cursor-pointer items-center gap-1 rounded-lg border px-2 text-[11px] font-bold transition-colors ${
                              checked
                                ? 'border-blue-500 bg-blue-50 text-blue-800'
                                : 'border-slate-200 bg-white text-slate-500 hover:border-slate-300 hover:bg-slate-50'
                            }`}
                          >
                            <span className={`flex h-3.5 w-3.5 items-center justify-center rounded border ${checked ? 'border-blue-600 bg-blue-600 text-white' : 'border-slate-300 bg-white'}`}>
                              {checked && <Check size={10} strokeWidth={3} />}
                            </span>
                            Trang {idx + 1}
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  <button type="button" onClick={handlePrintPdf}
                    className="flex w-full cursor-pointer items-start gap-2.5 rounded-xl p-2 text-left hover:bg-amber-50">
                    <span className="flex h-9 w-9 flex-none items-center justify-center rounded-lg bg-amber-100 text-amber-700"><Printer size={18} /></span>
                    <div>
                      <div className="text-xs font-extrabold text-slate-900">In / Xuất PDF chuẩn A4</div>
                      <div className="text-[11px] font-semibold text-slate-500">
                        Xuất {selectedExportPages.length} trang A4 đã chọn, không trang trắng thừa
                      </div>
                    </div>
                  </button>
                  <button type="button" onClick={handleExportWord}
                    className="flex w-full cursor-pointer items-start gap-2.5 rounded-xl p-2 text-left hover:bg-blue-50">
                    <span className="flex h-9 w-9 flex-none items-center justify-center rounded-lg bg-blue-100 text-blue-700"><FileText size={18} /></span>
                    <div>
                      <div className="text-xs font-extrabold text-slate-900">Xuất file Word chỉnh sửa được (.docx)</div>
                      <div className="text-[11px] font-semibold text-slate-500">
                        Xuất {selectedExportPages.length} trang đã chọn — mở Microsoft Word sửa tiếp
                      </div>
                    </div>
                  </button>
                  <button type="button" onClick={handleExportPng}
                    className="flex w-full cursor-pointer items-start gap-2.5 rounded-xl p-2 text-left hover:bg-emerald-50">
                    <span className="flex h-9 w-9 flex-none items-center justify-center rounded-lg bg-emerald-100 text-emerald-700"><FileImage size={18} /></span>
                    <div>
                      <div className="text-xs font-extrabold text-slate-900">Xuất ảnh PNG siêu nét (Zalo)</div>
                      <div className="text-[11px] font-semibold text-slate-500">
                        Xuất {selectedExportPages.length} ảnh PNG 3x không vỡ chữ, gửi thẳng phụ huynh
                      </div>
                    </div>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Thanh công cụ ngữ cảnh 1 dòng duy nhất (48px) */}
        <ErrorBoundary zone="Thanh công cụ ngữ cảnh" compact onRecover={() => setSelected(null)}>
          <CanvaToolbar
            selected={selectedObj}
            onStyle={handleToolbarStyle}
            onLayer={handleToolbarLayer}
            onDuplicate={handleDuplicateSelected}
            onToggleLock={handleToggleLock}
            onDelete={handleDeleteSelected}
          />
        </ErrorBoundary>

        {notice && (
          <div role="status" className={`no-print flex items-center justify-between gap-2 px-4 py-2 text-xs font-extrabold ${
            notice.type === 'error' ? 'bg-rose-100 text-rose-900' : notice.type === 'ok' ? 'bg-emerald-100 text-emerald-900' : 'bg-amber-100 text-amber-900'
          }`}>
            <span>{notice.text}</span>
            <button type="button" onClick={() => setNotice(null)} className="cursor-pointer underline">Đóng</button>
          </div>
        )}

        {/* Vùng làm việc Đa trang (Multi-page Document Canvas) */}
        <div ref={scroller} onMouseDown={() => setSelected(null)} className="preview-scroll min-h-0 flex-1 overflow-auto bg-slate-200 p-6 pb-24">
          <ErrorBoundary zone="Khung thiết kế phiếu A4" onRecover={() => setSelected(null)}>
            <div className="zoom-wrap mx-auto w-fit" style={{ zoom }}>
              {resolvedPages.map((pg, idx) => (
                <SheetPreview
                  key={pg.id}
                  meta={sheet.meta}
                  page={pg}
                  pageIndex={idx}
                  totalPages={resolvedPages.length}
                  isActive={pg.id === activePage?.id}
                  onActivate={() => setActivePageId(pg.id)}
                  setMeta={setMeta}
                  setOrientation={setOrientation}
                  ctx={makePageCtx(pg)}
                  onOverflow={onOverflow}
                  onAdd={onAdd}
                  onFitOnePage={() => setFitting(true)}
                  onPushOverflow={(pid, ids) => { st.pushBlocksToNextPage(pid, ids); toast('Đã đẩy phần bài tập dư sang trang tiếp theo!', 'ok') }}
                  onMovePage={st.movePage}
                  onDuplicatePage={st.duplicatePage}
                  onDeletePage={st.deletePage}
                  onTogglePageHeader={(pid) => updatePage(pid, (p) => ({ ...p, showHeader: !p.showHeader }))}
                  onRenamePage={(pid, label) => updatePage(pid, (p) => ({ ...p, label }))}
                  zoom={zoom}
                  moveMode={freeform}
                  selected={selected}
                  onSelect={setSelected}
                  onUpdateBlockBox={onUpdateBlockBox}
                  onUpdateCanvasItem={updateCanvasItem}
                  registerPageRef={registerPageRef}
                  printHidden={!selectedExportIdSet.has(pg.id)}
                  isLastPrintPage={pg.id === lastPrintPageId}
                />
              ))}

              {/* Thanh + Thêm trang mới kiểu Canva */}
              <div className="no-print mt-2 flex items-center justify-center gap-2" style={{ fontSize: '13px' }}>
                <button type="button" onClick={() => st.addPage('blank')}
                  className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-2xl border-2 border-dashed border-slate-400 bg-white/90 px-5 font-extrabold text-slate-700 shadow-xs hover:border-amber-500 hover:bg-amber-50 hover:text-amber-900">
                  <FilePlus2 size={17} /> + Thêm trang mới (Bài tập mở rộng)
                </button>
                <button type="button" onClick={() => { st.addPage('answers'); setShowTeacherAnswers(true); toast('Đã thêm Trang Đáp án GV tự động đồng bộ 100% với nội dung các trang phiếu.', 'ok') }}
                  className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-2xl border-2 border-dashed border-rose-300 bg-rose-50/80 px-5 font-extrabold text-rose-800 shadow-xs hover:border-rose-500 hover:bg-rose-100">
                  <Eye size={17} /> + Thêm Trang Đáp án GV
                </button>
              </div>
            </div>
          </ErrorBoundary>
        </div>

        {/* Thanh Zoom nổi góc dưới phải */}
        <div className="no-print fixed bottom-4 right-5 z-40 flex items-center gap-1.5 rounded-2xl border border-slate-300 bg-white/95 px-3 py-1.5 shadow-xl backdrop-blur-xs">
          <button type="button" aria-label="Thu nhỏ" onClick={() => setZoom((z) => Math.max(0.5, +(z - 0.1).toFixed(2)))} className="tbtn"><ZoomOut size={15} /></button>
          <input type="range" aria-label="Mức thu phóng" min={50} max={150} value={Math.round(zoom * 100)} onChange={(e) => setZoom(Number(e.target.value) / 100)} className="w-20 cursor-pointer accent-amber-500" />
          <span className="w-10 text-center text-xs font-extrabold text-slate-700">{Math.round(zoom * 100)}%</span>
          <button type="button" aria-label="Phóng to" onClick={() => setZoom((z) => Math.min(1.5, +(z + 0.1).toFixed(2)))} className="tbtn"><ZoomIn size={15} /></button>
          <span className="h-4 w-px bg-slate-200" />
          <button type="button" onClick={fitWidth} title="Vừa màn hình" className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-lg px-2 text-xs font-bold text-slate-700 hover:bg-amber-50">
            <Maximize2 size={13} /> Vừa màn hình
          </button>
          {!freeform && (
            <button type="button" onClick={() => setFitting(true)} disabled={fitting} title="Tự động co gọn vừa 1 trang A4" className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-lg px-2 text-xs font-bold text-amber-800 hover:bg-amber-50">
              <Ruler size={13} /> Vừa 1 trang
            </button>
          )}
        </div>
      </main>
    </div>
  )
}
