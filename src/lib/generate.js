import { makeRng } from './rng'
import { evalExpr, hasBorrow, hasCarryAdd, shiftNumbers, minNumber } from './math'
import { THEMES } from './themes'
import { uid } from './id'
import { lessonByNo } from '../data/curriculum'
import { CURATED } from '../data/curated'

export { uid }

const NAMES = ['An', 'Bình', 'Lan', 'Hà', 'Nam', 'Mai', 'Minh', 'Hoa']
const THINGS = ['quả cam', 'bông hoa', 'con ong', 'quả táo', 'cái kẹo', 'viên bi', 'quyển vở', 'cây bút chì']
const PAIRS = [['cat', 'fish'], ['bee', 'flower'], ['rabbit', 'carrot']]

/* ---------- Hồ sơ dạng bài theo `kind` ---------- */
const P = {
  num100: { op: ['+', '-'], max: 100, mode: 'nocarry', visual: 'seq', word: 'add' },
  numline: { op: ['+', '-'], max: 100, mode: 'nocarry', visual: 'numline', word: 'sub' },
  addsub100: { op: ['+', '-'], max: 100, mode: 'nocarry', visual: 'split', word: 'add', vertical: true },
  diff: { op: ['-'], max: 100, mode: 'nocarry', visual: 'split', word: 'diff', vertical: true },
  add20: { op: ['+'], max: 20, mode: 'cross10', visual: 'split', word: 'add' },
  sub20: { op: ['-'], max: 18, mode: 'cross10', visual: 'split', word: 'sub' },
  addsub20: { op: ['+', '-'], max: 18, mode: 'cross10', visual: 'split', word: 'add' },
  moreless: { op: ['+', '-'], max: 20, mode: 'any', visual: 'count', word: 'more' },
  kg: { op: ['+', '-'], max: 50, mode: 'any', unit: 'kg', visual: 'numline', word: 'unit' },
  lit: { op: ['+', '-'], max: 50, mode: 'any', unit: 'l', visual: 'numline', word: 'unit' },
  add100c: { op: ['+'], max: 100, mode: 'carry', visual: 'split', word: 'add', vertical: true },
  sub100c: { op: ['-'], max: 100, mode: 'carry', visual: 'split', word: 'sub', vertical: true },
  addsub100c: { op: ['+', '-'], max: 100, mode: 'carry', visual: 'split', word: 'add', vertical: true },
  shape2d: { special: 'shape2d', op: ['+'], max: 30, mode: 'any', word: 'unit', unit: 'cm' },
  time: { special: 'time', op: ['+'], max: 30, mode: 'any', word: 'add' },
  mul2: { op: ['×'], table: [2], visual: 'groups', word: 'mul' },
  mul3: { op: ['×'], table: [3], visual: 'groups', word: 'mul' },
  mul4: { op: ['×'], table: [4], visual: 'groups', word: 'mul' },
  mul5: { op: ['×'], table: [5], visual: 'groups', word: 'mul' },
  div2: { op: ['÷'], table: [2], visual: 'groups', word: 'div' },
  div3: { op: ['÷'], table: [3], visual: 'groups', word: 'div' },
  div4: { op: ['÷'], table: [4], visual: 'groups', word: 'div' },
  div5: { op: ['÷'], table: [5], visual: 'groups', word: 'div' },
  solid: { special: 'solid', op: ['+'], max: 10, mode: 'any', word: 'add' },
  dm: { op: ['+', '-'], max: 50, mode: 'any', unit: 'dm', visual: 'numline', word: 'unit' },
  m: { op: ['+', '-'], max: 50, mode: 'any', unit: 'm', visual: 'numline', word: 'unit' },
  km: { op: ['+', '-'], max: 50, mode: 'any', unit: 'km', visual: 'numline', word: 'unit' },
  num1000: { op: ['+', '-'], max: 1000, mode: 'hundreds', visual: 'seq1000', word: 'add' },
  add1000: { op: ['+'], max: 1000, mode: 'nocarry', visual: 'seq1000', word: 'add', vertical: true },
  add1000c: { op: ['+'], max: 1000, mode: 'carry', visual: 'seq1000', word: 'add', vertical: true },
  sub1000: { op: ['-'], max: 1000, mode: 'nocarry', visual: 'seq1000', word: 'sub', vertical: true },
  sub1000c: { op: ['-'], max: 1000, mode: 'carry', visual: 'seq1000', word: 'sub', vertical: true },
  stats: { special: 'stats', op: ['+'], max: 10, mode: 'any', word: 'add' },
}

