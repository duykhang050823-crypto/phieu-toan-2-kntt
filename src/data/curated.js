// Dữ liệu mẫu bám sát SGK Toán 2 KNTT cho 5 bài tiêu biểu (mỗi bài có 3 mục tiêu).
import { fill, vertical, compare, truefalse, match, wordBlock, makeWord, eqItem, eq2Item, cellsItem, splitItem, countItem, groupsItem, solidMatch } from '../lib/generate'

const E = (a, op, b, unit) => eqItem({ a, b, op, r: op === '+' ? a + b : op === '−' ? a - b : op === '×' ? a * b : a / b }, unit)
const pick = (goal, o) => o[goal] || o.lt
const byGoal = (kp, hd, lt) => (goal) => ({ kp, hd, lt }[goal] || lt)()

export const CURATED = {
  /* Bài 7 – Phép cộng (qua 10) trong phạm vi 20 */
  7: byGoal(
    () => [
      fill('Tách số rồi cộng (Số ?)', [splitItem(4, 1, 3, 'b'), splitItem(5, 1, 4, 'b'), splitItem(6, 1, 5, 'a')], 'bee'),
      fill('Tính nhẩm: 9 + 4 = 9 + 1 + 3 = 10 + 3 = 13', [E(9, '+', 4), E(9, '+', 5), E(8, '+', 3), E(8, '+', 6)]),
      wordBlock(makeWord('add', { a: 9, b: 4, nm: 'Lan', th: 'bông hoa' })),
    ],
    () => [
      fill('Số ?', [E(9, '+', 2), E(9, '+', 6), E(8, '+', 5), E(8, '+', 7), E(7, '+', 4), E(7, '+', 8)]),
      match('Nối phép tính với kết quả đúng (mèo tìm cá, ong tìm hoa, thỏ tìm cà rốt)',
        [{ icon: 'cat', label: '9 + 4' }, { icon: 'bee', label: '8 + 6' }, { icon: 'rabbit', label: '7 + 5' }],
        [{ icon: 'carrot', label: '12' }, { icon: 'fish', label: '13' }, { icon: 'flower', label: '14' }], [1, 2, 0]),
      compare('Điền dấu >, <, = vào chỗ chấm', [{ l: '9 + 5', r: '13' }, { l: '8 + 4', r: '12' }, { l: '7 + 6', r: '8 + 4' }, { l: '6 + 9', r: '16' }]),
    ],
    () => [
      fill('Số ?', [E(9, '+', 3), E(9, '+', 7), E(8, '+', 5), E(8, '+', 9), E(7, '+', 6), E(6, '+', 8)]),
      compare('Điền dấu >, <, = vào chỗ chấm', [{ l: '8 + 5', r: '14' }, { l: '9 + 6', r: '15' }, { l: '7 + 7', r: '13' }, { l: '6 + 9', r: '8 + 7' }]),
      truefalse('Đúng ghi Đ, sai ghi S', [{ text: '9 + 4 = 13' }, { text: '8 + 7 = 14' }, { text: '6 + 6 = 12' }]),
      wordBlock(makeWord('add', { a: 8, b: 6, nm: 'Nam', th: 'viên bi' })),
    ],
  ),

  /* Bài 13 – Bài toán về nhiều hơn, ít hơn */
  13: byGoal(
    () => [
      fill('Đếm số hoa rồi viết số vào ô trống', [countItem('flower', 7, 'bông hoa đỏ'), countItem('flower', 10, 'bông hoa vàng (nhiều hơn 3 bông)')], 'flower'),
      wordBlock(makeWord('more', { a: 7, b: 3, nm: 'Hà', th: 'bông hoa' })),
    ],
    () => [
      fill('Số ?', [E(7, '+', 3), E(12, '−', 4), E(9, '+', 5), E(15, '−', 6)]),
      match('Nối bài toán với phép tính đúng',
        [{ icon: 'bee', label: 'Nhiều hơn 3: 8 + 3' }, { icon: 'rabbit', label: 'Ít hơn 3: 8 − 3' }, { icon: 'cat', label: 'Nhiều hơn 5: 8 + 5' }],
        [{ icon: null, label: '5' }, { icon: null, label: '11' }, { icon: null, label: '13' }], [1, 0, 2]),
      wordBlock(makeWord('less', { a: 12, b: 4, nm: 'An', th: 'con gà' })),
    ],
    () => [
      wordBlock(makeWord('more', { a: 8, b: 5, nm: 'Mai', th: 'cây' })),
      wordBlock(makeWord('less', { a: 15, b: 6, nm: 'Bình', th: 'quả cam' })),
      compare('Điền dấu >, <, = vào chỗ chấm', [{ l: '7 + 4', r: '12' }, { l: '15 − 6', r: '9' }, { l: '8 + 5', r: '15 − 3' }]),
    ],
  ),

  /* Bài 37 – Phép nhân */
  37: byGoal(
    () => [
      fill('Quan sát hình rồi viết số vào ô trống', [groupsItem('apple', 2, 3), groupsItem('carrot', 5, 2)], 'rabbit'),
      fill('Viết phép nhân', [eq2Item('2 + 2 + 2 + 2 = 8, ta có 2 ×', '= 8', 4), eq2Item('5 + 5 + 5 = 15, ta có 5 ×', '= 15', 3)]),
    ],
    () => [
      fill('Số ?', [E(2, '×', 1), E(2, '×', 3), E(2, '×', 5), E(5, '×', 2), E(5, '×', 4), E(5, '×', 6)]),
      match('Nối phép nhân với kết quả đúng (mèo tìm cá, ong tìm hoa, thỏ tìm cà rốt)',
        [{ icon: 'cat', label: '2 × 4' }, { icon: 'bee', label: '5 × 3' }, { icon: 'rabbit', label: '2 × 6' }],
        [{ icon: 'carrot', label: '15' }, { icon: 'fish', label: '12' }, { icon: 'flower', label: '8' }], [2, 0, 1]),
      compare('Điền dấu >, <, = vào chỗ chấm', [{ l: '2 × 5', r: '10' }, { l: '5 × 3', r: '12' }, { l: '2 × 4', r: '5 × 2' }]),
    ],
    () => [
      fill('Số ?', [E(2, '×', 2), E(2, '×', 7), E(2, '×', 9), E(5, '×', 5), E(5, '×', 7), E(5, '×', 10)]),
      fill('Đếm cách 2 rồi viết số', [cellsItem([2, 4, 6, 8, 10, 12], [2, 4], false)]),
      compare('Điền dấu >, <, = vào chỗ chấm', [{ l: '2 × 6', r: '10' }, { l: '5 × 4', r: '20' }, { l: '2 × 9', r: '5 × 3' }]),
      wordBlock(makeWord('mul', { a: 5, b: 4, nm: 'Lan', th: 'quả cam' })),
    ],
  ),

  /* Bài 46 – Khối trụ, khối cầu */
  46: byGoal(
    () => [
      match('Nối mỗi hình với tên gọi đúng', [{ icon: 'cylinder', label: '' }, { icon: 'sphere', label: '' }], [{ icon: null, label: 'khối cầu' }, { icon: null, label: 'khối trụ' }], [1, 0]),
      fill('Đếm rồi viết số vào ô trống', [countItem('cylinder', 3, 'khối trụ'), countItem('sphere', 4, 'khối cầu')]),
    ],
    () => [
      solidMatch(),
      fill('Đếm rồi viết số vào ô trống', [countItem('cylinder', 5, 'khối trụ'), countItem('sphere', 2, 'khối cầu'), countItem('cube', 3, 'khối lập phương')]),
      truefalse('Đúng ghi Đ, sai ghi S', [{ text: 'Quả bóng có dạng khối cầu.', v: true }, { text: 'Lon nước ngọt có dạng khối cầu.', v: false }, { text: 'Hộp sữa tròn có dạng khối trụ.', v: true }]),
    ],
    () => [
      fill('Đếm rồi viết số vào ô trống', [countItem('cylinder', 4, 'khối trụ'), countItem('sphere', 6, 'khối cầu')]),
      truefalse('Đúng ghi Đ, sai ghi S', [{ text: 'Quả bóng có dạng khối cầu.', v: true }, { text: 'Cái trống tròn có dạng khối cầu.', v: false }, { text: 'Cái cốc tròn có dạng khối trụ.', v: true }]),
      wordBlock(makeWord('add', { a: 4, b: 6, nm: 'Nam', th: 'khối' })),
    ],
  ),

  /* Bài 59 – Phép cộng trong phạm vi 1000 */
  59: byGoal(
    () => [
      fill('Viết số thích hợp vào ô trống', [cellsItem([100, 200, 300, 400, 500], [1, 3], true), cellsItem([230, 240, 250, 260, 270], [2, 4], false)]),
      vertical('Đặt tính rồi tính', [{ a: '235', b: '142', op: '+' }, { a: '324', b: '215', op: '+' }]),
    ],
    () => [
      fill('Số ?', [E(300, '+', 400), E(250, '+', 30), E(120, '+', 5), E(600, '+', 200)]),
      match('Nối phép tính với kết quả đúng (mèo tìm cá, ong tìm hoa, thỏ tìm cà rốt)',
        [{ icon: 'cat', label: '300 + 400' }, { icon: 'bee', label: '250 + 30' }, { icon: 'rabbit', label: '120 + 5' }],
        [{ icon: 'flower', label: '125' }, { icon: 'fish', label: '700' }, { icon: 'carrot', label: '280' }], [1, 2, 0]),
      vertical('Đặt tính rồi tính', [{ a: '413', b: '256', op: '+' }, { a: '528', b: '341', op: '+' }]),
    ],
    () => [
      vertical('Đặt tính rồi tính', [{ a: '235', b: '142', op: '+' }, { a: '324', b: '215', op: '+' }, { a: '461', b: '328', op: '+' }, { a: '507', b: '281', op: '+' }]),
      compare('Điền dấu >, <, = vào chỗ chấm', [{ l: '300 + 200', r: '500' }, { l: '234 + 145', r: '400' }, { l: '150 + 320', r: '320 + 150' }]),
      wordBlock(makeWord('add', { a: 325, b: 143, nm: 'Hoa', th: 'quyển sách' })),
    ],
  ),
}
