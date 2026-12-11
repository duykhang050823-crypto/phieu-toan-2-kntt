import {
  AlignmentType, BorderStyle, Document, Packer, PageBreak, PageOrientation,
  Paragraph, Table, TableCell, TableRow, TextRun, WidthType,
} from 'docx'
import { saveAs } from 'file-saver'
import { toPng } from 'html-to-image'
import { GOALS, lessonByNo } from '../data/curriculum'
import { calcVertical, evalExpr } from './math'

const FONT = 'Arial'
const NO_BORDER = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' }
const NO_BORDERS = { top: NO_BORDER, bottom: NO_BORDER, left: NO_BORDER, right: NO_BORDER }
const THIN_BORDER = { style: BorderStyle.SINGLE, size: 6, color: '334155' }
const BOX_BORDERS = { top: THIN_BORDER, bottom: THIN_BORDER, left: THIN_BORDER, right: THIN_BORDER }
const DOTTED_BOTTOM = { top: NO_BORDER, left: NO_BORDER, right: NO_BORDER, bottom: { style: BorderStyle.DOTTED, size: 6, color: '64748B' } }

const run = (text, opts = {}) => new TextRun({ text: String(text ?? ''), font: FONT, size: opts.size || 26, bold: opts.bold, italics: opts.italic, color: opts.color || '111827' })
const p = (children, opts = {}) => new Paragraph({
  children: Array.isArray(children) ? children : [run(children, opts)],
  alignment: opts.align || AlignmentType.LEFT,
  spacing: { before: opts.before ?? 60, after: opts.after ?? 80, line: opts.line ?? 300 },
  indent: opts.indent ? { left: opts.indent } : undefined,
})

function buildHeaderDocx(meta, hiddenParts = {}) {
  const lesson = lessonByNo(meta.lessonNo)
  const goal = GOALS.find((g) => g.id === meta.goal)?.label || ''
  const subtitle = meta.subtitle ?? `Bài ${lesson.no}: ${lesson.title} · ${goal}`
  const out = []
  const rows = []
  if (!hiddenParts.header_school || !hiddenParts.header_date) {
    rows.push(new TableRow({
      children: [
        new TableCell({ borders: NO_BORDERS, width: { size: 55, type: WidthType.PERCENTAGE }, children: [p(hiddenParts.header_school ? '' : `Trường: ${meta.school || '………………………………'}`, { size: 24, bold: true })] }),
        new TableCell({ borders: NO_BORDERS, width: { size: 45, type: WidthType.PERCENTAGE }, children: [p(hiddenParts.header_date ? '' : (meta.date || 'Thứ ……, ngày ….. tháng ….. năm ………'), { size: 24, align: AlignmentType.RIGHT })] }),
      ],
    }))
  }
  if (!hiddenParts.header_className || !hiddenParts.header_studentName) {
    rows.push(new TableRow({
      children: [
        new TableCell({ borders: NO_BORDERS, children: [p(hiddenParts.header_className ? '' : `Lớp: ${meta.className || '…………'}`, { size: 24, bold: true })] }),
        new TableCell({ borders: NO_BORDERS, children: [p(hiddenParts.header_studentName ? '' : `Họ và tên: ${meta.studentName || '…………………………………………'}`, { size: 24, bold: true })] }),
      ],
    }))
  }
  if (rows.length) {
    out.push(new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, borders: NO_BORDERS, rows }))
  }
  if (!hiddenParts.header_titleBand) {
    if (!hiddenParts.header_title) {
      out.push(p([run(meta.title || 'PHIẾU HỌC TẬP – TOÁN 2', { size: 34, bold: true, color: '1E3A8A' })], { align: AlignmentType.CENTER, before: 140, after: 40 }))
    }
    if (!hiddenParts.header_subtitle) {
      out.push(p([run(subtitle, { size: 26, bold: true, color: '334155' })], { align: AlignmentType.CENTER, before: 0, after: 180 }))
    }
  }
  return out
}