const unitVn = { kg: 'ki-lô-gam', l: 'lít', cm: 'xăng-ti-mét', dm: 'đề-xi-mét', m: 'mét', km: 'ki-lô-mét' }

function gen(rng, p, forceOp) {
  const op = forceOp || rng.pick(p.op)
  let a = 0, b = 0, r = 0
  const lo = p.max > 100 ? 100 : 1
  if (op === '+') {
    for (let i = 0; i < 300; i++) {
      if (p.mode === 'hundreds') { a = rng.int(1, 9) * 100; b = rng.int(1, 9) * 100 }
      else if (p.mode === 'cross10') { a = rng.int(2, 9); b = rng.int(2, 9); if (a + b <= 10) continue }
      else { a = rng.int(lo, p.max - 1); b = rng.int(lo, p.max - 1) }
      if (p.max > 100 && p.mode !== 'hundreds') { a = rng.int(1, 8) * 100 + rng.int(0, 99); b = rng.int(1, 8) * 100 + rng.int(0, 99) }
      if (a + b > p.max - (p.max > 100 ? 1 : 0)) continue
      if (p.mode === 'carry' && !hasCarryAdd(a, b)) continue
      if (p.mode === 'nocarry' && hasCarryAdd(a, b)) continue
      if (p.mode === 'carry' && p.max <= 100 && a < 10 && b < 10) continue
      break
    }
    r = a + b
  } else if (op === '-') {
    for (let i = 0; i < 300; i++) {
      if (p.mode === 'hundreds') { a = rng.int(2, 9) * 100; b = rng.int(1, a / 100 - 1) * 100 }
      else if (p.mode === 'cross10') { a = rng.int(11, p.max); b = rng.int((a % 10) + 1, 9); if (b > 9 || a - b >= 10) continue }
      else if (p.max > 100) { a = rng.int(2, 9) * 100 + rng.int(0, 99); b = rng.int(1, a - 1 > 899 ? 899 : a - 1) }
      else { a = rng.int(lo + 4, p.max - 1); b = rng.int(1, a - 1) }
      if (b >= a) continue
      if (p.mode === 'carry' && !hasBorrow(a, b)) continue
      if (p.mode === 'nocarry' && hasBorrow(a, b)) continue
      break
    }
    r = a - b
  } else if (op === '×') {
    a = rng.pick(p.table); b = rng.int(1, 10); r = a * b
  } else {
    const t = rng.pick(p.table); const q = rng.int(1, 10)
    a = t * q; b = t; r = q
  }
  return { a, b, op: op === '-' ? '−' : op, r }
}

/* ---------- Hàm dựng mục (item) ---------- */
export const eqItem = (e, unit) => ({ k: 'eq', left: unit ? `${e.a} ${unit} ${e.op} ${e.b}${['×', '÷'].includes(e.op) ? '' : ' ' + unit}` : `${e.a} ${e.op} ${e.b}`, unit: unit || '', ans: String(e.r) })
export const eq2Item = (pre, post, ans) => ({ k: 'eq2', pre, post, ans: String(ans) })
export const cellsItem = (vals, blanks, line) => ({ k: 'cells', line: !!line, cells: vals.map((v, i) => (blanks.includes(i) ? { a: String(v) } : { t: String(v) })) })
export const splitItem = (total, a, b, hide) => ({
  k: 'split',
  cells: [hide === 't' ? { a: String(total) } : { t: String(total) }, hide === 'a' ? { a: String(a) } : { t: String(a) }, hide === 'b' ? { a: String(b) } : { t: String(b) }],
})
export const countItem = (icon, n, label = '') => ({ k: 'count', icon, n, label })
export const groupsItem = (icon, per, groups) => ({ k: 'groups', icon, per, groups })

