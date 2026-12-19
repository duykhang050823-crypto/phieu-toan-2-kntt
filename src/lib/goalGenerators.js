import { makeRng } from './rng'
import { calcVertical, evalExpr, hasBorrow, hasCarryAdd } from './math'
import { uid } from './id'

const NAMES = ['An', 'Bình', 'Lan', 'Hà', 'Nam', 'Mai', 'Minh', 'Hoa', 'Khánh', 'Ngọc']
const THINGS = ['quả cam', 'bông hoa', 'quả táo', 'cái kẹo', 'viên bi', 'quyển vở', 'cây bút chì', 'nhãn vở']
const PAIRS = [['cat', 'fish'], ['bee', 'flower'], ['rabbit', 'carrot']]
const UNIT_VN = { kg: 'ki-lô-gam', l: 'lít', cm: 'xăng-ti-mét', dm: 'đề-xi-mét', m: 'mét', km: 'ki-lô-mét', 'đồng': 'đồng' }

/* ---------- Giải mã hồ sơ sư phạm chi tiết theo từng bài (Bài 1 → Bài 75) ---------- */
export function resolveLessonProfile(lessonNo, kind) {
  const map = {
    1: 'num100',
    2: 'numline',
    3: 'terms_addsub',
    4: 'diff',
    5: 'addsub100',
    6: 'addsub100',
    7: 'add20',
    8: 'add20_table',
    9: 'addsub20',
    10: 'add20',
    11: 'sub20',
    12: 'sub20_table',
    13: 'moreless',
    14: 'addsub20',
    15: 'addsub20',
    16: 'kg',
    17: 'lit',
    18: 'kg',
    19: 'lit',
    20: 'add100c_1d',
    21: 'add100c',
    22: 'add100c',
    23: 'sub100c_1d',
    24: 'sub100c',
    25: 'sub100c',
    26: 'addsub100c',
    27: 'addsub100c',
    28: 'addsub100c',
    29: 'shape_lines',
    30: 'shape_poly',
    31: 'shape_quad',
    32: 'shape2d',
    33: 'time_day',
    34: 'time_min',
    35: 'time_cal',
    36: 'addsub100c',
    37: 'mul_intro',
    38: 'terms_mul',
    39: 'mul2',
    40: 'mul5',
    41: 'div_intro',
    42: 'terms_div',
    43: 'div2',
    44: 'div5',
    45: 'mul5',
    46: 'solid_cs',
    47: 'solid_cb',
    48: 'solid',
    49: 'mul3',
    50: 'mul4',
    51: 'div3',
    52: 'div4',
    53: 'dm',
    54: 'm',
    55: 'km',
    56: 'dm',
    57: 'num1000',
    58: 'num1000',
    59: 'add1000',
    60: 'add1000c',
    61: 'add1000',
    62: 'sub1000',
    63: 'sub1000c',
    64: 'sub1000',
    65: 'money',
    66: 'add1000',
    67: 'stats_tally',
    68: 'stats_picto',
    69: 'stats_prob',
    70: 'stats',
    71: 'num1000',
    72: 'addsub100c',
    73: 'mul5',
    74: 'dm',
    75: 'add1000',
  }
  return map[lessonNo] || kind || 'add20'
}

/* ---------- Sinh số liệu an toàn (trừ không âm, chia luôn hết) ---------- */
function genArith(rng, spec) {
  const { op: ops, max = 100, mode = 'any', table = [2], twoByOne = false } = spec
  const op = rng.pick(ops)
  let a = 0, b = 0, r = 0

  if (op === '+') {
    for (let i = 0; i < 300; i++) {
      if (mode === 'hundreds') {
        a = rng.int(1, 8) * 100
        b = rng.int(1, 9 - a / 100) * 100
      } else if (mode === 'cross10') {
        a = rng.int(2, 9)
        b = rng.int(2, 9)
        if (a + b <= 10 || a + b > 18) continue
      } else if (twoByOne) {
        a = rng.int(12, 89)
        b = rng.int(2, 9)
        if (a + b >= 100) continue
      } else if (max > 100) {
        a = rng.int(1, 7) * 100 + rng.int(10, 89)
        b = rng.int(1, 8 - Math.floor(a / 100)) * 100 + rng.int(10, 89)
        if (a + b >= 1000) continue
      } else {
        a = rng.int(11, Math.min(88, max - 2))
        b = rng.int(11, Math.max(11, max - a - 1))
        if (a + b > max) continue
      }
      if (mode === 'carry' && !hasCarryAdd(a, b)) continue
      if (mode === 'nocarry' && hasCarryAdd(a, b)) continue
      break
    }
    if (a + b === 0) { a = 25; b = 14 }
    r = a + b
  } else if (op === '-') {
    for (let i = 0; i < 300; i++) {
      if (mode === 'hundreds') {
        a = rng.int(3, 9) * 100
        b = rng.int(1, a / 100 - 1) * 100
      } else if (mode === 'cross10') {
        a = rng.int(11, 18)
        b = rng.int((a % 10) + 1, 9)
        if (b > 9 || a - b >= 10 || a - b < 2) continue
      } else if (twoByOne) {
        a = rng.int(20, 95)
        b = rng.int(2, 9)
        if (b >= a) continue
      } else if (max > 100) {
        a = rng.int(3, 9) * 100 + rng.int(10, 98)
        b = rng.int(1, Math.floor(a / 100) - 1) * 100 + rng.int(10, 89)
        if (b >= a) continue
      } else {
        a = rng.int(22, Math.min(98, max))
        b = rng.int(11, a - 2)
      }
      if (b >= a) continue
      if (mode === 'carry' && !hasBorrow(a, b)) continue
      if (mode === 'nocarry' && hasBorrow(a, b)) continue
      break
    }
    if (a <= b) { a = 45; b = 12 }
    r = a - b
  } else if (op === '×') {
    a = rng.pick(table)
    b = rng.int(1, 10)
    r = a * b
  } else {
    const t = rng.pick(table)
    const q = rng.int(1, 10)
    a = t * q
    b = t
    r = q
  }
  return { a, b, op: op === '-' ? '−' : op, r }
}

function uniqueArith(rng, spec, n) {
  const out = []
  const seen = new Set()
  let guard = 0
  while (out.length < n && guard++ < 300) {
    const e = genArith(rng, spec)
    const k = `${e.a}${e.op}${e.b}`
    if (!seen.has(k)) { seen.add(k); out.push(e) }
  }
  while (out.length < n) out.push(genArith(rng, spec))
  return out
}

const mkBlock = (type, prompt, extra = {}) => ({ id: uid(), type, prompt, icon: null, style: {}, ...extra })

function fillWithGuide(prompt, guide, items, icon = null) {
  return mkBlock('fill', prompt, { guide, items, icon })
}

/* ---------- Các hàm dựng block sinh động chuyên sâu ---------- */
function makeMathHouseBlock(rng, mode = 'add20') {
  const houses = []
  for (let h = 0; h < 2; h++) {
    let total
    if (mode === 'add20') total = rng.int(11, 18)
    else if (mode === '100') total = rng.int(40, 90)
    else total = rng.int(12, 20)

    const used = new Set()
    const rows = []
    for (let r = 0; r < 3; r++) {
      let part = mode === '100'
        ? rng.int(12, Math.max(15, total - 12))
        : rng.int(2, Math.max(3, total - 2))
      let guard = 0
      while (used.has(part) && guard++ < 40) {
        part = mode === '100' ? rng.int(10, total - 10) : rng.int(2, total - 2)
      }
      used.add(part)
      const blank = r % 2 === 0 ? 'right' : 'left'
      rows.push(blank === 'right'
        ? { left: String(part), right: '', blank: 'right' }
        : { left: '', right: String(part), blank: 'left' })
    }
    houses.push({ total, rows })
  }
  return mkBlock('mathHouse', 'Điền số thích hợp vào các ô cửa sổ của Ngôi nhà tách – gộp:', { icon: 'barn', houses })
}

function makeMathFlowerBlock(rng, coreOp, petals, prompt) {
  return mkBlock('mathFlower', prompt || 'Tính nhẩm rồi viết kết quả vào ô trống quanh bông hoa:', {
    icon: 'flower',
    coreOp,
    petals: petals.map(String),
  })
}

function makeAddPyramidBlock(rng, minBase = 3, maxBase = 12, prompt) {
  const mkOne = (hide) => ({
    base: [rng.int(minBase, maxBase), rng.int(minBase, maxBase), rng.int(minBase, maxBase)],
    hide,
  })
  return mkBlock('addPyramid', prompt || 'Thử thách Tháp số: Số ở ô trên bằng tổng hai số ngay bên dưới', {
    icon: 'cube',
    pyramids: [mkOne([3, 4, 5]), mkOne([3, 4, 5])],
  })
}

function makeChainSafe(rng, profile, spec) {
  const styles = ['train', 'caterpillar', 'lotus', 'sprout']
  const chainStyle = rng.pick(styles)

  // Trường hợp nhân / chia
  if (spec.table) {
    const t = spec.table[0]
    if (spec.op.includes('÷')) {
      const q = rng.int(3, 9)
      const start = t * q
      const add1 = rng.int(4, 15)
      const cur1 = q + add1
      const sub1 = rng.int(2, Math.min(9, cur1 - 2))
      return mkBlock('chain', 'Tính nhẩm theo chuỗi mũi tên rồi điền số vào dấu ?:', {
        chainStyle,
        start: String(start),
        steps: [{ op: `÷ ${t}` }, { op: `+ ${add1}` }, { op: `− ${sub1}` }],
      })
    }
    const base = rng.int(2, 7)
    const prod = base * t
    const add1 = rng.int(5, 18)
    const cur1 = prod + add1
    const sub1 = rng.int(3, Math.min(12, cur1 - 2))
    return mkBlock('chain', 'Tính nhẩm theo chuỗi mũi tên rồi điền số vào dấu ?:', {
      chainStyle,
      start: String(base),
      steps: [{ op: `× ${t}` }, { op: `+ ${add1}` }, { op: `− ${sub1}` }],
    })
  }

  // Trường hợp phạm vi 1000
  if (spec.max > 100) {
    const start = rng.int(2, 5) * 100 + rng.int(1, 7) * 10
    const d1 = rng.int(1, 3) * 100 + rng.int(1, 5) * 10
    const cur1 = start + d1
    const d2 = rng.int(1, Math.max(1, Math.floor((cur1 - 120) / 100))) * 100 + rng.int(1, 4) * 10
    const cur2 = cur1 - d2
    const d3 = rng.int(2, 8) * 10
    if (cur2 > 0) {
      return mkBlock('chain', 'Tính chuỗi phép tính liên tiếp rồi điền số vào dấu ?:', {
        chainStyle,
        start: String(start),
        steps: [{ op: `+ ${d1}` }, { op: `− ${d2}` }, { op: `+ ${d3}` }],
      })
    }
  }

  // Trường hợp phạm vi 20
  if (spec.max <= 20) {
    const start = rng.int(6, 9)
    const d1 = rng.int(11 - start, 9)
    const cur1 = start + d1
    const d2 = rng.int((cur1 % 10) + 1, Math.min(9, cur1 - 3))
    const cur2 = cur1 - d2
    const d3 = rng.int(Math.max(2, 11 - cur2), 9)
    return mkBlock('chain', 'Tính nhẩm theo đoàn tàu phép tính 2–3 bước rồi điền số:', {
      chainStyle,
      start: String(start),
      steps: [{ op: `+ ${d1}` }, { op: `− ${d2}` }, { op: `+ ${d3}` }],
    })
  }

  // Trường hợp phạm vi 100 & đo lường
  const start = rng.int(24, 58)
  const d1 = rng.int(12, Math.min(35, 95 - start))
  const cur1 = start + d1
  const d2 = rng.int(9, Math.min(28, cur1 - 12))
  const cur2 = cur1 - d2
  const d3 = rng.int(5, Math.min(24, 98 - cur2))
  return mkBlock('chain', 'Tính chuỗi phép tính nhiều chặng rồi điền số thích hợp vào dấu ?:', {
    chainStyle,
    start: String(start),
    steps: [{ op: `+ ${d1}` }, { op: `− ${d2}` }, { op: `+ ${d3}` }],
  })
}

