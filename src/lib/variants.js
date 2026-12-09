import { createPage, generateBlocks, mazeBlock, newBlockOfType, uid, chainBlock } from './generate'
import { calcVertical, evalExpr, hasBorrow, hasCarryAdd } from './math'
import { makeRng } from './rng'
import { lessonByNo } from '../data/curriculum'

// Xáo trộn số liệu cho 1 phép tính trong đúng phạm vi kiến thức (không để trừ ra âm, giữ quy tắc có nhớ/không nhớ)
function perturbPair(a, b, op, rng, maxRange, wantCarry) {
  const isSub = op === '−' || op === '-'
  const isMul = op === '×'
  const isDiv = op === '÷'
  if (isMul) {
    const nb = rng.int(2, 9)
    return [a, nb === b ? ((nb % 9) + 1) : nb]
  }
  if (isDiv) {
    const q = rng.int(2, 9)
    return [b * q, b]
  }
  const hi = maxRange || (Math.max(a, b) > 100 ? 999 : Math.max(a, b) > 20 ? 99 : 20)
  const lo = hi > 100 ? 100 : hi > 20 ? 11 : 2
  for (let tries = 0; tries < 120; tries++) {
    let na, nb
    if (isSub) {
      na = Math.min(hi, Math.max(lo + 3, a + rng.int(-6, 6)))
      nb = Math.min(na - 1, Math.max(1, b + rng.int(-5, 5)))
      if (na === a && nb === b) continue
      if (nb >= na) continue
      if (wantCarry === true && !hasBorrow(na, nb)) continue
      if (wantCarry === false && hasBorrow(na, nb)) continue
    } else {
      na = Math.min(hi - 2, Math.max(lo, a + rng.int(-6, 6)))
      nb = Math.min(hi - na, Math.max(1, b + rng.int(-5, 5)))
      if (na === a && nb === b) continue
      if (na + nb > hi) continue
      if (wantCarry === true && !hasCarryAdd(na, nb)) continue
      if (wantCarry === false && hasCarryAdd(na, nb)) continue
    }
    return [na, nb]
  }
  return [a, b]
}

function perturbExpr(expr, rng, maxRange, wantCarry) {
  const m = String(expr || '').match(/^\s*(\d+)\s*([+−×÷-])\s*(\d+)\s*(.*)$/)
  if (!m) return expr
  const a = Number(m[1]), op = m[2], b = Number(m[3]), tail = m[4] || ''
  const [na, nb] = perturbPair(a, b, op, rng, maxRange, wantCarry)
  return `${na} ${op} ${nb}${tail ? ' ' + tail : ''}`.trim()
}

// Tạo phiên bản đổi số liệu cho 1 khối bài tập (giữ đúng dạng & kiến thức, tự tính lại 100% đáp án)
export function createVariantBlock(block, kind, seed) {
  const rng = makeRng(seed)
  const b = JSON.parse(JSON.stringify(block))
  b.id = uid()
  const wantCarry = /c$/.test(kind || '') ? true : /addsub100$|add1000$|sub1000$/.test(kind || '') ? false : null
  const maxRange = /1000/.test(kind || '') ? 999 : /100/.test(kind || '') ? 99 : /20/.test(kind || '') ? 20 : null

  if (b.type === 'fill') {
    b.items = (b.items || []).map((it) => {
      if (it.k === 'eq') {
        const left = perturbExpr(it.left, rng, maxRange, wantCarry)
        const v = evalExpr(left)
        return { ...it, left, ans: v != null ? String(v) : it.ans }
      }
      return it
    })
  } else if (b.type === 'vertical') {
    b.items = (b.items || []).map((it) => {
      const [na, nb] = perturbPair(Number(it.a), Number(it.b), it.op, rng, maxRange, wantCarry)
      return { ...it, a: String(na), b: String(nb) }
    })
  } else if (b.type === 'compare') {
    b.items = (b.items || []).map((it) => ({
      ...it,
      l: perturbExpr(it.l, rng, maxRange, wantCarry),
      r: /^\d+$/.test(String(it.r).trim()) ? String(Math.max(1, Number(it.r) + rng.int(-3, 3))) : perturbExpr(it.r, rng, maxRange, wantCarry),
    }))
  } else if (b.type === 'truefalse') {
    b.items = (b.items || []).map((it) => {
      const [lhs, rhs] = String(it.text || '').split('=')
      if (rhs === undefined) return it
      const nl = perturbExpr(lhs, rng, maxRange, wantCarry)
      const val = evalExpr(nl)
      if (val == null) return it
      const wrong = rng.next() > 0.5
      return { ...it, text: `${nl} = ${wrong ? val + (rng.next() > 0.5 ? 1 : -1) : val}` }
    })
  } else if (b.type === 'match') {
    const newLeft = (b.left || []).map((o) => ({ ...o, label: perturbExpr(o.label, rng, maxRange, wantCarry) }))
    const vals = newLeft.map((o) => evalExpr(o.label))
    if (vals.every((v) => v != null)) {
      const order = rng.shuffle(vals.map((_, i) => i))
      b.left = newLeft
      b.right = order.map((idx, i) => ({ ...(b.right[i] || { icon: null }), label: String(vals[idx]) }))
      b.map = newLeft.map((_, i) => order.indexOf(i))
    }
  } else if (b.type === 'word') {
    // Đổi 2 số trong đề bài lời văn và tính lại 100% câu lời giải, phép tính & đáp số
    const nums = (b.text || '').match(/\d+/g)
    const calcM = String(b.calculation || '').match(/(\d+)\s*([+−×÷-])\s*(\d+)\s*=\s*(\d+)\s*(\([^)]+\))?/)
    if (nums && nums.length >= 2 && calcM) {
      const a = Number(calcM[1]), op = calcM[2], bNum = Number(calcM[3]), unitPart = calcM[5] || ''
      const [na, nb] = perturbPair(a, bNum, op, rng, maxRange, wantCarry)
      const nr = op === '+' ? na + nb : op === '×' ? na * nb : op === '÷' ? na / nb : na - nb
      let replaced = 0
      b.text = b.text.replace(/\d+/g, (m) => {
        if (replaced === 0 && Number(m) === a) { replaced++; return String(na) }
        if (replaced === 1 && Number(m) === bNum) { replaced++; return String(nb) }
        return m
      })
      b.sum = (b.sum || []).map((line) => line.replace(String(a), String(na)).replace(String(bNum), String(nb)))
      b.calculation = `${na} ${op} ${nb} = ${nr}${unitPart ? ' ' + unitPart : ''}`
      b.finalAnswer = String(b.finalAnswer || '').replace(String(calcM[4]), String(nr))
    }
  } else if (b.type === 'chain') {
    b.start = String(Math.max(5, (Number(b.start) || 15) + rng.int(-4, 6)))
  } else if (b.type === 'colorby') {
    b.items = (b.items || []).map((it) => ({ ...it, expr: perturbExpr(it.expr, rng, maxRange, wantCarry) }))
  } else if (b.type === 'spotfix') {
    b.items = (b.items || []).map((it) => {
      const [na, nb] = perturbPair(Number(it.a), Number(it.b), it.op, rng, maxRange, wantCarry)
      const real = calcVertical(na, nb, it.op)
      const wasRight = !it.misaligned && String(real) === String(it.shown).trim()
      return { ...it, a: String(na), b: String(nb), shown: String(wasRight ? real : Math.max(1, (real || 10) - 10)) }
    })
  }
  return b
}