const block = (type, prompt, extra, goals = ['kp', 'hd', 'lt']) => ({ id: uid(), type, prompt, icon: null, goals, style: {}, ...extra })
export const fill = (prompt, items, icon) => ({ ...block('fill', prompt, { items }), icon: icon || null })
export const vertical = (prompt, items) => block('vertical', prompt, { items })
export const compare = (prompt, items) => block('compare', prompt, { items })
export const truefalse = (prompt, items) => block('truefalse', prompt, { items })
export const match = (prompt, left, right, map) => block('match', prompt, { left, right, map })
export const wordBlock = (w) => block('word', 'Giải bài toán', { sumLines: 3, lines: 4, ...w })

/* ---------- 6 DẠNG BÀI TẬP SINH ĐỘNG MỚI ---------- */
export const chainBlock = (style = 'train', start = '18', steps = [{ op: '+ 7' }, { op: '− 9' }, { op: '+ 14' }], prompt) =>
  block('chain', prompt || 'Tính nhẩm rồi điền số thích hợp vào dấu ?', { style, start: String(start), steps })

export const mazeBlock = (opts = {}) => block('maze', opts.prompt || 'Mê cung toán học: Tô màu đường đi theo các ô có số tròn chục', {
  mazeTheme: opts.mazeTheme || 'mouse',
  size: opts.size || 3,
  cells: opts.cells || ['10', '15', '23', '20', '30', '47', '12', '40', '50'],
  path: opts.path || [0, 3, 4, 7, 8],
})

export const colorByBlock = (opts = {}) => block('colorby', opts.prompt || 'Tô màu theo kết quả phép tính', {
  shape: opts.shape || 'apple',
  threshold: opts.threshold ?? 15,
  hiColor: opts.hiColor || 'đỏ',
  loColor: opts.loColor || 'xanh',
  items: opts.items || [
    { expr: '9 + 8' }, { expr: '7 + 5' }, { expr: '8 + 9' },
    { expr: '6 + 7' }, { expr: '9 + 7' }, { expr: '8 + 4' },
  ],
})

export const spotFixBlock = (opts = {}) => block('spotfix', opts.prompt || 'Giúp Rô-bốt kiểm tra phép tính: Khoanh Đ/S rồi đặt tính lại cho đúng', {
  icon: 'robot',
  items: opts.items || [
    { a: '36', b: '27', op: '+', shown: '53', misaligned: false },
    { a: '45', b: '8', op: '+', shown: '125', misaligned: true },
    { a: '62', b: '19', op: '−', shown: '43', misaligned: false },
  ],
})

export const measureBlock = (opts = {}) => block('measure', opts.prompt || 'Quan sát hình rồi viết số thích hợp vào ô trống', {
  items: opts.items || [
    { kind: 'scale', itemIcon: 'apple', itemLabel: 'Túi táo', weights: [2, 1], unit: 'kg' },
    { kind: 'jug', count: 3, unit: 'l', label: 'Bình nước đựng' },
    { kind: 'ruler', length: 7, unit: 'cm', objIcon: 'pencil', label: 'Bút chì dài' },
  ],
})

export const mcqBlock = (opts = {}) => block('mcq', opts.prompt || 'Khoanh tròn vào chữ đặt trước đáp án đúng', {
  shape: opts.shape || 'cloud',
  question: opts.question || 'Kết quả của phép tính 28 + 15 là bao nhiêu?',
  options: opts.options || [
    { key: 'A', text: '33' },
    { key: 'B', text: '43' },
    { key: 'C', text: '42' },
    { key: 'D', text: '53' },
  ],
  correct: opts.correct ?? 1,
})

/* ---------- Khối Đánh giá & Khen thưởng (có thể xóa, ẩn/hiện, kéo thả) ---------- */
export const selfEvalBlock = () => block('selfeval', 'Em tự đánh giá', { hidden: false })
export const praiseBlock = (praise = '', stars = 0) => block('praise', 'Lời khen của thầy/cô', { praise, stars, hidden: false })
export const footerBlock = (praise = '', stars = 0) => block('footer', 'Đánh giá & Khen thưởng', {
  evalTitle: 'Em tự đánh giá',
  praiseTitle: 'Lời khen của thầy/cô',
  praise,
  stars,
  showEval: true,
  showPraise: true,
  hidden: false,
})