function makeSpotFixForSpec(rng, spec) {
  const items = []
  const ops = spec.op.filter((o) => o === '+' || o === '-')
  const useOps = ops.length ? ops : ['+', '-']

  for (let i = 0; i < 3; i++) {
    const e = genArith(rng, { ...spec, op: [useOps[i % useOps.length]] })
    const real = calcVertical(e.a, e.b, e.op)
    if (i === 0) {
      // Lỗi quên nhớ / nhớ sai hàng chục
      const delta = e.op === '+' ? -10 : 10
      const shown = Math.max(1, real + delta)
      items.push({ a: String(e.a), b: String(e.b), op: e.op, shown: String(shown === real ? real + 2 : shown), misaligned: false })
    } else if (i === 1) {
      // Lỗi đặt tính lệch hàng (với số 1 chữ số hoặc số 2 chữ số)
      const a = spec.max > 100 ? rng.int(215, 684) : rng.int(34, 82)
      const b = spec.max > 100 ? rng.int(23, 75) : rng.int(4, 9)
      const op = useOps[0] === '-' ? '−' : '+'
      const wrong = op === '+' ? a + b * 10 : Math.max(1, a - b)
      items.push({ a: String(a), b: String(b), op, shown: String(wrong), misaligned: true })
    } else {
      // Phép tính đúng để HS phân biệt Đ/S
      items.push({ a: String(e.a), b: String(e.b), op: e.op, shown: String(real), misaligned: false })
    }
  }
  return mkBlock('spotfix', 'Giúp Rô-bốt tìm lỗi sai: Khoanh Đ/S rồi đặt tính lại phép tính sai cho đúng', {
    icon: 'robot',
    items: rng.shuffle(items),
  })
}

function makeBalanceTwoStep(rng, spec, unit = '') {
  const items = []
  for (let i = 0; i < 2; i++) {
    if (spec.table) {
      const t = spec.table[0]
      if (spec.op.includes('÷')) {
        const q = rng.int(2, 9)
        const a = t * q
        const add = rng.int(2, 10)
        const lv = q + add
        const rhsVal = i === 0 ? lv : lv + rng.pick([-2, -1, 1, 2])
        items.push({ left: `${a} ÷ ${t} + ${add}`, right: String(Math.max(1, rhsVal)), unit })
      } else {
        const b = rng.int(2, 8)
        const add = rng.int(3, 12)
        const lv = t * b + add
        const rhsVal = i === 0 ? lv + rng.pick([-3, 3]) : lv
        items.push({ left: `${t} × ${b} + ${add}`, right: String(Math.max(1, rhsVal)), unit })
      }
    } else if (spec.max > 100) {
      const a = rng.int(2, 5) * 100 + rng.int(1, 5) * 10
      const b = rng.int(1, 3) * 100
      const c = rng.int(1, 2) * 100
      const lv = a + b - c
      const rhsVal = i === 0 ? lv + rng.pick([-20, 20]) : lv
      items.push({ left: `${a} + ${b} − ${c}`, right: String(Math.max(10, rhsVal)), unit })
    } else if (spec.max <= 20) {
      const a = rng.int(7, 9)
      const b = rng.int(4, 8)
      const c = rng.int(3, Math.min(8, a + b - 4))
      const lv = a + b - c
      const rhsVal = i === 0 ? lv : lv + rng.pick([-2, 2])
      items.push({ left: `${a} + ${b} − ${c}`, right: String(Math.max(1, rhsVal)), unit })
    } else {
      const a = rng.int(25, 55)
      const b = rng.int(12, 28)
      const c = rng.int(8, Math.min(25, a + b - 10))
      const lv = a + b - c
      const rhsVal = i === 0 ? lv + rng.pick([-3, 3]) : lv
      items.push({ left: `${a} + ${b} − ${c}`, right: String(Math.max(1, rhsVal)), unit })
    }
  }
  return mkBlock('balanceCompare', 'Tính giá trị hai vế rồi điền dấu >, <, = vào ô tròn ở trụ cân:', {
    icon: 'apple',
    items,
  })
}

function makeColorByForSpec(rng, spec) {
  const shape = rng.pick(['apple', 'flower', 'butterfly', 'rocket', 'kite', 'ball'])
  const hiColor = rng.pick(['đỏ', 'vàng', 'cam'])
  const loColor = rng.pick(['xanh', 'tím'])
  let threshold = 15
  let exprs = []

  if (spec.table) {
    const t = spec.table[0]
    if (spec.op.includes('÷')) {
      threshold = 5
      exprs = [2, 3, 4, 6, 7, 9].map((q) => ({ expr: `${t * q} ÷ ${t}` }))
    } else {
      threshold = t * 5
      exprs = [2, 3, 4, 6, 7, 9].map((b) => ({ expr: `${t} × ${b}` }))
    }
  } else if (spec.max <= 20) {
    threshold = spec.op.length === 1 && spec.op[0] === '-' ? 6 : 14
    const list = uniqueArith(rng, spec, 6)
    exprs = list.map((e) => ({ expr: `${e.a} ${e.op} ${e.b}` }))
  } else {
    threshold = 50
    const list = uniqueArith(rng, spec, 6)
    exprs = list.map((e) => ({ expr: `${e.a} ${e.op} ${e.b}` }))
  }

  return mkBlock('colorby', 'Trò chơi tô màu theo kết quả phép tính:', {
    shape,
    threshold,
    hiColor,
    loColor,
    items: rng.shuffle(exprs),
  })
}

function makeMazeForProfile(rng, profile, spec) {
  const paths = [
    [0, 1, 4, 5, 8],
    [0, 3, 4, 7, 8],
    [0, 3, 6, 7, 8],
    [0, 1, 2, 5, 8],
  ]
  const path = rng.pick(paths)
  const pathSet = new Set(path)
  const mazeTheme = rng.pick(['bee', 'rabbit', 'mouse', 'seahorse'])

  if (spec.table) {
    const t = spec.table[0]
    const mults = rng.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]).map((k) => t * k)
    let mi = 0
    const cells = Array.from({ length: 9 }, (_, i) => {
      if (pathSet.has(i)) return String(mults[mi++])
      let bad = rng.int(3, t * 10 - 1)
      while (bad % t === 0) bad += 1
      return String(bad)
    })
    return mkBlock('maze', `Mê cung thử thách: Tô màu đường đi qua các số là kết quả trong bảng nhân ${t}`, {
      mazeTheme, size: 3, cells, path,
    })
  }

  if (spec.max > 100) {
    const cells = Array.from({ length: 9 }, (_, i) => {
      if (pathSet.has(i)) return String(rng.int(5, 9) * 100 + rng.int(1, 9) * 10)
      return String(rng.int(1, 4) * 100 + rng.int(1, 9) * 10)
    })
    return mkBlock('maze', 'Mê cung thử thách: Tô màu đường đi qua các ô có số LỚN HƠN 500', {
      mazeTheme, size: 3, cells, path,
    })
  }

  const cells = Array.from({ length: 9 }, (_, i) => {
    if (pathSet.has(i)) return String(rng.int(1, 9) * 10)
    return String(rng.int(1, 8) * 10 + rng.int(1, 9))
  })
  return mkBlock('maze', 'Mê cung thử thách: Tô màu đường đi theo các ô có số tròn chục', {
    mazeTheme, size: 3, cells, path,
  })
}

function makeShuffledMcqLocal(rng, q, opts, correctIdx, prompt) {
  const indexed = opts.map((text, idx) => ({ text, ok: idx === correctIdx }))
  const shuffled = rng.shuffle(indexed)
  const keys = ['A', 'B', 'C', 'D']
  return mkBlock('mcq', prompt || 'Góc Thử thách – Đố em (Khoanh tròn vào chữ đặt trước đáp án đúng):', {
    shape: rng.pick(['cloud', 'star', 'leaf']),
    question: q,
    options: shuffled.map((o, i) => ({ key: keys[i], text: o.text })),
    correct: shuffled.findIndex((o) => o.ok),
  })
}