// 1. Tạo Phiếu Mã đề A & Mã đề B (2 trang liên tiếp chống chép bài)
export function buildABVariants(sheet, activePage) {
  const lesson = lessonByNo(sheet.meta.lessonNo)
  const srcBlocks = activePage?.blocks || sheet.pages[0]?.blocks || []
  const pageA = createPage('Trang 1 – Mã đề A', JSON.parse(JSON.stringify(srcBlocks)).map((b) => ({ ...b, id: uid() })), {
    showHeader: true,
    canvasItems: JSON.parse(JSON.stringify(activePage?.canvasItems || [])).map((c) => ({ ...c, id: uid() })),
  })
  const seed = Date.now() % 9973
  const blocksB = srcBlocks.map((b, i) => createVariantBlock(b, lesson.kind, seed + i * 37))
  const pageB = createPage('Trang 2 – Mã đề B (Trộn số chống chép bài)', blocksB, {
    showHeader: true,
    canvasItems: JSON.parse(JSON.stringify(activePage?.canvasItems || [])).map((c) => ({ ...c, id: uid() })),
  })
  return [pageA, pageB]
}

// 2. Xuất bộ 3 mức độ phân hóa 1-Click (Cơ bản / Chuẩn SGK / Nâng cao)
export function buildThreeLevelDifferentiation(sheet, activePage) {
  const lesson = lessonByNo(sheet.meta.lessonNo)
  const srcBlocks = activePage?.blocks || sheet.pages[0]?.blocks || []
  const evals = srcBlocks.filter((b) => ['selfeval', 'praise', 'footer'].includes(b.type))
  const exercises = srcBlocks.filter((b) => !['selfeval', 'praise', 'footer'].includes(b.type))

  // Mức 1: Hỗ trợ (Cơ bản) — giữ nhẹ nhàng hơn, bật sẵn gợi ý điền khuyết mờ cho bài toán lời văn
  const basicBlocks = [
    ...exercises.slice(0, Math.max(2, exercises.length - 1)).map((b) => {
      const c = JSON.parse(JSON.stringify(b))
      c.id = uid()
      if (c.type === 'word') c.displayMode = 'hint'
      return c
    }),
    ...evals.map((e) => ({ ...JSON.parse(JSON.stringify(e)), id: uid() })),
  ]

  // Mức 2: Chuẩn SGK
  const stdBlocks = srcBlocks.map((b) => ({ ...JSON.parse(JSON.stringify(b)), id: uid() }))

  // Mức 3: Nâng cao — thêm câu tư duy (Mê cung hoặc Chuỗi phép tính mở rộng) trước khung đánh giá
  const challenge = /1000|100/.test(lesson.kind)
    ? chainBlock('train', '38', [{ op: '+ 27' }, { op: '− 19' }, { op: '+ 14' }], 'Thử thách nâng cao: Hoàn thành chuỗi phép tính sau')
    : mazeBlock({ prompt: 'Thử thách tư duy: Tìm đường đi qua các ô có số tròn chục' })

  const advBlocks = [
    ...exercises.map((b, i) => createVariantBlock(b, lesson.kind, 411 + i * 29)),
    challenge,
    ...evals.map((e) => ({ ...JSON.parse(JSON.stringify(e)), id: uid() })),
  ]

  return [
    createPage('Trang 1 – Mức 1: Hỗ trợ (Cơ bản – Có gợi ý)', basicBlocks, { showHeader: true }),
    createPage('Trang 2 – Mức 2: Chuẩn SGK', stdBlocks, { showHeader: true }),
    createPage('Trang 3 – Mức 3: Nâng cao (Phát triển năng lực)', advBlocks, { showHeader: true }),
  ]
}