/* ---------- Bài toán có lời văn (chuẩn 3 dòng Toán Tiểu học VN – KNTT) ---------- */
export function makeWord(type, v) {
  const { a, b, th, nm, unit } = v
  switch (type) {
    case 'add':
      return {
        text: `${nm} có ${a} ${th}. ${nm} được cho thêm ${b} ${th}. Hỏi ${nm} có tất cả bao nhiêu ${th}?`,
        sum: [`Có: ${a} ${th}`, `Thêm: ${b} ${th}`, `Có tất cả: ? ${th}`],
        solutionStatement: `Số ${th} ${nm} có tất cả là:`,
        calculation: `${a} + ${b} = ${a + b} (${th})`,
        finalAnswer: `Đáp số: ${a + b} ${th}.`,
      }
    case 'sub':
      return {
        text: `${nm} có ${a} ${th}. ${nm} cho bạn ${b} ${th}. Hỏi ${nm} còn lại bao nhiêu ${th}?`,
        sum: [`Có: ${a} ${th}`, `Cho bạn: ${b} ${th}`, `Còn lại: ? ${th}`],
        solutionStatement: `Số ${th} ${nm} còn lại là:`,
        calculation: `${a} − ${b} = ${a - b} (${th})`,
        finalAnswer: `Đáp số: ${a - b} ${th}.`,
      }
    case 'more':
      return {
        text: `Hàng trên có ${a} ${th}. Hàng dưới nhiều hơn hàng trên ${b} ${th}. Hỏi hàng dưới có bao nhiêu ${th}?`,
        sum: [`Hàng trên: ${a} ${th}`, `Hàng dưới nhiều hơn: ${b} ${th}`, `Hàng dưới: ? ${th}`],
        solutionStatement: `Số ${th} hàng dưới có là:`,
        calculation: `${a} + ${b} = ${a + b} (${th})`,
        finalAnswer: `Đáp số: ${a + b} ${th}.`,
      }
    case 'less':
      return {
        text: `Hàng trên có ${a} ${th}. Hàng dưới ít hơn hàng trên ${b} ${th}. Hỏi hàng dưới có bao nhiêu ${th}?`,
        sum: [`Hàng trên: ${a} ${th}`, `Hàng dưới ít hơn: ${b} ${th}`, `Hàng dưới: ? ${th}`],
        solutionStatement: `Số ${th} hàng dưới có là:`,
        calculation: `${a} − ${b} = ${a - b} (${th})`,
        finalAnswer: `Đáp số: ${a - b} ${th}.`,
      }
    case 'diff': {
      const m2 = nm === 'Mai' ? 'Nam' : 'Mai'
      return {
        text: `${nm} có ${a} ${th}, ${m2} có ${b} ${th}. Hỏi ${nm} nhiều hơn ${m2} bao nhiêu ${th}?`,
        sum: [`${nm}: ${a} ${th}`, `${m2}: ${b} ${th}`, `${nm} nhiều hơn: ? ${th}`],
        solutionStatement: `Số ${th} ${nm} nhiều hơn ${m2} là:`,
        calculation: `${a} − ${b} = ${a - b} (${th})`,
        finalAnswer: `Đáp số: ${a - b} ${th}.`,
      }
    }
    case 'mul':
      return {
        text: `Mỗi hộp có ${a} ${th}. Hỏi ${b} hộp như vậy có tất cả bao nhiêu ${th}?`,
        sum: [`1 hộp: ${a} ${th}`, `${b} hộp: ? ${th}`],
        solutionStatement: `Số ${th} có tất cả là:`,
        calculation: `${a} × ${b} = ${a * b} (${th})`,
        finalAnswer: `Đáp số: ${a * b} ${th}.`,
      }
    case 'div':
      return {
        text: `Có ${a} ${th} chia đều vào ${b} hộp. Hỏi mỗi hộp có bao nhiêu ${th}?`,
        sum: [`${b} hộp: ${a} ${th}`, `1 hộp: ? ${th}`],
        solutionStatement: `Số ${th} trong mỗi hộp là:`,
        calculation: `${a} ÷ ${b} = ${a / b} (${th})`,
        finalAnswer: `Đáp số: ${a / b} ${th}.`,
      }
    case 'unit-add': {
      const s = {
        kg: `Bao gạo cân ${a} kg, bao ngô cân ${b} kg. Cả hai bao cân nặng bao nhiêu ki-lô-gam?`,
        l: `Thùng thứ nhất có ${a} l nước, thùng thứ hai có ${b} l nước. Cả hai thùng có bao nhiêu lít nước?`,
        cm: `Sợi dây xanh dài ${a} cm, sợi dây đỏ dài ${b} cm. Cả hai sợi dây dài bao nhiêu xăng-ti-mét?`,
      }[unit] || `Đoạn đường thứ nhất dài ${a} ${unit}, đoạn thứ hai dài ${b} ${unit}. Cả hai đoạn dài bao nhiêu ${unitVn[unit]}?`
      const stmt = {
        kg: 'Cả hai bao cân nặng số ki-lô-gam là:',
        l: 'Cả hai thùng có số lít nước là:',
        cm: 'Cả hai sợi dây dài số xăng-ti-mét là:',
      }[unit] || `Cả hai đoạn dài số ${unitVn[unit]} là:`
      return {
        text: s,
        sum: [`Thứ nhất: ${a} ${unit}`, `Thứ hai: ${b} ${unit}`, `Cả hai: ? ${unit}`],
        solutionStatement: stmt,
        calculation: `${a} + ${b} = ${a + b} (${unit})`,
        finalAnswer: `Đáp số: ${a + b} ${unit}.`,
      }
    }
    default: {
      const s = {
        kg: `Có ${a} kg gạo, đã dùng ${b} kg. Hỏi còn lại bao nhiêu ki-lô-gam gạo?`,
        l: `Can có ${a} l dầu, đã rót ra ${b} l. Hỏi trong can còn lại bao nhiêu lít dầu?`,
      }[unit] || `Đoạn dây dài ${a} ${unit}, cắt đi ${b} ${unit}. Hỏi đoạn dây còn lại dài bao nhiêu ${unitVn[unit]}?`
      const stmt = {
        kg: 'Số ki-lô-gam gạo còn lại là:',
        l: 'Số lít dầu trong can còn lại là:',
      }[unit] || `Đoạn dây còn lại dài số ${unitVn[unit]} là:`
      return {
        text: s,
        sum: [`Có: ${a} ${unit}`, `Bớt: ${b} ${unit}`, `Còn lại: ? ${unit}`],
        solutionStatement: stmt,
        calculation: `${a} − ${b} = ${a - b} (${unit})`,
        finalAnswer: `Đáp số: ${a - b} ${unit}.`,
      }
    }
  }
}