function buildBlockDocx(b, exNo, showAns) {
  const out = []
  const isEval = ['selfeval', 'praise', 'footer'].includes(b.type)
  const hp = b.hiddenParts || {}
  if (b.hidden) return out

  if (!isEval && (!hp.badge || !hp.prompt)) {
    const titleRuns = []
    if (!hp.badge) titleRuns.push(run(`Bài ${exNo}. `, { bold: true, size: 26, color: '0F766E' }))
    if (!hp.prompt) titleRuns.push(run(b.prompt || '', { bold: true, size: 26 }))
    if (titleRuns.length) out.push(p(titleRuns, { before: 160, after: 80 }))
  }

  if (b.type === 'fill') {
    const rows = []
    const items = b.items || []
    for (let i = 0; i < items.length; i += 3) {
      const slice = items.slice(i, i + 3)
      rows.push(new TableRow({
        children: slice.map((it) => {
          let txt = ''
          if (it.k === 'eq') {
            const v = evalExpr(it.left)
            txt = `${it.left} = ${showAns ? (v ?? it.ans) : '[     ]'} ${it.unit || ''}`.trim()
          } else if (it.k === 'eq2') {
            txt = `${it.pre} ${showAns ? it.ans : '[     ]'} ${it.post}`
          } else if (it.k === 'cells') {
            txt = (it.cells || []).map((c) => (c.a !== undefined ? (showAns ? `[${c.a}]` : '[   ]') : c.t)).join('   →   ')
          } else if (it.k === 'split') {
            const c = it.cells || []
            const fmt = (x) => (x?.a !== undefined ? (showAns ? x.a : '?') : x?.t || '')
            txt = `Tách/Gộp: ${fmt(c[0])} = ${fmt(c[1])} + ${fmt(c[2])}`
          } else if (it.k === 'count') {
            txt = `Có ${showAns ? it.n : '[   ]'} ${it.label || 'hình'}`
          } else if (it.k === 'groups') {
            txt = `${it.per} × ${it.groups} = ${showAns ? it.per * it.groups : '[   ]'}`
          }
          return new TableCell({ borders: NO_BORDERS, children: [p(txt, { size: 26 })] })
        }),
      }))
    }
    if (rows.length) out.push(new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, borders: NO_BORDERS, rows }))
  } else if (b.type === 'vertical') {
    const items = b.items || []
    const cells = items.map((it) => {
      const res = calcVertical(it.a, it.b, it.op)
      return new TableCell({
        borders: BOX_BORDERS,
        children: [
          p(String(it.a), { align: AlignmentType.RIGHT, size: 28, bold: true, before: 40, after: 0 }),
          p(`${it.op}  ${it.b}`, { align: AlignmentType.RIGHT, size: 28, bold: true, before: 0, after: 40 }),
          p('————', { align: AlignmentType.RIGHT, size: 24, before: 0, after: 40 }),
          p(showAns && res != null ? String(res) : ' ', { align: AlignmentType.RIGHT, size: 28, bold: true, color: 'E11D48', before: 40, after: 120 }),
        ],
      })
    })
    if (cells.length) out.push(new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, rows: [new TableRow({ children: cells })] }))
  } else if (b.type === 'compare') {
    const items = b.items || []
    const rows = []
    for (let i = 0; i < items.length; i += 2) {
      rows.push(new TableRow({
        children: items.slice(i, i + 2).map((it) => {
          const l = evalExpr(it.l), r = evalExpr(it.r)
          const sym = l != null && r != null ? (l > r ? '>' : l < r ? '<' : '=') : '…'
          return new TableCell({ borders: NO_BORDERS, children: [p(`${it.l}   ( ${showAns ? sym : '   '} )   ${it.r}`, { size: 26 })] })
        }),
      }))
    }
    if (rows.length) out.push(new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, borders: NO_BORDERS, rows }))
  } else if (b.type === 'truefalse') {
    (b.items || []).forEach((it) => {
      const [lhs, rhs] = String(it.text).split('=')
      const l = rhs !== undefined ? evalExpr(lhs) : null, r = rhs !== undefined ? evalExpr(rhs) : null
      const val = l != null && r != null ? l === r : it.v
      out.push(p(`[ ${showAns && val != null ? (val ? 'Đ' : 'S') : '   '} ]   ${it.text}`, { size: 26 }))
    })
  } else if (b.type === 'match') {
    const n = Math.max((b.left || []).length, (b.right || []).length)
    const rows = Array.from({ length: n }, (_, i) => new TableRow({
      children: [
        new TableCell({ borders: BOX_BORDERS, width: { size: 42, type: WidthType.PERCENTAGE }, children: [p(b.left?.[i]?.label || '', { align: AlignmentType.CENTER, bold: true })] }),
        new TableCell({ borders: NO_BORDERS, width: { size: 16, type: WidthType.PERCENTAGE }, children: [p('•       •', { align: AlignmentType.CENTER })] }),
        new TableCell({ borders: BOX_BORDERS, width: { size: 42, type: WidthType.PERCENTAGE }, children: [p(b.right?.[i]?.label || '', { align: AlignmentType.CENTER, bold: true })] }),
      ],
    }))
    if (rows.length) out.push(new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, rows }))
  } else if (b.type === 'word') {
    if (!hp.wordText) out.push(p(b.text || '', { size: 26, after: 100 }))
    const legacy = Array.isArray(b.sol) ? b.sol : []
    const stmt = b.solutionStatement ?? (legacy.length >= 3 ? legacy[0] : 'Số lượng cần tìm là:')
    const calc = b.calculation ?? (legacy.length >= 3 ? legacy[1] : legacy[0] || '')
    const ans = b.finalAnswer ?? (legacy.length >= 3 ? legacy[2] : legacy[1] || '')
    const mode = showAns ? 'answer' : (b.displayMode || 'blank')
    const sumLines = Math.max(3, b.sumLines || 3)
    const solLines = Math.max(3, b.lines || 4)

    const sumChildren = [p([run('Tóm tắt', { bold: true, size: 26 })], { align: AlignmentType.CENTER })]
    for (let i = 0; i < sumLines; i++) {
      const txt = showAns && b.sum?.[i] ? b.sum[i] : '……………………………………'
      sumChildren.push(p(txt, { size: 24, color: showAns && b.sum?.[i] ? 'E11D48' : '64748B' }))
    }

    const solChildren = [p([run('Bài giải', { bold: true, size: 26 })], { align: AlignmentType.CENTER })]
    for (let i = 0; i < solLines; i++) {
      if (mode === 'answer' && i === 0) solChildren.push(p(stmt, { indent: 360, size: 26, color: 'E11D48' }))
      else if (mode === 'answer' && i === 1) solChildren.push(p(calc, { align: AlignmentType.CENTER, size: 26, bold: true, color: 'E11D48' }))
      else if (mode === 'answer' && i === 2) solChildren.push(p(ans, { align: AlignmentType.CENTER, size: 26, bold: true, color: 'E11D48' }))
      else if (mode === 'hint' && i === 0) solChildren.push(p('Số ……………………………… là:', { indent: 360, size: 24, color: '64748B' }))
      else if (mode === 'hint' && i === 1) solChildren.push(p('……… … ……… = ……… (………)', { align: AlignmentType.CENTER, size: 24, color: '64748B' }))
      else if (mode === 'hint' && i === 2) solChildren.push(p('Đáp số: ……… ………… .', { align: AlignmentType.CENTER, size: 24, color: '64748B' }))
      else solChildren.push(p('…………………………………………………………………………', { align: AlignmentType.CENTER, size: 24, color: '94A3B8' }))
    }

    const wordCells = []
    if (!hp.wordSummary) wordCells.push(new TableCell({ borders: BOX_BORDERS, width: { size: hp.wordSolution ? 100 : 38, type: WidthType.PERCENTAGE }, children: sumChildren }))
    if (!hp.wordSolution) wordCells.push(new TableCell({ borders: BOX_BORDERS, width: { size: hp.wordSummary ? 100 : 62, type: WidthType.PERCENTAGE }, children: solChildren }))
    if (wordCells.length) {
      out.push(new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        rows: [new TableRow({ children: wordCells })],
      }))
    }
  } else if (b.type === 'chain') {
    const vals = [evalExpr(b.start)]
    const parts = [`[ ${b.start} ]`]
    for (const st of b.steps || []) {
      const prev = vals[vals.length - 1]
      const nxt = prev != null ? evalExpr(`${prev} ${st.op}`) : null
      vals.push(nxt)
      parts.push(` —(${st.op})→  [ ${showAns && nxt != null ? nxt : ' ? '} ]`)
    }
    out.push(p(parts.join(' '), { size: 26, bold: true, align: AlignmentType.CENTER }))
  } else if (b.type === 'maze') {
    const sz = b.size === 4 ? 4 : 3
    const rows = Array.from({ length: sz }, (_, r) => new TableRow({
      children: Array.from({ length: sz }, (__, c) => {
        const idx = r * sz + c
        const onP = showAns && (b.path || []).includes(idx)
        return new TableCell({
          borders: BOX_BORDERS,
          children: [p(b.cells?.[idx] || '', { align: AlignmentType.CENTER, bold: true, color: onP ? 'E11D48' : '111827' })],
        })
      }),
    }))
    out.push(new Table({ width: { size: 70, type: WidthType.PERCENTAGE }, rows }))
  } else if (b.type === 'colorby') {
    out.push(p(`Tô màu ${b.hiColor || 'đỏ'} nếu kết quả > ${b.threshold ?? 15}, màu ${b.loColor || 'xanh'} nếu kết quả < ${b.threshold ?? 15}.`, { size: 24, italic: true }))
    out.push(p((b.items || []).map((it) => {
      const v = evalExpr(it.expr)
      return `( ${it.expr}${showAns && v != null ? ` = ${v}` : ''} )`
    }).join('     '), { size: 26, bold: true }))
  } else if (b.type === 'spotfix') {
    (b.items || []).forEach((it) => {
      const real = calcVertical(it.a, it.b, it.op)
      const ok = !it.misaligned && real != null && String(real) === String(it.shown).trim()
      out.push(p(`Rô-bốt làm: ${it.a} ${it.op} ${it.b} = ${it.shown}   →   [ ${showAns ? (ok ? 'Đ' : 'S') : 'Đ/S'} ]   Đặt tính lại: ${showAns && !ok ? `${it.a} ${it.op} ${it.b} = ${real}` : '………………'}`, { size: 25 }))
    })
  } else if (b.type === 'measure') {
    (b.items || []).forEach((it) => {
      if (it.kind === 'scale') {
        const tot = (it.weights || []).reduce((s, w) => s + Number(w || 0), 0)
        out.push(p(`${it.itemLabel || 'Túi táo'} cân bằng các quả cân (${(it.weights || []).map((w) => `${w}kg`).join(' + ')}) → Nặng: ${showAns ? tot : '[   ]'} ${it.unit || 'kg'}`, { size: 25 }))
      } else if (it.kind === 'jug') {
        out.push(p(`${it.label || 'Bình nước đựng'} (${it.count} ca 1 lít) → ${showAns ? it.count : '[   ]'} ${it.unit || 'l'}`, { size: 25 }))
      } else {
        out.push(p(`${it.label || 'Bút chì dài'}: ${showAns ? it.length : '[   ]'} ${it.unit || 'cm'}`, { size: 25 }))
      }
    })
  } else if (b.type === 'mcq') {
    if (!hp.mcqQuestion) out.push(p(b.question || '', { size: 26 }))
    out.push(p((b.options || []).map((o, i) => `${o.key}. ${o.text}${showAns && b.correct === i ? ' (✓)' : ''}`).join('       '), { size: 26, bold: true }))
  } else if (b.type === 'mathHouse') {
    (b.houses || []).forEach((h, hi) => {
      const tot = Number(h.total)
      const pairs = (h.rows || []).map((r) => {
        const l = r.blank === 'left' ? (showAns ? String(tot - Number(r.right)) : '?') : r.left
        const ri = r.blank === 'right' ? (showAns ? String(tot - Number(r.left)) : '?') : r.right
        return `[${l} | ${ri}]`
      }).join('   ')
      out.push(p(`Ngôi nhà ${hi + 1} (Tổng ${h.total}): ${pairs}`, { size: 25 }))
    })
  } else if (b.type === 'mathFlower') {
    const core = b.coreOp || '× 2'
    out.push(p(`Bông hoa phép tính (${core}): ${(b.petals || []).map((n) => `${n} ${core} = ${showAns ? (evalExpr(`${n} ${core}`) ?? '?') : '[  ]'}`).join('   |   ')}`, { size: 25 }))
  } else if (b.type === 'addPyramid') {
    (b.pyramids || []).forEach((py, pi) => {
      const [b0, b1, b2] = (py.base || [6, 8, 5]).map(Number)
      const m0 = b0 + b1, m1 = b1 + b2, top = m0 + m1
      out.push(p(`Tháp cộng ${pi + 1}: Đáy [${b0}, ${b1}, ${b2}] → Tầng 2 [${showAns ? m0 : '?'}, ${showAns ? m1 : '?'}] → Đỉnh [${showAns ? top : '?'}]`, { size: 25 }))
    })
  } else if (b.type === 'balanceCompare') {
    (b.items || []).forEach((it) => {
      const l = evalExpr(it.left), r = evalExpr(it.right)
      const sym = l != null && r != null ? (l > r ? '>' : l < r ? '<' : '=') : '…'
      out.push(p(`${it.left}${it.unit ? ` ${it.unit}` : ''}   ( ${showAns ? sym : '   '} )   ${it.right}${it.unit ? ` ${it.unit}` : ''}`, { size: 26 }))
    })
  } else if (b.type === 'pictoChart') {
    const cols = b.cols || []
    out.push(p(cols.map((c) => `${c.label}: ${showAns ? c.count : '[  ]'}`).join('   |   '), { size: 25 }))
  } else if (b.type === 'probabilityBox') {
    const opts = ['Chắc chắn', 'Có thể', 'Không thể']
    ;(b.statements || []).forEach((st) => {
      out.push(p(`• ${st.text} → ${showAns ? opts[st.ans] || '' : '[Chắc chắn / Có thể / Không thể]'}`, { size: 25 }))
    })
  } else if (b.type === 'geoClockCard') {
    if ((b.cardMode || 'polyline') === 'polyline') {
      const segs = b.segs || [4, 5, 3]
      const tot = segs.reduce((s, v) => s + Number(v || 0), 0)
      out.push(p(`Đường gấp khúc ABCD (${segs.join(' + ')} ${b.unit || 'cm'}) = ${showAns ? tot : '[   ]'} ${b.unit || 'cm'}`, { size: 25 }))
    } else {
      out.push(p((b.clocks || []).map((cl, i) => `Đồng hồ ${i + 1}: ${showAns ? `${cl.hour} giờ ${String(cl.minute).padStart(2, '0')} phút` : '[  ] giờ [  ] phút'}`).join('     '), { size: 25 }))
    }
  } else if (isEval) {
    const faces = [['Rất thích', 0], ['Bình thường', 1], ['Cần cố gắng', 2]]
      .filter(([, fi]) => !hp[`evalFace_${fi}`])
      .map(([lb]) => `○ ${lb}`)
      .join('     ')
    const evalCell = new TableCell({
      borders: BOX_BORDERS,
      width: { size: 45, type: WidthType.PERCENTAGE },
      children: [
        p(b.evalTitle || b.prompt || 'Em tự đánh giá', { bold: true, align: AlignmentType.CENTER, size: 24 }),
        ...(faces ? [p(faces, { align: AlignmentType.CENTER, size: 22 })] : []),
      ],
    })
    const praiseCell = new TableCell({
      borders: BOX_BORDERS,
      width: { size: 55, type: WidthType.PERCENTAGE },
      children: [
        p(`${b.praiseTitle || b.prompt || 'Lời khen của thầy/cô'}${hp.praiseStars ? '' : '   ★★★★★'}`, { bold: true, size: 24 }),
        p(b.praise || '……………………………………………………………………', { size: 24 }),
        p('……………………………………………………………………', { size: 24 }),
      ],
    })
    const cols = b.type === 'selfeval' ? [evalCell] : b.type === 'praise' ? [praiseCell] : [
      ...(b.showEval !== false ? [evalCell] : []),
      ...(b.showPraise !== false ? [praiseCell] : []),
    ]
    if (cols.length) out.push(new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, rows: [new TableRow({ children: cols })] }))
  }
  return out
}