function makeLogicMcq(rng, profile, spec) {
  if (profile === 'money') {
    const scenarios = [
      { q: 'Mai có 1 tờ 500 đồng và 2 tờ 200 đồng. Hỏi Mai có tất cả bao nhiêu tiền?', opts: ['900 đồng', '700 đồng', '800 đồng', '1 000 đồng'], ans: 0 },
      { q: 'Muốn đổi 1 tờ 1 000 đồng lấy các tờ 500 đồng thì được mấy tờ?', opts: ['2 tờ', '3 tờ', '4 tờ', '5 tờ'], ans: 0 },
      { q: 'Nam mua chiếc bút chì hết 700 đồng, Nam đưa cô bán hàng tờ 1 000 đồng. Cô trả lại Nam bao nhiêu tiền?', opts: ['300 đồng', '200 đồng', '400 đồng', '500 đồng'], ans: 0 },
    ]
    const sc = rng.pick(scenarios)
    return makeShuffledMcqLocal(rng, sc.q, sc.opts, sc.ans)
  }

  if (['kg', 'lit'].includes(profile)) {
    const u = profile === 'kg' ? 'kg' : 'l'
    const obj = profile === 'kg' ? 'túi gạo' : 'can nước'
    const [a, b, c] = rng.shuffle([2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3)
    const target = a + b
    return makeShuffledMcqLocal(
      rng,
      `Có 3 ${obj} lần lượt là ${a} ${u}, ${b} ${u} và ${c} ${u}. Muốn lấy đúng ${target} ${u} thì chọn 2 ${obj} nào?`,
      [`${a} ${u} và ${b} ${u}`, `${a} ${u} và ${c} ${u}`, `${b} ${u} và ${c} ${u}`, `Cả 3 ${obj}`],
      0,
    )
  }

  if (['dm', 'm', 'km'].includes(profile)) {
    const scenarios = [
      { q: 'Đoạn đường từ nhà An đến trường dài 400 m, từ trường đến công viên dài 600 m. Quãng đường từ nhà An qua trường đến công viên dài:', opts: ['1 km', '900 m', '100 m', '2 km'], ans: 0 },
      { q: 'Băng giấy xanh dài 2 dm, băng giấy đỏ dài 18 cm. Băng giấy nào dài hơn và dài hơn bao nhiêu?', opts: ['Băng giấy xanh dài hơn 2 cm', 'Băng giấy đỏ dài hơn 2 cm', 'Hai băng giấy dài bằng nhau', 'Băng giấy xanh dài hơn 16 cm'], ans: 0 },
      { q: 'Sợi dây thứ nhất dài 1 m, sợi dây thứ hai dài 8 dm. Sợi dây thứ nhất dài hơn sợi dây thứ hai bao nhiêu đề-xi-mét?', opts: ['2 dm', '7 dm', '9 dm', '12 dm'], ans: 0 },
    ]
    const sc = rng.pick(scenarios)
    return makeShuffledMcqLocal(rng, sc.q, sc.opts, sc.ans)
  }

  if (spec.max > 100) {
    // Lập số lớn nhất / bé nhất từ 3 thẻ chữ số khác 0
    const ds = rng.shuffle([2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3)
    const sorted = [...ds].sort((x, y) => x - y)
    const maxN = sorted[2] * 100 + sorted[1] * 10 + sorted[0]
    const minN = sorted[0] * 100 + sorted[1] * 10 + sorted[2]
    const askMax = rng.next() > 0.45
    const ans = askMax ? maxN : minN
    const alt1 = sorted[2] * 100 + sorted[0] * 10 + sorted[1]
    const alt2 = sorted[1] * 100 + sorted[2] * 10 + sorted[0]
    const alt3 = askMax ? minN : maxN
    return makeShuffledMcqLocal(
      rng,
      `Từ 3 thẻ chữ số [${ds[0]}], [${ds[1]}], [${ds[2]}], số có ba chữ số ${askMax ? 'LỚN NHẤT' : 'BÉ NHẤT'} lập được là:`,
      [String(ans), String(alt1), String(alt2), String(alt3)],
      0,
    )
  }

  // Tìm chữ số ẩn ? trong phép cộng/trừ hoặc tổng số lớn nhất & bé nhất
  const roll = rng.int(0, 1)
  if (roll === 0) {
    const d = rng.int(2, 8)
    const a1 = rng.int(2, 6)
    const b1 = rng.int(1, 8 - a1)
    const b0 = rng.int(1, 9 - d)
    const total = (a1 * 10 + d) + (b1 * 10 + b0)
    return makeShuffledMcqLocal(
      rng,
      `Tìm chữ số thích hợp thay cho dấu ? trong phép tính: ${a1}? + ${b1}${b0} = ${total}`,
      [String(d), String(d === 9 ? 7 : d + 1), String(d <= 1 ? 3 : d - 1), String((d + 2) % 10)],
      0,
    )
  }
  const nums = rng.shuffle([14, 27, 35, 42, 19, 53, 28, 61]).slice(0, 4)
  const mx = Math.max(...nums), mn = Math.min(...nums)
  const ans = mx - mn
  return makeShuffledMcqLocal(
    rng,
    `Cho các số: ${nums.join(', ')}. Hiệu giữa số lớn nhất và số bé nhất là:`,
    [String(ans), String(ans + 2), String(Math.max(1, ans - 2)), String(ans + 10)],
    0,
  )
}

function makeMatchSameValue(rng, spec, prompt) {
  const pairs = rng.shuffle(PAIRS)
  const used = new Set()
  const es = []
  let guard = 0
  while (es.length < 3 && guard++ < 200) {
    const e = genArith(rng, spec)
    if (!used.has(e.r)) { used.add(e.r); es.push(e) }
  }
  while (es.length < 3) es.push(genArith(rng, spec))
  const order = rng.shuffle([0, 1, 2])
  const left = es.map((e, i) => ({ icon: pairs[i][0], label: `${e.a} ${e.op} ${e.b}` }))
  const right = order.map((i) => ({ icon: pairs[i][1], label: String(es[i].r) }))
  const map = left.map((_, i) => order.indexOf(i))
  return mkBlock('match', prompt || 'Nối mỗi phép tính với kết quả đúng (mèo tìm cá, ong tìm hoa, thỏ tìm cà rốt):', { left, right, map })
}

function makeExplicitMatch(rng, prompt, pairList, leftIcon = 'star', rightIcon = 'flower') {
  const picked = rng.shuffle(pairList).slice(0, 3)
  const order = rng.shuffle([0, 1, 2])
  const left = picked.map(([l]) => ({ icon: leftIcon, label: l }))
  const right = order.map((i) => ({ icon: rightIcon, label: picked[i][1] }))
  const map = left.map((_, i) => order.indexOf(i))
  return mkBlock('match', prompt, { left, right, map, useExplicitMap: true })
}

/* ---------- Các nhóm đặc thù (Đo lường, Hình phẳng, Thời gian, Hình khối, Thống kê, Tiền) ---------- */

function buildMeasureGoal(rng, profile, goal, h) {
  const unit = profile === 'lit' ? 'l' : profile
  const unitName = UNIT_VN[unit] || unit
  const spec = { op: ['+', '-'], max: unit === 'km' ? 90 : 50, mode: 'any' }

  if (goal === 'kp') {
    const guides = {
      kg: {
        title: 'Khám phá / Quan sát mẫu: Ki-lô-gam (kg)',
        lines: [
          '• Ki-lô-gam là đơn vị đo khối lượng, viết tắt là kg.',
          '• Quan sát cân đĩa: Khi kim cân chỉ đúng vạch giữa (thăng bằng), cân nặng của vật bằng tổng các quả cân trên đĩa kia (Ví dụ: 2 kg + 1 kg = 3 kg).',
        ],
      },
      l: {
        title: 'Khám phá / Quan sát mẫu: Lít (l)',
        lines: [
          '• Lít là đơn vị đo dung tích (sức chứa chất lỏng), viết tắt là l.',
          '• Ví dụ: Rót đầy 3 ca 1 l nước vào bình thì bình đựng được 3 l nước.',
        ],
      },
      dm: {
        title: 'Khám phá / Quan sát mẫu: Đề-xi-mét (dm)',
        lines: [
          '• Đề-xi-mét là đơn vị đo độ dài, viết tắt là dm.',
          '• Quy tắc đổi cần nhớ: 1 dm = 10 cm  (và ngược lại 10 cm = 1 dm).',
        ],
      },
      m: {
        title: 'Khám phá / Quan sát mẫu: Mét (m)',
        lines: [
          '• Mét là đơn vị đo độ dài lớn hơn đề-xi-mét và xăng-ti-mét, viết tắt là m.',
          '• Quy tắc đổi cần nhớ: 1 m = 10 dm = 100 cm.',
        ],
      },
      km: {
        title: 'Khám phá / Quan sát mẫu: Ki-lô-mét (km)',
        lines: [
          '• Ki-lô-mét là đơn vị dùng để đo quãng đường dài, viết tắt là km.',
          '• Quy tắc đổi cần nhớ: 1 km = 1 000 m.',
        ],
      },
    }

    const convItems = {
      kg: [h.eq2Item('1 kg + 2 kg =', 'kg', 3), h.eq2Item('5 kg + 2 kg =', 'kg', 7), h.eq2Item('Quả cân 5 kg nặng hơn quả cân 2 kg là', 'kg', 3)],
      l: [h.eq2Item('Rót 4 ca 1 l vào xô thì xô có', 'l', 4), h.eq2Item('2 l + 3 l =', 'l', 5), h.eq2Item('Can 10 l đựng nhiều hơn can 4 l là', 'l', 6)],
      dm: [h.eq2Item('1 dm =', 'cm', 10), h.eq2Item('3 dm =', 'cm', 30), h.eq2Item('50 cm =', 'dm', 5)],
      m: [h.eq2Item('1 m =', 'dm', 10), h.eq2Item('1 m =', 'cm', 100), h.eq2Item('4 m =', 'dm', 40)],
      km: [h.eq2Item('1 km =', 'm', 1000), h.eq2Item('300 m + 700 m = 1 000 m =', 'km', 1), h.eq2Item('2 km + 5 km =', 'km', 7)],
    }[unit]

    const tfItems = {
      kg: [
        { text: 'Con voi nặng hơn 1 kg.', v: true },
        { text: 'Cây bút chì nặng hơn 1 kg.', v: false },
        { text: 'Quả dưa hấu có thể nặng khoảng 3 kg.', v: true },
      ],
      l: [
        { text: 'Chiếc thìa ăn cơm đựng được nhiều hơn 1 l nước.', v: false },
        { text: 'Xô nước lau nhà đựng được nhiều hơn 1 l nước.', v: true },
        { text: 'Rót 2 ca 1 l nước vào bình rỗng thì bình có 2 l nước.', v: true },
      ],
      dm: [
        { text: '1 dm dài bằng 10 cm.', v: true },
        { text: 'Gang tay của học sinh lớp 2 dài khoảng 1 dm (khoảng 10 cm).', v: true },
        { text: '2 dm ngắn hơn 15 cm.', v: false },
      ],
      m: [
        { text: '1 m dài bằng 10 dm và bằng 100 cm.', v: true },
        { text: 'Chiều dài cái bảng lớp học khoảng 3 m.', v: true },
        { text: 'Chiếc tẩy bút chì dài khoảng 2 m.', v: false },
      ],
      km: [
        { text: '1 km dài bằng 1 000 m.', v: true },
        { text: 'Đo khoảng cách giữa hai thành phố người ta dùng đơn vị km.', v: true },
        { text: 'Chiều dài quyển sách Toán 2 khoảng 2 km.', v: false },
      ],
    }[unit]

    const measKind = unit === 'kg' ? 'kg' : unit === 'l' ? 'l' : 'cm'
    return [
      fillWithGuide(`Khám phá đơn vị ${unitName} (${unit}) rồi điền số thích hợp:`, guides[unit], convItems, unit === 'kg' ? 'apple' : 'pencil'),
      h.makeDynamicMeasure(rng, measKind),
      h.truefalse('Nhận diện nhanh: Đúng ghi Đ, sai ghi S', tfItems),
    ]
  }

  if (goal === 'hd') {
    const eqs = uniqueArith(rng, spec, 6).map((e) => h.eqItem(e, unit))
    let secondBlock
    if (unit === 'dm') {
      const a = rng.int(2, 7), b = rng.int(3, 9)
      secondBlock = h.fill('Đổi đơn vị đo độ dài (Số ?)', [
        h.eq2Item(`${a} dm =`, 'cm', a * 10),
        h.eq2Item(`${b * 10} cm =`, 'dm', b),
        h.eq2Item(`${a} dm + 20 cm =`, 'cm', a * 10 + 20),
        h.eq2Item('1 dm 5 cm =', 'cm', 15),
      ])
    } else if (unit === 'm') {
      const a = rng.int(2, 6), b = rng.int(3, 8)
      secondBlock = h.fill('Đổi đơn vị đo độ dài (Số ?)', [
        h.eq2Item(`${a} m =`, 'dm', a * 10),
        h.eq2Item(`${b * 10} dm =`, 'm', b),
        h.eq2Item(`${rng.int(2, 4)} m =`, 'cm', 0),
        h.eq2Item('1 m =', 'cm', 100),
      ])
      const mVal = rng.int(2, 4)
      secondBlock.items[2] = h.eq2Item(`${mVal} m =`, 'cm', mVal * 100)
    } else if (unit === 'km') {
      const a = rng.int(200, 600)
      const b = 1000 - a
      secondBlock = h.fill('Đổi đơn vị đo độ dài (Số ?)', [
        h.eq2Item('1 km =', 'm', 1000),
        h.eq2Item(`${a} m + ${b} m =`, 'km', 1),
        h.eq2Item(`${rng.int(12, 35)} km + ${rng.int(10, 25)} km =`, 'km', 0),
        h.eq2Item(`${rng.int(40, 80)} km − ${rng.int(10, 30)} km =`, 'km', 0),
      ])
      const k1 = rng.int(12, 35), k2 = rng.int(10, 25)
      const k3 = rng.int(45, 85), k4 = rng.int(12, 30)
      secondBlock.items[2] = h.eq2Item(`${k1} km + ${k2} km =`, 'km', k1 + k2)
      secondBlock.items[3] = h.eq2Item(`${k3} km − ${k4} km =`, 'km', k3 - k4)
    } else {
      // kg / l -> Đặt tính rồi tính (không nhớ / có nhớ) trong phạm vi 100 kèm đơn vị trong lời giải
      secondBlock = h.vertical('Đặt tính rồi tính (các số đo khối lượng / dung tích)', uniqueArith(rng, { op: ['+', '-'], max: 95, mode: 'any' }, 4).map((e) => ({ a: String(e.a), b: String(e.b), op: e.op })))
    }
    const eW = genArith(rng, spec)
    const nm = rng.pick(NAMES)
    return [
      h.fill(`Tính (có kèm đơn vị ${unit}):`, eqs),
      secondBlock,
      h.wordBlock(h.makeWord(eW.op === '+' ? 'unit-add' : 'unit-sub', { a: eW.a, b: eW.b, nm, th: '', unit })),
    ]
  }

  // goal === 'lt'
  const matchBlock = ['dm', 'm', 'km'].includes(unit)
    ? makeExplicitMatch(rng, 'Nối hai số đo độ dài bằng nhau:', [
      ['1 dm', '10 cm'], ['3 dm', '30 cm'], ['1 m', '100 cm'], ['2 m', '20 dm'], ['1 km', '1 000 m'], ['50 cm', '5 dm'],
    ], 'pencil', 'star')
    : makeMatchSameValue(rng, spec, `Nối phép tính đo ${unitName} với kết quả đúng:`)

  return [
    makeChainSafe(rng, profile, spec),
    matchBlock,
    makeBalanceTwoStep(rng, spec, unit),
    makeLogicMcq(rng, profile, spec),
  ]
}

function buildShape2dGoal(rng, profile, goal, h) {
  const unit = rng.pick(['cm', 'dm'])
  if (goal === 'kp') {
    const guides = {
      shape_lines: {
        title: 'Khám phá / Quan sát mẫu: Điểm, đoạn thẳng, đường thẳng, đường cong',
        lines: [
          '• Nối hai điểm A và B bằng thước thẳng ta được đoạn thẳng AB; kéo dài mãi về hai phía ta được đường thẳng.',
          '• Ba điểm A, B, C cùng nằm trên một đường thẳng gọi là ba điểm thẳng hàng.',
        ],
      },
      shape_poly: {
        title: 'Khám phá / Quan sát mẫu: Đường gấp khúc',
        lines: [
          '• Đường gấp khúc ABCD gồm 3 đoạn thẳng nối tiếp nhau: AB, BC và CD.',
          '• Độ dài đường gấp khúc bằng TỔNG độ dài các đoạn thẳng tạo nên nó (Ví dụ: 3 cm + 4 cm + 5 cm = 12 cm).',
        ],
      },
      shape_quad: {
        title: 'Khám phá / Quan sát mẫu: Hình tứ giác',
        lines: [
          '• Hình tứ giác là hình khép kín có đúng 4 cạnh và 4 đỉnh (Ví dụ: hình vuông, hình chữ nhật, hình thang...).',
          '• Hình tam giác chỉ có 3 cạnh nên KHÔNG phải là hình tứ giác.',
        ],
      },
      shape2d: {
        title: 'Khám phá / Quan sát mẫu: Hình phẳng đã học',
        lines: [
          '• Đường gấp khúc gồm nhiều đoạn thẳng nối tiếp; hình tứ giác có 4 cạnh và 4 đỉnh.',
          '• Ba điểm thẳng hàng cùng nằm trên một đường thẳng.',
        ],
      },
    }

    const introItems = [
      h.eq2Item('Hình tứ giác có', 'cạnh và 4 đỉnh.', 4),
      h.eq2Item('Đường gấp khúc ABCD gồm', 'đoạn thẳng: AB, BC, CD.', 3),
      h.eq2Item('Đường gấp khúc MNP gồm', 'đoạn thẳng: MN, NP.', 2),
    ]

    const tfItems = [
      { text: 'Ba điểm cùng nằm trên một đường thẳng là ba điểm thẳng hàng.', v: true },
      { text: 'Hình tam giác là một hình tứ giác.', v: false },
      { text: 'Hình vuông và hình chữ nhật đều là hình tứ giác.', v: true },
      { text: 'Độ dài đường gấp khúc bằng hiệu độ dài các đoạn thẳng.', v: false },
    ]

    return [
      fillWithGuide('Khám phá kiến thức hình phẳng rồi điền số thích hợp:', guides[profile] || guides.shape2d, introItems, 'pencil'),
      h.makeDynamicMeasure(rng, 'cm'),
      h.truefalse('Nhận diện nhanh: Đúng ghi Đ, sai ghi S', rng.shuffle(tfItems).slice(0, 3)),
    ]
  }

  if (goal === 'hd') {
    const segs = [rng.int(3, 8), rng.int(3, 8), rng.int(2, 7)]
    const eqItems = []
    for (let i = 0; i < 4; i++) {
      const s = i % 2 === 0 ? [rng.int(3, 9), rng.int(3, 9), rng.int(2, 8)] : [rng.int(5, 14), rng.int(4, 12)]
      eqItems.push({ k: 'eq', left: s.map((v) => `${v} ${unit}`).join(' + '), unit, ans: String(s.reduce((a, b) => a + b, 0)) })
    }
    const a = rng.int(5, 12), b = rng.int(4, 11)
    return [
      mkBlock('geoClockCard', 'Quan sát hình rồi tính độ dài đường gấp khúc ABCD:', { icon: 'pencil', cardMode: 'polyline', segs, unit }),
      h.fill('Tính độ dài các đường gấp khúc sau:', eqItems),
      h.wordBlock(h.makeWord('unit-add', { a, b, nm: rng.pick(NAMES), th: '', unit })),
    ]
  }

  // goal === 'lt'
  const a1 = rng.int(3, 7), b1 = rng.int(4, 8), c1 = rng.int(3, 6)
  const a2 = rng.int(4, 8), b2 = rng.int(4, 8), c2 = rng.int(2, 6)
  const qPool = [
    { q: 'Một hình vuông được kẻ thêm 1 đường chéo chia thành 2 hình tam giác. Cả hình đó có mấy hình tứ giác?', opts: ['1 hình tứ giác', '2 hình tứ giác', '3 hình tứ giác', '4 hình tứ giác'], ans: 0 },
    { q: 'Ghép 2 hình vuông nhỏ cạnh nhau tạo thành hình chữ nhật. Đếm tất cả có mấy hình tứ giác?', opts: ['3 hình tứ giác', '2 hình tứ giác', '4 hình tứ giác', '1 hình tứ giác'], ans: 0 },
    { q: 'Đường gấp khúc ABCD có AB = 5 cm, BC = 6 cm, CD = 4 cm; đường gấp khúc MNP có MN = 8 cm, NP = 6 cm. Đường nào dài hơn?', opts: ['Đường gấp khúc ABCD dài hơn 1 cm', 'Đường gấp khúc MNP dài hơn 1 cm', 'Hai đường dài bằng nhau', 'Đường gấp khúc ABCD dài hơn 3 cm'], ans: 0 },
  ]
  const sc = rng.pick(qPool)
  return [
    mkBlock('balanceCompare', 'So sánh độ dài hai đường gấp khúc rồi điền dấu >, <, =:', {
      icon: 'pencil',
      items: [
        { left: `${a1} + ${b1} + ${c1}`, right: `${a2} + ${b2} + ${c2}`, unit },
        { left: `${a1 + 2} + ${b1}`, right: `${a2} + ${b2 + 1}`, unit },
      ],
    }),
    makeExplicitMatch(rng, 'Nối mỗi hình / khái niệm với đặc điểm đúng:', [
      ['Hình tứ giác', 'Có 4 cạnh, 4 đỉnh'],
      ['Ba điểm thẳng hàng', 'Cùng nằm trên 1 đường thẳng'],
      ['Đường gấp khúc ABCD', 'Gồm 3 đoạn AB, BC, CD'],
    ], 'star', 'flower'),
    makeShuffledMcqLocal(rng, sc.q, sc.opts, sc.ans, 'Vận dụng đếm hình & so sánh (Khoanh đáp án đúng):'),
    makeAddPyramidBlock(rng, 2, 7, 'Góc Thử thách: Tháp cộng độ dài (cm)'),
  ]
}

function buildTimeGoal(rng, profile, goal, h) {
  if (goal === 'kp') {
    const guides = {
      time_day: {
        title: 'Khám phá / Quan sát mẫu: Ngày và Giờ (Đồng hồ 24 giờ)',
        lines: [
          '• Một ngày có 24 giờ, tính từ 12 giờ đêm hôm trước đến 12 giờ đêm hôm sau.',
          '• Mẫu đổi giờ chiều/tối: Cộng thêm 12 giờ (Ví dụ: 2 giờ chiều = 14 giờ; 7 giờ tối = 19 giờ).',
        ],
      },
      time_min: {
        title: 'Khám phá / Quan sát mẫu: Giờ và Phút',
        lines: [
          '• 1 giờ = 60 phút. Kim ngắn chỉ giờ, kim dài chỉ phút.',
          '• Kim dài chỉ số 12: giờ đúng; chỉ số 3: 15 phút; chỉ số 6: 30 phút (giờ rưỡi).',
        ],
      },
      time_cal: {
        title: 'Khám phá / Quan sát mẫu: Ngày và Tháng (Tờ lịch tháng)',
        lines: [
          '• Một tuần lễ có 7 ngày (từ Thứ Hai đến Chủ nhật). Một năm có 12 tháng.',
          '• Các tháng có 31 ngày: 1, 3, 5, 7, 8, 10, 12. Các tháng có 30 ngày: 4, 6, 9, 11.',
        ],
      },
    }
    const startDay = rng.int(1, 18)
    const calRow = h.cellsItem(
      Array.from({ length: 7 }, (_, i) => startDay + i),
      [1, 3, 5],
      false,
    )
    const clocks = [
      { hour: rng.int(6, 9), minute: rng.pick([0, 15]) },
      { hour: rng.int(2, 5), minute: rng.pick([15, 30]) },
    ]
    const tfItems = [
      { text: 'Một ngày có 24 giờ.', v: true },
      { text: 'Khi kim dài chỉ số 6, đồng hồ chỉ 15 phút.', v: false },
      { text: '3 giờ chiều còn gọi là 15 giờ.', v: true },
      { text: 'Tháng 4 có 31 ngày.', v: false },
    ]
    return [
      fillWithGuide('Khám phá lịch tháng: Điền các ngày còn thiếu trong 1 tuần lễ:', guides[profile] || guides.time_min, [calRow], 'sun'),
      mkBlock('geoClockCard', 'Quan sát hai đồng hồ mẫu rồi viết giờ, phút tương ứng:', { icon: 'star', cardMode: 'clocks', clocks }),
      h.truefalse('Nhận diện nhanh: Đúng ghi Đ, sai ghi S', rng.shuffle(tfItems).slice(0, 3)),
    ]
  }

  if (goal === 'hd') {
    const items = rng.shuffle([
      h.eq2Item('1 ngày có', 'giờ', 24),
      h.eq2Item('1 giờ có', 'phút', 60),
      h.eq2Item('2 giờ chiều còn gọi là', 'giờ', 14),
      h.eq2Item('5 giờ chiều còn gọi là', 'giờ', 17),
      h.eq2Item('8 giờ tối còn gọi là', 'giờ', 20),
      h.eq2Item('Tháng 4 có', 'ngày', 30),
      h.eq2Item('Tháng 5 có', 'ngày', 31),
      h.eq2Item('Nửa giờ có', 'phút', 30),
    ]).slice(0, 6)

    const matchPairs = [
      ['1 giờ chiều', '13 giờ'], ['2 giờ chiều', '14 giờ'], ['4 giờ chiều', '16 giờ'],
      ['6 giờ chiều', '18 giờ'], ['7 giờ tối', '19 giờ'], ['9 giờ tối', '21 giờ'],
    ]
    const hStart = rng.int(7, 9), dur = rng.int(2, 4)
    return [
      h.fill('Đọc và đổi đơn vị thời gian (Số ?):', items),
      makeExplicitMatch(rng, 'Nối giờ buổi chiều/tối với giờ tương ứng trên đồng hồ 24 giờ:', matchPairs, 'sun', 'star'),
      h.wordBlock({
        text: `Buổi sáng lớp 2A bắt đầu đi tham quan lúc ${hStart} giờ và tham quan trong ${dur} giờ. Hỏi lớp 2A kết thúc buổi tham quan lúc mấy giờ?`,
        sum: [`Bắt đầu: ${hStart} giờ`, `Tham quan: ${dur} giờ`, 'Kết thúc: ? giờ'],
        solutionStatement: 'Lớp 2A kết thúc buổi tham quan lúc:',
        calculation: `${hStart} + ${dur} = ${hStart + dur} (giờ)`,
        finalAnswer: `Đáp số: ${hStart + dur} giờ.`,
      }),
    ]
  }

  // goal === 'lt'
  const h1 = 7, m1 = rng.pick([0, 15])
  const h2 = 7, m2 = m1 + 15
  const dTue = rng.int(4, 15)
  const sc = rng.pick([
    { q: `Sáng nay An đến trường lúc ${h1} giờ ${m1 === 0 ? 'đúng' : `${m1} phút`}, Bình đến trường lúc ${h2} giờ ${m2} phút. Bạn nào đến sớm hơn?`, opts: ['Bạn An đến sớm hơn', 'Bạn Bình đến sớm hơn', 'Hai bạn đến cùng lúc', 'Chưa xác định được'], ans: 0 },
    { q: `Nếu thứ Ba là ngày ${dTue} thì thứ Sáu cùng tuần đó là ngày bao nhiêu?`, opts: [`Ngày ${dTue + 3}`, `Ngày ${dTue + 2}`, `Ngày ${dTue + 4}`, `Ngày ${dTue + 1}`], ans: 0 },
    { q: 'Mai tập đàn từ 16 giờ đến 17 giờ. Hỏi Mai tập đàn trong bao nhiêu phút?', opts: ['60 phút', '30 phút', '15 phút', '24 phút'], ans: 0 },
  ])
  return [
    mkBlock('geoClockCard', 'Xem đồng hồ ghi lại giờ đến lớp của An (trái) và Bình (phải):', {
      cardMode: 'clocks',
      clocks: [{ hour: h1, minute: m1 }, { hour: h2, minute: m2 }],
    }),
    mkBlock('chain', 'Hành trình một ngày của em (tính giờ tiếp theo):', {
      chainStyle: 'train',
      start: '7',
      steps: [{ op: '+ 4' }, { op: '+ 3' }, { op: '+ 5' }],
    }),
    h.compare('So sánh thời gian rồi điền dấu >, <, =:', [
      { l: '7 + 5', r: '12' },
      { l: '14 + 3', r: '18' },
      { l: '24 − 6', r: '15' },
      { l: '8 + 7', r: '14' },
    ]),
    makeShuffledMcqLocal(rng, sc.q, sc.opts, sc.ans, 'Góc Thử thách – Suy luận thời gian & lịch tháng:'),
  ]
}

function buildSolidGoal(rng, profile, goal, h) {
  if (goal === 'kp') {
    const guides = {
      solid_cs: {
        title: 'Khám phá / Quan sát mẫu: Khối trụ và Khối cầu',
        lines: [
          '• Khối cầu (quả bóng, viên bi) tròn đều và lăn được về mọi hướng.',
          '• Khối trụ (lon sữa, cái trống, lõi giấy) có 2 mặt đáy hình tròn bằng nhau và lăn được khi đặt nằm ngang.',
        ],
      },
      solid_cb: {
        title: 'Khám phá / Quan sát mẫu: Khối hộp chữ nhật và Khối lập phương',
        lines: [
          '• Khối lập phương (viên xúc xắc, khối ru-bích) có 6 mặt đều là hình vuông bằng nhau.',
          '• Khối hộp chữ nhật (hộp bánh, viên gạch, quyển sách) có 6 mặt là hình chữ nhật.',
        ],
      },
      solid: {
        title: 'Khám phá / Quan sát mẫu: 4 hình khối đã học',
        lines: [
          '• Khối cầu, khối trụ có mặt cong (lăn được); khối lập phương, khối hộp chữ nhật chỉ có mặt phẳng (xếp chồng vững chắc).',
        ],
      },
    }
    const shapes = [['cylinder', 'khối trụ'], ['sphere', 'khối cầu'], ['cube', 'khối lập phương'], ['box', 'khối hộp chữ nhật']]
    const picked = profile === 'solid_cs' ? shapes.slice(0, 2) : profile === 'solid_cb' ? shapes.slice(2, 4) : shapes
    const tfItems = [
      { text: 'Quả bóng đá có dạng khối cầu.', v: true },
      { text: 'Viên xúc xắc có dạng khối trụ.', v: false },
      { text: 'Lon sữa bò hình tròn có dạng khối trụ.', v: true },
      { text: 'Khối lập phương có 6 mặt đều là hình vuông.', v: true },
    ]
    return [
      fillWithGuide('Quan sát mẫu rồi đếm số hình khối ở mỗi hàng:', guides[profile] || guides.solid, picked.map(([ic, nm]) => h.countItem(ic, rng.int(2, 6), nm)), 'cube'),
      h.truefalse('Nhận diện nhanh: Đúng ghi Đ, sai ghi S', rng.shuffle(tfItems).slice(0, 3)),
      makeShuffledMcqLocal(rng, 'Đồ vật nào dưới đây có dạng KHỐI CẦU?', ['Quả bóng bàn', 'Hộp sữa tươi hình chữ nhật', 'Viên xúc xắc', 'Lon nước ngọt'], 0, 'Khoanh vào chữ đặt trước đáp án đúng:'),
    ]
  }

  if (goal === 'hd') {
    const a = rng.int(4, 9), b = rng.int(3, 8)
    return [
      h.solidMatch(rng),
      h.fill('Tính tổng số hình khối trong bộ lắp ghép (Số ?):', [
        h.eq2Item(`${a} khối trụ + ${b} khối cầu =`, 'khối', a + b),
        h.eq2Item(`${a + 2} khối lập phương + ${b} khối hộp chữ nhật =`, 'khối', a + b + 2),
        h.eq2Item(`Có ${a + b} khối gỗ, bớt ${b} khối trụ, còn lại`, 'khối', a),
        h.eq2Item('Mỗi khối lập phương có tất cả', 'mặt hình vuông', 6),
      ]),
      h.wordBlock(h.makeWord('add', { a, b, nm: rng.pick(NAMES), th: 'khối gỗ' })),
    ]
  }

  // goal === 'lt'
  const cnts = rng.shuffle([2, 4, 6, 8])
  const cols = [
    { icon: 'cylinder', label: 'Khối trụ', count: cnts[0] },
    { icon: 'sphere', label: 'Khối cầu', count: cnts[1] },
    { icon: 'cube', label: 'Lập phương', count: cnts[2] },
    { icon: 'box', label: 'Hộp CN', count: cnts[3] },
  ]
  const sc = rng.pick([
    { q: 'Để xếp một tòa tháp thật vững chắc không bị lăn đổ, em nên chọn hình khối nào làm đế?', opts: ['Khối hộp chữ nhật hoặc khối lập phương', 'Khối cầu', 'Chỉ dùng khối cầu', 'Đường cong'], ans: 0 },
    { q: 'Hình khối nào có thể lăn được về MỌI hướng?', opts: ['Khối cầu', 'Khối lập phương', 'Khối hộp chữ nhật', 'Hình tứ giác'], ans: 0 },
  ])
  return [
    mkBlock('pictoChart', 'Kiểm đếm các hình khối dùng để lắp ghép chú Rô-bốt rồi trả lời:', { icon: 'robot', cols }),
    mkBlock('balanceCompare', 'So sánh số hình khối giữa hai nhóm (điền dấu >, <, =):', {
      items: [
        { left: `${cnts[0]} + ${cnts[1]}`, right: `${cnts[2]} + ${cnts[3]}`, unit: '' },
        { left: `${cnts[2]} + ${cnts[0]}`, right: `${cnts[3]} + ${cnts[1]}`, unit: '' },
      ],
    }),
    makeMazeForProfile(rng, 'solid', { op: ['+'], max: 100 }),
    makeShuffledMcqLocal(rng, sc.q, sc.opts, sc.ans, 'Góc Thử thách – Tư duy hình khối:'),
  ]
}

function buildStatsGoal(rng, profile, goal, h) {
  const scenes = [
    [['apple', 'Táo'], ['carrot', 'Cà rốt'], ['flower', 'Hoa'], ['star', 'Sao']],
    [['cat', 'Mèo'], ['rabbit', 'Thỏ'], ['fish', 'Cá'], ['frog', 'Ếch']],
    [['book', 'Sách'], ['pencil', 'Bút chì'], ['balloon', 'Bóng bay'], ['kite', 'Diều']],
  ]
  const scItems = rng.pick(scenes)
  const distinctCounts = rng.shuffle([3, 5, 7, 8])

  const probScenarios = [
    {
      balls: [
        { color: '#ef4444', label: 'đỏ' }, { color: '#ef4444', label: 'đỏ' }, { color: '#ef4444', label: 'đỏ' },
        { color: '#3b82f6', label: 'xanh' }, { color: '#3b82f6', label: 'xanh' },
      ],
      statements: [
        { text: 'Lấy được viên bi màu đỏ.', ans: 1 },
        { text: 'Lấy được viên bi màu vàng.', ans: 2 },
        { text: 'Lấy được viên bi màu đỏ hoặc xanh.', ans: 0 },
      ],
    },
    {
      balls: [
        { color: '#eab308', label: 'vàng' }, { color: '#eab308', label: 'vàng' },
        { color: '#22c55e', label: 'xanh lá' }, { color: '#22c55e', label: 'xanh lá' }, { color: '#22c55e', label: 'xanh lá' },
      ],
      statements: [
        { text: 'Lấy được viên bi màu tím.', ans: 2 },
        { text: 'Lấy được viên bi màu vàng.', ans: 1 },
        { text: 'Lấy được viên bi màu vàng hoặc xanh lá.', ans: 0 },
      ],
    },
  ]

  if (goal === 'kp') {
    const guides = {
      stats_tally: {
        title: 'Khám phá / Quan sát mẫu: Thu thập, phân loại, kiểm đếm',
        lines: [
          '• Để biết có bao nhiêu đồ vật mỗi loại, ta phân loại từng nhóm rồi đếm lần lượt không bỏ sót.',
        ],
      },
      stats_picto: {
        title: 'Khám phá / Quan sát mẫu: Biểu đồ tranh',
        lines: [
          '• Biểu đồ tranh dùng hình ảnh minh họa số lượng của mỗi loại, giúp ta so sánh nhanh loại nào nhiều nhất, ít nhất.',
        ],
      },
      stats_prob: {
        title: 'Khám phá / Quan sát mẫu: Chắc chắn – Có thể – Không thể',
        lines: [
          '• Chắc chắn: Luôn luôn xảy ra.  • Có thể: Có khả năng xảy ra hoặc không.  • Không thể: Không bao giờ xảy ra.',
        ],
      },
      stats: {
        title: 'Khám phá / Quan sát mẫu: Biểu đồ tranh & Xác suất',
        lines: [
          '• Đếm số hình ở mỗi cột biểu đồ và sử dụng đúng các từ: Chắc chắn, Có thể, Không thể.',
        ],
      },
    }
    const pSc = rng.pick(probScenarios)
    return [
      fillWithGuide('Quan sát mẫu rồi phân loại, kiểm đếm số lượng từng loại:', guides[profile] || guides.stats, scItems.slice(0, 3).map(([ic, lb], i) => h.countItem(ic, distinctCounts[i], lb.toLowerCase())), 'star'),
      mkBlock('probabilityBox', 'Khám phá khả năng xảy ra: Khoanh vào từ thích hợp (Chắc chắn / Có thể / Không thể):', { icon: 'box', ...pSc }),
      h.truefalse('Nhận diện nhanh: Đúng ghi Đ, sai ghi S', [
        { text: 'Trong hộp chỉ toàn bi đỏ, nhắm mắt lấy 1 viên thì CHẮC CHẮN lấy được bi đỏ.', v: true },
        { text: 'Trong hộp chỉ có bút xanh, việc lấy ra bút đỏ là CÓ THỂ xảy ra.', v: false },
        { text: 'Mặt trời mọc ở hướng Đông vào buổi sáng là việc CHẮC CHẮN xảy ra.', v: true },
      ]),
    ]
  }

  if (goal === 'hd') {
    const cols = scItems.map(([icon, label], i) => ({ icon, label, count: distinctCounts[i] }))
    const a = distinctCounts[0], b = distinctCounts[1], c = distinctCounts[2], d = distinctCounts[3]
    const hi = Math.max(a, b), lo = Math.min(a, b)
    return [
      mkBlock('pictoChart', 'Hoàn thành bảng kiểm đếm & biểu đồ tranh rồi trả lời câu hỏi:', { icon: 'star', cols }),
      h.fill('Tính tổng và hiệu dựa trên bảng kiểm đếm trên:', [
        h.eqItem({ a, op: '+', b, r: a + b }),
        h.eqItem({ a: c, op: '+', b: d, r: c + d }),
        h.eqItem({ a: hi, op: '−', b: lo, r: hi - lo }),
        h.eqItem({ a: Math.max(c, d), op: '−', b: Math.min(c, d), r: Math.abs(c - d) }),
      ]),
      h.wordBlock(h.makeWord('diff', { a: Math.max(a, b) + 6, b: Math.min(a, b) + 2, nm: 'Tổ 1', th: scItems[0][1].toLowerCase() })),
    ]
  }

  // goal === 'lt'
  const b1 = rng.int(2, 5), b2 = rng.int(3, 6), b3 = rng.int(1, 4)
  const m1 = Math.max(b1, b2) * 10, m2 = Math.min(b1, b2) * 10
  const pSc = rng.pick(probScenarios)
  return [
    mkBlock('probabilityBox', 'Vận dụng suy luận: Quan sát hộp bi rồi khoanh vào từ đúng:', { icon: 'box', ...pSc }),
    h.fill('Đọc biểu đồ tranh có quy ước (Mỗi bó = 10 quyển vở; mỗi túi = 10 viên bi):', [
      h.eq2Item(`Tổ 1 quyên góp ${b1} bó vở (1 bó = 10 quyển) → Tổ 1 có`, 'quyển vở', b1 * 10),
      h.eq2Item(`Tổ 2 quyên góp ${b2} bó vở (1 bó = 10 quyển) → Tổ 2 có`, 'quyển vở', b2 * 10),
      h.eq2Item(`Tổ 3 quyên góp ${b3} túi bi (1 túi = 10 viên) → Tổ 3 có`, 'viên bi', b3 * 10),
      h.eq2Item('Tổ nhiều vở hơn tổ ít vở hơn là', 'quyển vở', m1 - m2),
    ]),
    mkBlock('balanceCompare', 'So sánh tổng số lượng hai nhóm (điền dấu >, <, =):', {
      items: [
        { left: `${b1 * 10} + ${b3 * 10}`, right: `${b2 * 10} + 10`, unit: '' },
        { left: `${b2 * 10} + 20`, right: `${b1 * 10} + 30`, unit: '' },
      ],
    }),
    makeShuffledMcqLocal(
      rng,
      'Trong túi có 4 quả táo đỏ và 3 quả táo xanh. Nhắm mắt lấy ra 1 quả táo. Khả năng lấy được quả chuối là:',
      ['Không thể', 'Có thể', 'Chắc chắn', 'Luôn đúng'],
      0,
      'Góc Thử thách – Xác suất thực tế:',
    ),
  ]
}

function buildMoneyGoal(rng, goal, h) {
  if (goal === 'kp') {
    const guide = {
      title: 'Khám phá / Quan sát mẫu: Tiền Việt Nam (100 – 200 – 500 – 1 000 đồng)',
      lines: [
        '• Các tờ tiền mệnh giá nhỏ: 100 đồng, 200 đồng, 500 đồng, 1 000 đồng.',
        '• Mẫu đổi tiền: 500 đồng = 200 đồng + 200 đồng + 100 đồng;  1 000 đồng = 500 đồng + 500 đồng.',
      ],
    }
    return [
      fillWithGuide('Khám phá các tờ tiền Việt Nam rồi điền số thích hợp:', guide, [
        h.eq2Item('1 tờ 200 đồng + 1 tờ 100 đồng =', 'đồng', 300),
        h.eq2Item('1 tờ 500 đồng + 1 tờ 200 đồng =', 'đồng', 700),
        h.eq2Item('2 tờ 500 đồng =', 'đồng', 1000),
        h.eq2Item('5 tờ 200 đồng =', 'đồng', 1000),
      ], 'star'),
      h.fill('Hoàn thành dãy đếm tiền theo từng tờ 100 đồng:', [
        h.cellsItem([100, 200, 300, 400, 500, 600], [1, 3, 5], true),
        h.cellsItem([200, 400, 600, 800, 1000], [1, 3], false),
      ]),
      h.truefalse('Nhận diện nhanh: Đúng ghi Đ, sai ghi S', [
        { text: '2 tờ 500 đồng có giá trị bằng 1 tờ 1 000 đồng.', v: true },
        { text: '1 tờ 500 đồng ít tiền hơn 2 tờ 200 đồng.', v: false },
        { text: '1 tờ 500 đồng và 3 tờ 100 đồng có tổng là 800 đồng.', v: true },
      ]),
    ]
  }

  if (goal === 'hd') {
    return [
      h.fill('Tính số tiền (có kèm đơn vị đồng):', [
        h.eqItem({ a: 200, op: '+', b: 500, r: 700 }, 'đồng'),
        h.eqItem({ a: 500, op: '+', b: 500, r: 1000 }, 'đồng'),
        h.eqItem({ a: 1000, op: '−', b: 200, r: 800 }, 'đồng'),
        h.eqItem({ a: 800, op: '−', b: 500, r: 300 }, 'đồng'),
        h.eqItem({ a: 600, op: '+', b: 400, r: 1000 }, 'đồng'),
        h.eqItem({ a: 1000, op: '−', b: 500, r: 500 }, 'đồng'),
      ]),
      h.fill('Đổi tiền Việt Nam (Số ?):', [
        h.eq2Item('1 000 đồng = 500 đồng +', 'đồng', 500),
        h.eq2Item('500 đồng = 200 đồng + 200 đồng +', 'đồng', 100),
        h.eq2Item('1 000 đồng = 500 đồng + 200 đồng +', 'đồng', 300),
        h.eq2Item('700 đồng = 500 đồng +', 'đồng', 200),
      ]),
      h.wordBlock({
        text: 'An có 1 000 đồng. An mua một cục tẩy hết 500 đồng và một cái kẹo hết 200 đồng. Hỏi An đã mua hết tất cả bao nhiêu tiền?',
        sum: ['Cục tẩy: 500 đồng', 'Cái kẹo: 200 đồng', 'Mua hết: ? đồng'],
        solutionStatement: 'Số tiền An đã mua hết tất cả là:',
        calculation: '500 + 200 = 700 (đồng)',
        finalAnswer: 'Đáp số: 700 đồng.',
      }),
    ]
  }

  // goal === 'lt'
  return [
    mkBlock('chain', 'Chuỗi tính tiền tiêu vặt tiết kiệm (đơn vị: đồng):', {
      chainStyle: 'train',
      start: '200',
      steps: [{ op: '+ 500' }, { op: '− 100' }, { op: '+ 400' }],
    }),
    makeExplicitMatch(rng, 'Nối các nhóm tờ tiền có tổng giá trị bằng nhau:', [
      ['2 tờ 500 đồng', '1 000 đồng'],
      ['3 tờ 200 đồng', '600 đồng'],
      ['1 tờ 500 đồng + 2 tờ 100 đồng', '700 đồng'],
      ['2 tờ 200 đồng + 1 tờ 100 đồng', '500 đồng'],
    ], 'star', 'flower'),
    mkBlock('balanceCompare', 'So sánh số tiền ở hai ví (điền dấu >, <, =):', {
      items: [
        { left: '500 + 200', right: '800 − 100', unit: 'đồng' },
        { left: '500 + 100 + 200', right: '1000 − 100', unit: 'đồng' },
      ],
    }),
    makeLogicMcq(rng, 'money', { op: ['+'], max: 1000 }),
  ]
}

/* ---------- BỘ SINH CHÍNH PHÂN HÓA 3 MỤC TIÊU CHO TOÀN BỘ 75 BÀI ---------- */
export function buildDifferentiatedBlocks(lesson, goal, seed, h) {
  const rng = makeRng(seed)
  const profile = resolveLessonProfile(lesson.no, lesson.kind)

  // 1. Nhóm Đo lường (kg, l, dm, m, km)
  if (['kg', 'lit', 'dm', 'm', 'km'].includes(profile)) {
    return buildMeasureGoal(rng, profile, goal, h)
  }
  // 2. Nhóm Hình phẳng (Bài 29–32)
  if (['shape_lines', 'shape_poly', 'shape_quad', 'shape2d'].includes(profile)) {
    return buildShape2dGoal(rng, profile, goal, h)
  }
  // 3. Nhóm Thời gian (Bài 33–35)
  if (['time_day', 'time_min', 'time_cal'].includes(profile)) {
    return buildTimeGoal(rng, profile, goal, h)
  }
  // 4. Nhóm Hình khối (Bài 46–48)
  if (['solid_cs', 'solid_cb', 'solid'].includes(profile)) {
    return buildSolidGoal(rng, profile, goal, h)
  }
  // 5. Nhóm Thống kê & Xác suất (Bài 67–70)
  if (['stats_tally', 'stats_picto', 'stats_prob', 'stats'].includes(profile)) {
    return buildStatsGoal(rng, profile, goal, h)
  }
  // 6. Tiền Việt Nam (Bài 65)
  if (profile === 'money') {
    return buildMoneyGoal(rng, goal, h)
  }

  // 7. Nhóm Phép nhân & Phép chia (Bài 37–45, 49–52, 73)
  if (profile.startsWith('mul') || profile.startsWith('div') || profile === 'terms_mul' || profile === 'terms_div') {
    const isDiv = profile.startsWith('div') || profile === 'terms_div'
    const table = profile.includes('5') ? [5] : profile.includes('3') ? [3] : profile.includes('4') ? [4] : [2]
    const t = table[0]
    const spec = { op: [isDiv ? '÷' : '×'], table, max: t * 10, mode: 'any' }

    if (goal === 'kp') {
      const guides = {
        mul_intro: {
          title: 'Khám phá / Quan sát mẫu: Phép nhân từ tổng các số hạng bằng nhau',
          lines: [
            '• Mỗi đĩa có 2 quả táo, có 3 đĩa: 2 + 2 + 2 = 6 → Viết gọn thành phép nhân: 2 × 3 = 6.',
          ],
        },
        terms_mul: {
          title: 'Khám phá / Quan sát mẫu: Thừa số – Thừa số – Tích',
          lines: [
            '• Trong phép nhân  2 × 5 = 10:  số 2 và số 5 gọi là THỪA SỐ;  10 (và cả 2 × 5) gọi là TÍCH.',
          ],
        },
        div_intro: {
          title: 'Khám phá / Quan sát mẫu: Phép chia từ phép nhân',
          lines: [
            `• Có 10 quả cam chia đều vào 2 đĩa, mỗi đĩa có 5 quả: 10 ÷ 2 = 5 (từ phép nhân 2 × 5 = 10).`,
          ],
        },
        terms_div: {
          title: 'Khám phá / Quan sát mẫu: Số bị chia – Số chia – Thương',
          lines: [
            '• Trong phép chia  10 ÷ 2 = 5:  10 là SỐ BỊ CHIA;  2 là SỐ CHIA;  5 (và 10 ÷ 2) là THƯƠNG.',
          ],
        },
      }
      const defaultGuide = isDiv
        ? {
          title: `Khám phá / Quan sát mẫu: Lập bảng chia ${t} từ bảng nhân ${t}`,
          lines: [
            `• Từ phép nhân ${t} × 3 = ${t * 3}, ta viết được phép chia tương ứng: ${t * 3} ÷ ${t} = 3.`,
            `• Mỗi lần số bị chia tăng thêm ${t} đơn vị thì thương tăng thêm 1 đơn vị.`,
          ],
        }
        : {
          title: `Khám phá / Quan sát mẫu: Lập bảng nhân ${t}`,
          lines: [
            `• ${t} được lấy 3 lần: ${t} + ${t} + ${t} = ${t * 3}  →  ${t} × 3 = ${t * 3}.`,
            `• Hai tích liên tiếp trong bảng nhân ${t} hơn kém nhau đúng ${t} đơn vị.`,
          ],
        }

      const b1Items = profile === 'terms_mul'
        ? [
          h.eq2Item('Trong phép nhân 2 × 6 = 12, tích là', '', 12),
          h.eq2Item('Thừa số là 5 và 3 thì tích là 5 × 3 =', '', 15),
          h.eq2Item('Thừa số là 2 và 7 thì tích là 2 × 7 =', '', 14),
          h.eq2Item('Trong phép nhân 5 × 4 = 20, hai thừa số là 5 và', '', 4),
        ]
        : profile === 'terms_div'
          ? [
            h.eq2Item('Trong phép chia 12 ÷ 2 = 6, thương là', '', 6),
            h.eq2Item('Trong phép chia 15 ÷ 5 = 3, số bị chia là', '', 15),
            h.eq2Item('Trong phép chia 18 ÷ 2 = 9, số chia là', '', 2),
            h.eq2Item('Số bị chia là 20, số chia là 5 thì thương là', '', 4),
          ]
          : [
            h.groupsItem(rng.pick(['apple', 'carrot', 'flower']), t, rng.int(2, 4)),
            h.groupsItem(rng.pick(['star', 'fish', 'bee']), t, rng.int(3, 5)),
          ]

      const seqStart = rng.pick([1, 2, 3])
      const b2Cells = h.cellsItem(
        Array.from({ length: 6 }, (_, i) => (seqStart + i) * t),
        [1, 3, 5],
        true,
      )
      const tfItems = isDiv
        ? [
          { text: `${t * 4} ÷ ${t} = 4` },
          { text: `${t * 7} ÷ ${t} = 6` },
          { text: `Trong phép chia ${t * 5} ÷ ${t} = 5, số 5 là thương.`, v: true },
        ]
        : [
          { text: `${t} + ${t} + ${t} + ${t} = ${t} × 4`, v: true },
          { text: `${t} × 6 = ${t * 6 + t}` },
          { text: `Trong phép nhân ${t} × 5 = ${t * 5}, số ${t * 5} là tích.`, v: true },
        ]

      return [
        fillWithGuide(
          profile.startsWith('terms') ? 'Quan sát mẫu gọi tên thành phần rồi điền số thích hợp:' : 'Quan sát hình mẫu rồi viết phép cộng và phép nhân tương ứng:',
          guides[profile] || defaultGuide,
          b1Items,
          'rabbit',
        ),
        h.fill(`Hoàn thành dãy đếm cách ${t} trên tia số (bảng nhân/chia ${t}):`, [b2Cells]),
        h.truefalse('Nhận diện nhanh: Đúng ghi Đ, sai ghi S', tfItems),
      ]
    }

    if (goal === 'hd') {
      const petals = isDiv
        ? rng.shuffle([2, 3, 4, 5, 6, 7, 8, 9, 10]).slice(0, 6).map((q) => q * t)
        : rng.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]).slice(0, 6)
      const u = rng.pick(['kg', 'l', 'cm', 'dm'])
      const eqs = uniqueArith(rng, spec, 6).map((e) => h.eqItem(e, u))
      const eW = genArith(rng, spec)
      return [
        makeMathFlowerBlock(rng, isDiv ? `÷ ${t}` : `× ${t}`, petals, `Tính nhẩm nhanh theo Bông hoa bảng ${isDiv ? 'chia' : 'nhân'} ${t}:`),
        h.fill(`Tính nhẩm kèm đơn vị đo (${u}):`, eqs),
        h.wordBlock(h.makeWord(isDiv ? 'div' : 'mul', { a: eW.a, b: eW.b, nm: rng.pick(NAMES), th: rng.pick(THINGS) })),
      ]
    }

    // goal === 'lt'
    return [
      makeChainSafe(rng, profile, spec),
      makeMatchSameValue(rng, spec),
      makeColorByForSpec(rng, spec),
      makeMazeForProfile(rng, profile, spec),
    ]
  }

  // 8. Nhóm Các số đến 100 & Tia số & Thành phần cộng trừ (Bài 1, 2, 3, 4, 5, 6)
  if (['num100', 'numline', 'terms_addsub', 'diff', 'addsub100'].includes(profile)) {
    const spec = profile === 'diff'
      ? { op: ['-'], max: 98, mode: 'nocarry' }
      : { op: ['+', '-'], max: 98, mode: 'nocarry' }

    if (goal === 'kp') {
      const guides = {
        num100: {
          title: 'Khám phá / Quan sát mẫu: Cấu tạo số có hai chữ số',
          lines: ['• Số 47 gồm 4 chục và 7 đơn vị → Viết thành tổng: 47 = 40 + 7. Đọc là: Bốn mươi bảy.'],
        },
        numline: {
          title: 'Khám phá / Quan sát mẫu: Tia số – Số liền trước, số liền sau',
          lines: [
            '• Trên tia số, số đứng bên trái bé hơn số đứng bên phải.',
            '• Muốn tìm SỐ LIỀN TRƯỚC ta bớt đi 1; muốn tìm SỐ LIỀN SAU ta thêm 1 (Ví dụ: liền trước 40 là 39, liền sau 40 là 41).',
          ],
        },
        terms_addsub: {
          title: 'Khám phá / Quan sát mẫu: Tên gọi thành phần phép cộng, phép trừ',
          lines: [
            '• Phép cộng 24 + 15 = 39:  24 và 15 là SỐ HẠNG;  39 (và 24 + 15) là TỔNG.',
            '• Phép trừ  58 − 23 = 35:  58 là SỐ BỊ TRỪ;  23 là SỐ TRỪ;  35 (và 58 − 23) là HIỆU.',
          ],
        },
        diff: {
          title: 'Khám phá / Quan sát mẫu: Hơn, kém nhau bao nhiêu?',
          lines: ['• Muốn biết số lớn hơn số bé bao nhiêu đơn vị, ta lấy SỐ LỚN TRỪ ĐI SỐ BÉ (Ví dụ: 12 hơn 8 là: 12 − 8 = 4).'],
        },
        addsub100: {
          title: 'Khám phá / Quan sát mẫu: Cộng, trừ không nhớ trong phạm vi 100',
          lines: ['• Đặt tính thẳng cột (chục thẳng chục, đơn vị thẳng đơn vị), tính từ phải sang trái: 34 + 25 = 59; 68 − 24 = 44.'],
        },
      }
      const s = rng.int(21, 78)
      const b1Items = profile === 'terms_addsub'
        ? [
          h.eq2Item('Tổng của hai số hạng 32 và 15 là', '', 47),
          h.eq2Item('Hiệu của số bị trừ 68 và số trừ 24 là', '', 44),
          h.eq2Item('Trong phép tính 45 + 12 = 57, số 57 gọi là tổng. Vậy 45 + 12 =', '', 57),
          h.eq2Item('Số bị trừ là 79, số trừ là 35 thì hiệu là', '', 44),
        ]
        : [
          h.cellsItem([s, s + 1, s + 2, s + 3, s + 4, s + 5], [1, 4], true),
          h.eq2Item(`Số liền trước của ${s + 10} là`, '', s + 9),
          h.eq2Item(`Số liền sau của ${s + 10} là`, '', s + 11),
        ]

      const tfItems = profile === 'terms_addsub'
        ? [
          { text: 'Trong phép tính 25 + 13 = 38, số 25 và 13 gọi là các số hạng.', v: true },
          { text: 'Trong phép tính 67 − 24 = 43, số 24 gọi là số bị trừ.', v: false },
          { text: 'Hiệu của 56 và 21 là 35.', v: true },
        ]
        : [
          { text: `Số liền trước của ${s + 1} là ${s}.`, v: true },
          { text: `Số ${s + 3} gồm ${Math.floor((s + 3) / 10)} đơn vị và ${(s + 3) % 10} chục.`, v: false },
          { text: 'Số lớn nhất có hai chữ số là 99.', v: true },
        ]

      return [
        fillWithGuide('Khám phá bài học rồi điền số thích hợp vào ô trống:', guides[profile], b1Items, 'bee'),
        makeMathHouseBlock(rng, '100'),
        h.truefalse('Nhận diện nhanh: Đúng ghi Đ, sai ghi S', tfItems),
      ]
    }

    if (goal === 'hd') {
      const eqs = uniqueArith(rng, spec, 6).map((e) => h.eqItem(e))
      const n1 = rng.int(2, 8) * 10 + rng.int(1, 9)
      const n2 = rng.int(2, 8) * 10 + rng.int(1, 9)
      const second = ['num100', 'numline'].includes(profile)
        ? h.fill('Viết số thành tổng các chục và đơn vị (Số ?):', [
          h.eq2Item(`${n1} = ${Math.floor(n1 / 10) * 10} +`, '', n1 % 10),
          h.eq2Item(`${n2} =`, `+ ${n2 % 10}`, Math.floor(n2 / 10) * 10),
          h.eq2Item(`Số gồm ${Math.floor(n1 / 10)} chục và ${n2 % 10} đơn vị là`, '', Math.floor(n1 / 10) * 10 + (n2 % 10)),
          h.eq2Item(`Số liền sau của ${n2} là`, '', n2 + 1),
        ])
        : h.vertical('Đặt tính rồi tính (cột dọc):', uniqueArith(rng, spec, 4).map((e) => ({ a: String(e.a), b: String(e.b), op: e.op })))

      const eW = genArith(rng, spec)
      const wordType = profile === 'diff' ? 'diff' : eW.op === '+' ? 'add' : 'sub'
      return [
        h.fill('Tính nhẩm nhanh (Số ?):', eqs),
        second,
        h.wordBlock(h.makeWord(wordType, { a: eW.a, b: eW.b, nm: rng.pick(NAMES), th: rng.pick(THINGS) })),
      ]
    }

    // goal === 'lt'
    return [
      makeChainSafe(rng, profile, spec),
      makeMatchSameValue(rng, spec),
      makeBalanceTwoStep(rng, spec),
      ['num100', 'numline'].includes(profile)
        ? makeMazeForProfile(rng, profile, spec)
        : makeLogicMcq(rng, profile, spec),
    ]
  }

  // 9. Nhóm Phép cộng, phép trừ (qua 10) trong phạm vi 20 (Bài 7–15)
  if (['add20', 'add20_table', 'sub20', 'sub20_table', 'addsub20', 'moreless'].includes(profile)) {
    const isSub = profile.startsWith('sub20')
    const isAdd = profile.startsWith('add20')
    const spec = { op: isAdd ? ['+'] : isSub ? ['-'] : ['+', '-'], max: 18, mode: profile === 'moreless' ? 'any' : 'cross10' }

    if (goal === 'kp') {
      const guides = {
        add20: {
          title: 'Khám phá / Quan sát mẫu: Tách số để cộng qua 10 trong phạm vi 20',
          lines: [
            '• Mẫu: 9 + 4 = ?  →  Tách 4 thành 1 và 3.',
            '• Gộp 9 + 1 = 10, rồi lấy 10 + 3 = 13. Vậy 9 + 4 = 13.',
          ],
        },
        add20_table: {
          title: 'Khám phá / Quan sát mẫu: Quy luật Bảng cộng (qua 10)',
          lines: ['• Trong mỗi cột bảng cộng (ví dụ cột 9 + …): số hạng thứ hai tăng 1 thì tổng cũng tăng 1 (9 + 2 = 11, 9 + 3 = 12, …).'],
        },
        sub20: {
          title: 'Khám phá / Quan sát mẫu: Tách số / Đếm lùi để trừ qua 10',
          lines: [
            '• Mẫu: 13 − 5 = ?  →  Tách 5 thành 3 và 2.',
            '• Lấy 13 − 3 = 10, rồi lấy 10 − 2 = 8. Vậy 13 − 5 = 8.',
          ],
        },
        sub20_table: {
          title: 'Khám phá / Quan sát mẫu: Quy luật Bảng trừ (qua 10)',
          lines: ['• Trong mỗi hàng bảng trừ (ví dụ 11 − 2 = 9, 11 − 3 = 8, …): số trừ tăng 1 thì hiệu giảm 1.'],
        },
        addsub20: {
          title: 'Khám phá / Quan sát mẫu: Bài toán về thêm, bớt một số đơn vị',
          lines: ['• Thêm vào → dùng phép CỘNG (+).  • Bớt đi / cho đi / bay đi → dùng phép TRỪ (−).'],
        },
        moreless: {
          title: 'Khám phá / Quan sát mẫu: Bài toán về nhiều hơn, ít hơn một số đơn vị',
          lines: ['• Tìm số NHIỀU HƠN → cộng thêm phần hơn.  • Tìm số ÍT HƠN → trừ đi phần kém.'],
        },
      }

      const b1Items = isSub
        ? [h.splitItem(5, 3, 2, 'b'), h.splitItem(6, 2, 4, 'b'), h.splitItem(7, 4, 3, 'a')]
        : profile === 'moreless'
          ? [h.countItem('flower', rng.int(5, 8), 'bông hoa đỏ'), h.countItem('flower', rng.int(9, 12), 'bông hoa vàng')]
          : [h.splitItem(4, 1, 3, 'b'), h.splitItem(5, 2, 3, 'b'), h.splitItem(7, 1, 6, 'a')]

      const tfEs = uniqueArith(rng, spec, 3)
      const tfItems = tfEs.map((e, i) => ({
        text: `${e.a} ${e.op} ${e.b} = ${i === 1 ? e.r + rng.pick([-1, 1]) : e.r}`,
      }))

      return [
        fillWithGuide(
          profile === 'moreless' ? 'Quan sát hình vẽ mẫu rồi đếm số hoa mỗi hàng:' : 'Quan sát mẫu tách số rồi điền số thích hợp vào sơ đồ:',
          guides[profile],
          b1Items,
          'bee',
        ),
        makeMathHouseBlock(rng, 'add20'),
        h.truefalse('Nhận diện nhanh: Đúng ghi Đ, sai ghi S', tfItems),
      ]
    }

    if (goal === 'hd') {
      const eqs = uniqueArith(rng, spec, 6).map((e) => h.eqItem(e))
      const coreOp = isSub ? `− ${rng.pick([6, 7, 8])}` : `+ ${rng.pick([7, 8, 9])}`
      const petals = isSub ? [11, 12, 13, 14, 15, 16] : [3, 4, 5, 6, 7, 8]
      const eW = genArith(rng, { ...spec, mode: 'cross10' })
      const wType = profile === 'moreless' ? (rng.next() > 0.5 ? 'more' : 'less') : eW.op === '+' ? 'add' : 'sub'
      const wa = wType === 'less' ? Math.max(12, eW.a) : eW.a
      const wb = wType === 'less' ? Math.min(eW.b, wa - 3) : eW.b
      return [
        h.fill('Tính nhẩm (Số ?):', eqs),
        makeMathFlowerBlock(rng, coreOp, rng.shuffle(petals), 'Tính nhẩm nhanh quanh Bông hoa phép tính:'),
        h.wordBlock(h.makeWord(wType, { a: wa, b: wb, nm: rng.pick(NAMES), th: rng.pick(THINGS) })),
      ]
    }

    // goal === 'lt'
    return [
      makeChainSafe(rng, profile, spec),
      makeMatchSameValue(rng, spec),
      makeColorByForSpec(rng, spec),
      makeAddPyramidBlock(rng, 3, 9),
    ]
  }

  // 10. Nhóm Phép cộng, phép trừ (có nhớ) trong phạm vi 100 (Bài 20–28, 36, 72)
  if (['add100c_1d', 'add100c', 'sub100c_1d', 'sub100c', 'addsub100c'].includes(profile)) {
    const isSub = profile.startsWith('sub100c')
    const isAdd = profile.startsWith('add100c')
    const twoByOne = profile.endsWith('_1d')
    const spec = { op: isAdd ? ['+'] : isSub ? ['-'] : ['+', '-'], max: 99, mode: 'carry', twoByOne }

    if (goal === 'kp') {
      const sampleE = genArith(rng, spec)
      const guide = isSub
        ? {
          title: 'Khám phá / Quan sát mẫu: Phép trừ có nhớ trong phạm vi 100',
          lines: [
            `• Mẫu: ${sampleE.a} − ${sampleE.b} = ${sampleE.r}. Đặt tính thẳng cột (đơn vị thẳng đơn vị, chục thẳng chục).`,
            '• Hàng đơn vị không trừ được thì mượn 1 chục thành mười mấy để trừ, sau đó nhớ trả 1 vào hàng chục.',
          ],
        }
        : {
          title: 'Khám phá / Quan sát mẫu: Phép cộng có nhớ trong phạm vi 100',
          lines: [
            `• Mẫu: ${sampleE.a} + ${sampleE.b} = ${sampleE.r}. Đặt tính thẳng cột (đơn vị thẳng đơn vị, chục thẳng chục).`,
            '• Cộng từ phải sang trái: Tổng hàng đơn vị từ 10 trở lên thì viết hàng đơn vị, NHỚ 1 sang hàng chục.',
          ],
        }

      const es = uniqueArith(rng, spec, 4)
      const b1Items = es.map((e) => h.eq2Item(
        `${e.a} ${e.op} ${e.b} =`,
        `(nhớ 1 sang hàng chục)`,
        e.r,
      ))
      const tfEs = uniqueArith(rng, spec, 3)
      const tfItems = [
        { text: `${tfEs[0].a} ${tfEs[0].op} ${tfEs[0].b} = ${tfEs[0].r}` },
        { text: `${tfEs[1].a} ${tfEs[1].op} ${tfEs[1].b} = ${Math.max(1, tfEs[1].r + (tfEs[1].op === '+' ? -10 : 10))}` },
        { text: 'Khi đặt tính cộng hoặc trừ, ta luôn viết chữ số hàng đơn vị thẳng cột hàng đơn vị.', v: true },
      ]

      return [
        fillWithGuide('Quan sát mẫu quy tắc nhớ 1 sang hàng chục rồi điền kết quả:', guide, b1Items, 'bee'),
        makeMathHouseBlock(rng, '100'),
        h.truefalse('Nhận diện nhanh: Đúng ghi Đ, sai ghi S', tfItems),
      ]
    }

    if (goal === 'hd') {
      const roundSpec = { op: spec.op, max: 95, mode: 'any' }
      const eqs = uniqueArith(rng, roundSpec, 6).map((e) => h.eqItem(e))
      const verts = uniqueArith(rng, spec, 4).map((e) => ({ a: String(e.a), b: String(e.b), op: e.op }))
      const eW = genArith(rng, spec)
      return [
        h.fill('Tính nhẩm / Tính trực tiếp (Số ?):', eqs),
        h.vertical('Đặt tính rồi tính (có nhớ trong phạm vi 100):', verts),
        h.wordBlock(h.makeWord(eW.op === '+' ? 'add' : 'sub', { a: eW.a, b: eW.b, nm: rng.pick(NAMES), th: rng.pick(THINGS) })),
      ]
    }

    // goal === 'lt'
    return [
      makeChainSafe(rng, profile, spec),
      makeSpotFixForSpec(rng, spec),
      makeBalanceTwoStep(rng, spec),
      makeLogicMcq(rng, profile, spec),
    ]
  }

  // 11. Nhóm Các số đến 1000 & Cộng, trừ trong phạm vi 1000 (Bài 57–64, 66, 71, 75)
  const isNum1000 = profile === 'num1000'
  const isSub1000 = profile.startsWith('sub1000')
  const isCarry1000 = profile.endsWith('c')
  const spec1000 = {
    op: isNum1000 ? ['+', '-'] : isSub1000 ? ['-'] : ['+'],
    max: 999,
    mode: isNum1000 ? 'hundreds' : isCarry1000 ? 'carry' : 'nocarry',
  }

  if (goal === 'kp') {
    const sampleN = rng.int(2, 7) * 100 + rng.int(1, 8) * 10 + rng.int(1, 9)
    const tr = Math.floor(sampleN / 100)
    const ch = Math.floor((sampleN % 100) / 10)
    const dv = sampleN % 10
    const guide = isNum1000
      ? {
        title: 'Khám phá / Quan sát mẫu: Cấu tạo số có ba chữ số (Trăm – Chục – Đơn vị)',
        lines: [
          `• Số ${sampleN} gồm ${tr} trăm, ${ch} chục, ${dv} đơn vị  →  ${sampleN} = ${tr * 100} + ${ch * 10} + ${dv}.`,
          '• 10 chục = 1 trăm (100);  10 trăm = 1 nghìn (1 000).',
        ],
      }
      : {
        title: `Khám phá / Quan sát mẫu: Phép ${isSub1000 ? 'trừ' : 'cộng'} ${isCarry1000 ? '(có nhớ)' : '(không nhớ)'} trong phạm vi 1 000`,
        lines: [
          '• Đặt tính thẳng cột: Trăm thẳng trăm, chục thẳng chục, đơn vị thẳng đơn vị.',
          isCarry1000
            ? '• Thực hiện từ phải sang trái (hàng đơn vị → hàng chục → hàng trăm), nhớ 1 sang hàng liền kề khi cần.'
            : '• Thực hiện lần lượt từ phải sang trái: đơn vị → chục → trăm.',
        ],
      }

    const startH = rng.int(1, 5) * 100
    const b1Items = [
      h.cellsItem([startH, startH + 100, startH + 200, startH + 300, startH + 400], [1, 3], true),
      h.cellsItem([startH + 20, startH + 30, startH + 40, startH + 50, startH + 60], [2, 4], false),
    ]
    const nA = rng.int(2, 8) * 100 + rng.int(1, 8) * 10 + rng.int(1, 9)
    const nB = rng.int(2, 8) * 100 + rng.int(1, 8) * 10 + rng.int(1, 9)
    const b2 = h.fill('Hoàn thành bảng cấu tạo Trăm – Chục – Đơn vị:', [
      h.eq2Item(`Số ${nA} gồm ${Math.floor(nA / 100)} trăm, ${Math.floor((nA % 100) / 10)} chục và`, 'đơn vị', nA % 10),
      h.eq2Item(`Số gồm ${Math.floor(nB / 100)} trăm, ${Math.floor((nB % 100) / 10)} chục, ${nB % 10} đơn vị viết là`, '', nB),
      h.eq2Item(`${Math.floor(nA / 100) * 100} + ${Math.floor((nA % 100) / 10) * 10} + ${nA % 10} =`, '', nA),
      h.eq2Item('10 trăm bằng', '', 1000),
    ])
    const tfE = genArith(rng, spec1000)
    return [
      fillWithGuide('Khám phá tia số tròn trăm & tròn chục trong phạm vi 1 000:', guide, b1Items, 'star'),
      b2,
      h.truefalse('Nhận diện nhanh: Đúng ghi Đ, sai ghi S', [
        { text: `Số ${nA} viết thành tổng là ${Math.floor(nA / 100) * 100} + ${Math.floor((nA % 100) / 10) * 10} + ${nA % 10}.`, v: true },
        { text: 'Số lớn nhất có ba chữ số là 1 000.', v: false },
        { text: `${tfE.a} ${tfE.op} ${tfE.b} = ${tfE.r}` },
      ]),
    ]
  }

  if (goal === 'hd') {
    const mental = uniqueArith(rng, { op: spec1000.op, max: 999, mode: 'hundreds' }, 6).map((e) => h.eqItem(e))
    const n1 = rng.int(2, 8) * 100 + rng.int(1, 8) * 10 + rng.int(1, 9)
    const n2 = rng.int(2, 8) * 100 + rng.int(1, 8) * 10 + rng.int(1, 9)
    const second = isNum1000
      ? h.fill('Viết số có ba chữ số thành tổng các trăm, chục, đơn vị:', [
        h.eq2Item(`${n1} = ${Math.floor(n1 / 100) * 100} +`, `+ ${n1 % 10}`, Math.floor((n1 % 100) / 10) * 10),
        h.eq2Item(`${n2} =`, `+ ${Math.floor((n2 % 100) / 10) * 10} + ${n2 % 10}`, Math.floor(n2 / 100) * 100),
        h.eq2Item(`Số liền trước của ${n1} là`, '', n1 - 1),
        h.eq2Item(`Số liền sau của ${n2} là`, '', n2 + 1),
      ])
      : h.vertical('Đặt tính rồi tính (trong phạm vi 1 000):', uniqueArith(rng, spec1000, 4).map((e) => ({ a: String(e.a), b: String(e.b), op: e.op })))

    const eW = genArith(rng, spec1000)
    return [
      h.fill('Tính nhẩm các số tròn trăm (Số ?):', mental),
      second,
      h.wordBlock(h.makeWord(eW.op === '+' ? 'add' : 'sub', { a: eW.a, b: eW.b, nm: rng.pick(NAMES), th: rng.pick(['quyển sách', 'cây xanh', 'viên gạch', 'bông hoa']) })),
    ]
  }

  // goal === 'lt'
  return [
    makeChainSafe(rng, profile, spec1000),
    isNum1000 ? makeMatchSameValue(rng, spec1000) : makeSpotFixForSpec(rng, spec1000),
    makeBalanceTwoStep(rng, spec1000),
    isNum1000 ? makeMazeForProfile(rng, profile, spec1000) : makeLogicMcq(rng, profile, spec1000),
  ]
}