function autoWord(rng, p, easy) {
  const kind = p.word
  const nm = rng.pick(NAMES), th = rng.pick(THINGS)
  if (kind === 'unit') {
    const e = gen(rng, p, rng.pick(['+', '-']))
    return wordBlock(makeWord(e.op === '+' ? 'unit-add' : 'unit-sub', { a: e.a, b: e.b, nm, th, unit: p.unit }))
  }
  if (kind === 'mul' || kind === 'div') {
    const e = gen(rng, p, kind === 'mul' ? '×' : '÷')
    return wordBlock(makeWord(kind, { a: e.a, b: e.b, nm, th }))
  }
  if (kind === 'more') {
    const e = gen(rng, { ...p, op: ['+'], max: 20, mode: 'any' }, '+')
    const less = rng.next() > 0.5
    return wordBlock(makeWord(less ? 'less' : 'more', { a: Math.max(e.a, e.b), b: Math.min(e.a, e.b), nm, th: rng.pick(['cây', 'bông hoa', 'con gà']) }))
  }
  if (kind === 'diff') {
    const e = gen(rng, p, '-')
    return wordBlock(makeWord('diff', { a: e.a, b: e.b, nm, th }))
  }
  const op = easy ? '+' : kind === 'sub' ? '-' : rng.pick(p.op)
  const e = gen(rng, p, op)
  return wordBlock(makeWord(op === '+' ? 'add' : 'sub', { a: e.a, b: e.b, nm, th }))
}

const nOf = (rng, p, n, forceOp) => Array.from({ length: n }, () => gen(rng, p, forceOp))