// 1. Xuất file Word chỉnh sửa được (.docx) thật sự (hỗ trợ lọc theo các trang đã chọn)
export async function exportToDocx(sheet, showAnsGlobal, pageNumbers = null) {
  const { meta, pages = [] } = sheet
  const land = meta.orientation === 'landscape'
  const children = []

  pages.forEach((pg, pIdx) => {
    if (pIdx > 0) children.push(new Paragraph({ children: [new PageBreak()] }))
    if (pg.showHeader) children.push(...buildHeaderDocx(meta, pg.hiddenParts))
    const showAns = !!showAnsGlobal
    let exNo = 0
    ;(pg.blocks || []).forEach((b) => {
      const isEval = ['selfeval', 'praise', 'footer'].includes(b.type)
      if (!isEval) exNo++
      children.push(...buildBlockDocx(b, exNo, showAns))
    })
  })

  const doc = new Document({
    sections: [{
      properties: {
        page: {
          size: {
            width: land ? 16838 : 11906,
            height: land ? 11906 : 16838,
            orientation: land ? PageOrientation.LANDSCAPE : PageOrientation.PORTRAIT,
          },
          margin: { top: 640, right: land ? 840 : 720, bottom: 640, left: land ? 840 : 720 },
        },
      },
      children,
    }],
  })

  const blob = await Packer.toBlob(doc)
  const suffix = Array.isArray(pageNumbers) && pageNumbers.length > 0 ? `_Trang${pageNumbers.join('-')}` : ''
  saveAs(blob, `Phieu_Toan2_Bai${meta.lessonNo}${suffix}.docx`)
}

// 2. Xuất ảnh PNG siêu nét (3x pixelRatio) theo đúng danh sách trang đã chọn để gửi Zalo phụ huynh
export async function exportPagesToPng(pageItems, lessonNo) {
  const normalized = (pageItems || [])
    .map((item, idx) => (item && item.el ? { el: item.el, pageNo: item.pageNo ?? idx + 1 } : { el: item, pageNo: idx + 1 }))
    .filter((item) => Boolean(item.el))
  if (!normalized.length) throw new Error('Không tìm thấy trang phiếu để xuất ảnh.')
  const filter = (node) => !(node?.classList && node.classList.contains('no-print'))

  for (let i = 0; i < normalized.length; i++) {
    const { el, pageNo } = normalized[i]
    const dataUrl = await toPng(el, {
      pixelRatio: 3,
      backgroundColor: '#ffffff',
      filter,
      cacheBust: true,
    })
    const a = document.createElement('a')
    a.download = `phieu-toan-2-bai-${lessonNo}-trang-${pageNo}.png`
    a.href = dataUrl
    a.click()
    if (normalized.length > 1) await new Promise((r) => setTimeout(r, 250))
  }
}