function coreFill(rng, p, n, prompt) {
  if (p.special === 'time') {
    const pool = [['1 ngày có', 'giờ', 24], ['1 giờ có', 'phút', 60], ['Một tuần lễ có', 'ngày', 7], ['Tháng 4 có', 'ngày', 30], ['Tháng 3 có', 'ngày', 31], ['Một năm có', 'tháng', 12], ['2 giờ chiều còn gọi là', 'giờ', 14]]
    return fill(prompt || 'Số ?', rng.shuffle(pool).slice(0, n).map(([a, b, c]) => eq2Item(a, b, c)))
  }
  if (p.special === 'shape2d') {
    return fill(prompt || 'Tính độ dài đường gấp khúc (Số ?)', Array.from({ length: n }, () => {
      const x = [rng.int(2, 9), rng.int(2, 9), rng.int(2, 9)]
      return { k: 'eq', left: `${x[0]} cm + ${x[1]} cm + ${x[2]} cm`, unit: 'cm', ans: String(x[0] + x[1] + x[2]) }
    }))
  }
  if (p.special === 'solid') {
    const shapes = [['cylinder', 'khối trụ'], ['sphere', 'khối cầu'], ['cube', 'khối lập phương'], ['box', 'khối hộp chữ nhật']]
    return fill(prompt || 'Đếm rồi viết số vào ô trống', rng.shuffle(shapes).slice(0, Math.min(n, 4)).map(([ic, nm]) => countItem(ic, rng.int(2, 7), nm)))
  }
  if (p.special === 'stats') {
    const ic = rng.shuffle(['apple', 'flower', 'star', 'bee', 'fish'])
    return fill(prompt || 'Đếm số lượng rồi viết số vào ô trống', ic.slice(0, Math.min(n, 4)).map((i) => countItem(i, rng.int(2, 9))))
  }
  return fill(prompt || 'Số ?', nOf(rng, p, n).map((e) => eqItem(e, p.unit)))
}

function visualFill(rng, p) {
  const v = p.visual
  if (p.special) return coreFill(rng, p, 4, 'Quan sát rồi viết số vào ô trống')
  if (v === 'groups') {
    const t = p.table[0]
    const ic = rng.pick(['apple', 'carrot', 'bee', 'flower'])
    return fill('Quan sát hình rồi viết số vào ô trống', [groupsItem(ic, t, rng.int(2, 4)), groupsItem(rng.pick(['star', 'fish', 'balloon']), t, rng.int(3, 5))])
  }
  if (v === 'count') {
    const e = gen(rng, { ...p, op: ['+'], max: 12, mode: 'any' }, '+')
    return fill('Đếm rồi viết số vào ô trống', [countItem('flower', Math.min(e.a, e.b) + 2), countItem('bee', Math.max(e.a, e.b) + 1)])
  }
  if (v === 'numline' || v === 'seq') {
    const step = p.unit ? 5 : 1
    const s = rng.int(0, 90)
    return fill('Số ? trên tia số', [cellsItem([s, s + step, s + 2 * step, s + 3 * step, s + 4 * step, s + 5 * step], [1, 4], true), cellsItem([s + 10, s + 11, s + 12, s + 13, s + 14, s + 15], [2, 5], false)])
  }
  if (v === 'seq1000') {
    const s = rng.int(1, 6) * 100
    return fill('Viết số thích hợp vào ô trống', [cellsItem([s, s + 100, s + 200, s + 300, s + 400], [1, 3], true), cellsItem([s + 10, s + 20, s + 30, s + 40, s + 50], [2, 4], false)])
  }
  const items = []
  const hides = ['t', 'b', 'a']
  for (let i = 0; i < 3; i++) {
    const e = gen(rng, { ...p, op: p.op, max: Math.min(p.max, 20), mode: p.max <= 20 ? p.mode : 'any' })
    if (e.op === '+') items.push(splitItem(e.r, e.a, e.b, hides[i]))
    else items.push(splitItem(e.a, e.b, e.r, hides[i]))
  }
  return fill('Tách – gộp số (Số ?)', items)
}

function compareBlock(rng, p, n = 4) {
  const items = []
  const sp = p.special ? { op: ['+', '-'], max: 20, mode: 'any' } : p
  for (let i = 0; i < n; i++) {
    const e = gen(rng, sp)
    const e2 = gen(rng, sp)
    const roll = rng.int(0, 2)
    const r = roll === 0 ? String(e2.r) : roll === 1 ? String(e.r) : `${e2.a} ${e2.op} ${e2.b}`
    items.push({ l: `${e.a} ${e.op} ${e.b}`, r })
  }
  return compare('Điền dấu >, <, = vào chỗ chấm', items)
}

function tfBlock(rng, p, n = 3) {
  const sp = p.special ? { op: ['+', '-'], max: 20, mode: 'any' } : p
  const items = Array.from({ length: n }, () => {
    const e = gen(rng, sp)
    const wrong = rng.next() > 0.5
    const r = wrong ? e.r + rng.pick([-2, -1, 1, 2, 10].filter((d) => e.r + d > 0)) : e.r
    return { text: `${e.a} ${e.op} ${e.b} = ${r}` }
  })
  return truefalse('Đúng ghi Đ, sai ghi S', items)
}

function verticalBlock(rng, p, n = 4) {
  return vertical('Đặt tính rồi tính', Array.from({ length: n }, () => {
    const e = gen(rng, p, rng.pick(p.op.filter((o) => o === '+' || o === '-')))
    return { a: String(e.a), b: String(e.b), op: e.op }
  }))
}

function matchBlock(rng, p) {
  if (p.special === 'solid') return solidMatch()
  const pairs = rng.shuffle(PAIRS)
  const used = new Set()
  const es = []
  let guard = 0
  const sp = p.special ? { op: ['+', '-'], max: 20, mode: 'any' } : p
  while (es.length < 3 && guard++ < 100) {
    const e = gen(rng, sp)
    if (!used.has(e.r)) { used.add(e.r); es.push(e) }
  }
  const order = rng.shuffle([0, 1, 2])
  const left = es.map((e, i) => ({ icon: pairs[i][0], label: `${e.a} ${e.op} ${e.b}` }))
  const right = order.map((i) => ({ icon: pairs[i][1], label: String(es[i].r) }))
  const map = left.map((_, i) => order.indexOf(i))
  return match('Nối phép tính với kết quả đúng (mèo tìm cá, ong tìm hoa, thỏ tìm cà rốt)', left, right, map)
}
export function solidMatch() {
  const l = [{ icon: 'cylinder', label: '' }, { icon: 'sphere', label: '' }, { icon: 'cube', label: '' }]
  const r = [{ icon: null, label: 'khối cầu' }, { icon: null, label: 'khối lập phương' }, { icon: null, label: 'khối trụ' }]
  return match('Nối mỗi hình với tên gọi đúng', l, r, [2, 0, 1])
}

export function generateBlocks(kind, goal, seed) {
  const rng = makeRng(seed)
  const p = P[kind] || P.add20
  const vert = p.vertical && p.max >= 50
  if (goal === 'kp') return [visualFill(rng, p), coreFill(rng, p, 4, 'Tính nhẩm (Số ?)'), autoWord(rng, p, true)]
  if (goal === 'hd') return [coreFill(rng, p, 6, 'Số ?'), matchBlock(rng, p), compareBlock(rng, p, 4), vert ? tfBlock(rng, p, 3) : null].filter(Boolean)
  const out = [coreFill(rng, p, 6, 'Số ?')]
  if (vert) out.push(verticalBlock(rng, p, 4))
  out.push(compareBlock(rng, p, 4))
  if (!vert) out.push(tfBlock(rng, p, 3))
  out.push(autoWord(rng, p))
  return out
}

export const defaultMeta = () => ({
  lessonNo: 7, goal: 'lt', theme: 'forest', orientation: 'portrait', fontPt: 15.5, margin: 10,
  school: '', className: '', studentName: '', date: '', title: 'PHIẾU HỌC TẬP – TOÁN 2', praise: '', stars: 0,
  deco: [...THEMES.forest.deco], showDeco: true, bw: false, photocopy: false, seed: 1,
  layoutMode: 'auto', // 'auto' | 'freeform'
  lineStyle: 'dotted', // 'dotted' | 'oly4'
  bgType: 'solid', // 'solid' | 'gradient'
  paperBg: '',
  bgGrad1: '#fffbeb',
  bgGrad2: '#fce7f3',
  bgGradDir: '180deg',
  bgPattern: 'none',
  bgOpacity: 1,
  patternOpacity: 0.55,
  bgImage: '',
  bgImageMode: 'cover', // 'cover' | 'contain' | 'tile'
  frameBorderStyle: 'auto', // 'auto' | 'solid' | 'dashed' | 'wave' | 'vines' | 'stars' | 'fence' | 'lanterns' | 'none'
  frameBorderWidth: 3,
  frameBorderColor: '',
  printKeepBg: true,
  printEco: false,
  showQr: false,
})

export const createPage = (label = 'Trang 1 – Phiếu bài tập', blocks = [], opts = {}) => ({
  id: uid(),
  label,
  showHeader: opts.showHeader ?? true,
  forceAnswer: opts.forceAnswer ?? false,
  blocks,
  canvasItems: opts.canvasItems || [],
})

export function generateSheet(lessonNo, goal, base = {}, seed = 7) {
  const lesson = lessonByNo(lessonNo)
  const curated = CURATED[lessonNo]
  const rawBlocks = curated ? curated(goal) : generateBlocks(lesson.kind, goal, seed * 977 + lessonNo * 31 + goal.charCodeAt(0))
  const blocks = [...rawBlocks, footerBlock(base.praise || '', base.stars || 0)]
  const meta = { ...defaultMeta(), ...base, lessonNo, goal, seed, kind: lesson.kind }
  return {
    meta,
    pages: [createPage('Trang 1 – Phiếu bài tập', blocks, { showHeader: true, canvasItems: base.canvasItems || [] })],
  }
}

export function newBlockOfType(type, meta) {
  const kind = meta?.kind && P[meta.kind] ? meta.kind : 'add100c'
  const rng = makeRng(Date.now() % 100000)
  const p = P[kind]
  const pp = p.special ? P.add100c : p
  const big = pp.max < 50 ? P.add100c : pp
  switch (type) {
    case 'vertical': return verticalBlock(rng, ['+', '−', '-'].some((o) => big.op.includes(o)) ? big : P.add100c, 4)
    case 'fill': return coreFill(rng, pp, 4, 'Số ?')
    case 'compare': return compareBlock(rng, pp, 4)
    case 'truefalse': return tfBlock(rng, pp, 3)
    case 'match': return matchBlock(rng, pp)
    case 'chain': return chainBlock(rng.pick(['train', 'lotus', 'sprout']), rng.int(12, 35), [{ op: '+ 8' }, { op: '− 6' }, { op: '+ 15' }])
    case 'maze': return mazeBlock({ mazeTheme: rng.pick(['mouse', 'bee', 'seahorse']) })
    case 'colorby': return colorByBlock({ shape: rng.pick(['apple', 'flower', 'kite', 'ball']) })
    case 'spotfix': return spotFixBlock()
    case 'measure': return measureBlock()
    case 'mcq': return mcqBlock({ shape: rng.pick(['cloud', 'star', 'leaf']) })
    case 'selfeval': return selfEvalBlock()
    case 'praise': return praiseBlock()
    case 'footer': return footerBlock()
    default: return autoWord(rng, pp.word === 'unit' || pp.special ? { ...P.add20 } : pp)
  }
}

export function cloneItemBumped(item) {
  if (!item || typeof item !== 'object') return { k: 'eq', left: '5 + 5', unit: '', ans: '10' }
  const it = JSON.parse(JSON.stringify(item))
  const keys = ['left', 'l', 'r', 'text', 'a', 'b', 'pre', 'post', 'expr', 'shown']
  const nums = []
  keys.forEach((k) => { if (typeof it[k] === 'string') nums.push(minNumber(it[k])) })
  if (it.cells) it.cells.forEach((c) => nums.push(minNumber(c.t ?? c.a)))
  const low = Math.min(...nums.filter((x) => Number.isFinite(x)), 99)
  const d = Math.max(Math.floor(Math.random() * 5) - 2 || 1, -low + 1 > 0 ? -low : -99)
  if (it.k === 'split') return it
  keys.forEach((k) => { if (typeof it[k] === 'string' && !['pre', 'post'].includes(k)) it[k] = shiftNumbers(it[k], d) })
  if (it.k === 'eq2') it.ans = shiftNumbers(it.ans, d)
  if (it.cells) it.cells = it.cells.map((c) => (c.t != null ? { t: shiftNumbers(c.t, d) } : { a: shiftNumbers(c.a, d) }))
  if (it.k === 'count') it.n = Math.max(1, it.n + d)
  if (it.k === 'groups') it.groups = Math.max(1, Math.min(6, it.groups + (d > 0 ? 1 : -1)))
  if (it.k === 'eq') { const v = evalExpr(it.left); if (v != null) it.ans = String(v) }
  return it
}
