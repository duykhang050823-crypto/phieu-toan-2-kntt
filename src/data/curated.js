// Dữ liệu mẫu bám sát SGK Toán 2 KNTT cho 5 bài tiêu biểu (phân hóa rạch ròi 3 mục tiêu: Khám phá | Hoạt động | Luyện tập).
import {
  uid, fill, vertical, truefalse, match, wordBlock, makeWord,
  eqItem, eq2Item, cellsItem, splitItem, countItem, groupsItem, solidMatch,
  chainBlock, mazeBlock, colorByBlock, spotFixBlock, mcqBlock,
} from '../lib/generate'

const E = (a, op, b, unit) => eqItem({ a, b, op, r: op === '+' ? a + b : op === '−' ? a - b : op === '×' ? a * b : a / b }, unit)
const byGoal = (kp, hd, lt) => (goal) => ({ kp, hd, lt }[goal] || lt)()
const raw = (type, prompt, extra) => ({ id: uid(), type, prompt, icon: null, style: {}, ...extra })

export const CURATED = {
  /* Bài 7 – Phép cộng (qua 10) trong phạm vi 20 */
  7: byGoal(
    // KHÁM PHÁ: Khung mẫu tách số + Ngôi nhà tách gộp + Nhận diện nhanh Đ/S
    () => [
      {
        ...fill('Quan sát mẫu tách số để cộng qua 10 rồi điền số vào sơ đồ:', [splitItem(4, 1, 3, 'b'), splitItem(5, 2, 3, 'b'), splitItem(6, 1, 5, 'a')], 'bee'),
        guide: {
          title: 'Khám phá / Quan sát mẫu: Tách số để cộng qua 10',
          lines: [
            '• Mẫu: 9 + 4 = ?  →  Tách 4 thành 1 và 3.',
            '• Gộp 9 + 1 = 10, rồi lấy 10 + 3 = 13. Vậy 9 + 4 = 13.',
          ],
        },
      },
      raw('mathHouse', 'Điền số thích hợp vào các ô cửa sổ của Ngôi nhà tách – gộp:', {
        icon: 'barn',
        houses: [
          { total: 13, rows: [{ left: '9', right: '', blank: 'right' }, { left: '', right: '5', blank: 'left' }, { left: '7', right: '', blank: 'right' }] },
          { total: 15, rows: [{ left: '8', right: '', blank: 'right' }, { left: '', right: '6', blank: 'left' }, { left: '9', right: '', blank: 'right' }] },
        ],
      }),
      truefalse('Nhận diện nhanh: Đúng ghi Đ, sai ghi S', [
        { text: '9 + 4 = 13' },
        { text: '8 + 7 = 14' },
        { text: '7 + 5 = 12' },
      ]),
    ],
    // HOẠT ĐỘNG: Tính nhẩm chuẩn mực + Bông hoa phép tính + Bài toán lời văn 1 bước
    () => [
      fill('Tính nhẩm (Số ?):', [E(9, '+', 2), E(9, '+', 6), E(8, '+', 5), E(8, '+', 7), E(7, '+', 4), E(6, '+', 8)]),
      raw('mathFlower', 'Tính nhẩm nhanh rồi viết kết quả vào ô trống quanh bông hoa:', {
        icon: 'flower',
        coreOp: '+ 9',
        petals: ['2', '4', '5', '6', '7', '8'],
      }),
      wordBlock(makeWord('add', { a: 9, b: 5, nm: 'Lan', th: 'bông hoa' })),
    ],
    // LUYỆN TẬP: Chuỗi phép tính đoàn tàu + Nối cặp cùng kết quả + Tô màu kết quả + Tháp số 3 tầng
    () => [
      chainBlock('train', '8', [{ op: '+ 6' }, { op: '− 5' }, { op: '+ 7' }], 'Tính nhẩm theo đoàn tàu phép tính 2–3 bước rồi điền số:'),
      match('Nối phép tính với kết quả đúng (mèo tìm cá, ong tìm hoa, thỏ tìm cà rốt):',
        [{ icon: 'cat', label: '9 + 4' }, { icon: 'bee', label: '8 + 6' }, { icon: 'rabbit', label: '7 + 5' }],
        [{ icon: 'carrot', label: '12' }, { icon: 'fish', label: '13' }, { icon: 'flower', label: '14' }], [1, 2, 0]),
      colorByBlock({
        prompt: 'Trò chơi tô màu theo kết quả phép tính:',
        shape: 'apple',
        threshold: 14,
        hiColor: 'đỏ',
        loColor: 'xanh',
        items: [{ expr: '9 + 8' }, { expr: '7 + 5' }, { expr: '8 + 9' }, { expr: '6 + 7' }, { expr: '9 + 6' }, { expr: '8 + 4' }],
      }),
      raw('addPyramid', 'Góc Thử thách – Tháp số 3 tầng (số ô trên bằng tổng 2 số ngay bên dưới):', {
        icon: 'cube',
        pyramids: [
          { base: [5, 4, 3], hide: [3, 4, 5] },
          { base: [6, 3, 5], hide: [3, 4, 5] },
        ],
      }),
    ],
  ),

  /* Bài 13 – Bài toán về nhiều hơn, ít hơn */
  13: byGoal(
    () => [
      {
        ...fill('Quan sát mẫu rồi đếm số hoa ở mỗi hàng:', [countItem('flower', 7, 'bông hoa đỏ'), countItem('flower', 10, 'bông hoa vàng (nhiều hơn 3 bông)')], 'flower'),
        guide: {
          title: 'Khám phá / Quan sát mẫu: Nhiều hơn, ít hơn một số đơn vị',
          lines: [
            '• Tìm số NHIỀU HƠN ta lấy số đã biết CỘNG thêm phần nhiều hơn (7 + 3 = 10).',
            '• Tìm số ÍT HƠN ta lấy số đã biết TRỪ đi phần ít hơn (10 − 3 = 7).',
          ],
        },
      },
      raw('mathHouse', 'Điền số vào Ngôi nhà tách – gộp để ôn quan hệ cộng, trừ:', {
        icon: 'barn',
        houses: [
          { total: 12, rows: [{ left: '7', right: '', blank: 'right' }, { left: '', right: '4', blank: 'left' }, { left: '9', right: '', blank: 'right' }] },
          { total: 16, rows: [{ left: '9', right: '', blank: 'right' }, { left: '', right: '8', blank: 'left' }, { left: '7', right: '', blank: 'right' }] },
        ],
      }),
      truefalse('Nhận diện nhanh: Đúng ghi Đ, sai ghi S', [
        { text: 'Số nhiều hơn 8 là 5 đơn vị là 13.', v: true },
        { text: 'Số ít hơn 14 là 6 đơn vị là 9.', v: false },
        { text: '12 nhiều hơn 7 là 5 đơn vị.', v: true },
      ]),
    ],
    () => [
      fill('Tính nhẩm (Số ?):', [E(7, '+', 5), E(14, '−', 6), E(8, '+', 6), E(15, '−', 7), E(9, '+', 4), E(13, '−', 5)]),
      raw('mathFlower', 'Tính nhẩm nhanh quanh Bông hoa phép tính:', {
        icon: 'flower',
        coreOp: '− 6',
        petals: ['11', '12', '13', '14', '15', '16'],
      }),
      wordBlock(makeWord('more', { a: 8, b: 5, nm: 'Hà', th: 'bông hoa' })),
    ],
    () => [
      chainBlock('caterpillar', '9', [{ op: '+ 6' }, { op: '− 7' }, { op: '+ 5' }], 'Tính theo chuỗi con sâu nhiều chặng rồi điền số:'),
      match('Nối bài toán với kết quả đúng:',
        [{ icon: 'bee', label: '8 + 5' }, { icon: 'rabbit', label: '14 − 6' }, { icon: 'cat', label: '9 + 7' }],
        [{ icon: 'carrot', label: '8' }, { icon: 'flower', label: '13' }, { icon: 'fish', label: '16' }], [1, 0, 2]),
      raw('balanceCompare', 'Tính hai vế rồi điền dấu >, <, = vào hình tròn ở trụ cân:', {
        icon: 'apple',
        items: [
          { left: '8 + 6 − 5', right: '9', unit: '' },
          { left: '15 − 7 + 4', right: '11', unit: '' },
        ],
      }),
      wordBlock(makeWord('less', { a: 15, b: 6, nm: 'Bình', th: 'quả cam' })),
    ],
  ),

  /* Bài 37 – Phép nhân */
  37: byGoal(
    () => [
      {
        ...fill('Quan sát hình mẫu rồi viết phép cộng và phép nhân tương ứng:', [groupsItem('apple', 2, 3), groupsItem('carrot', 5, 2)], 'rabbit'),
        guide: {
          title: 'Khám phá / Quan sát mẫu: Phép nhân từ tổng các số hạng bằng nhau',
          lines: [
            '• Mỗi đĩa có 2 quả táo, có 3 đĩa như vậy: 2 + 2 + 2 = 6.',
            '• 2 được lấy 3 lần, ta viết gọn thành phép nhân: 2 × 3 = 6 (đọc là: hai nhân ba bằng sáu).',
          ],
        },
      },
      fill('Hoàn thành dãy đếm cách 2 và đếm cách 5:', [
        cellsItem([2, 4, 6, 8, 10, 12], [1, 3, 5], true),
        cellsItem([5, 10, 15, 20, 25, 30], [2, 4], false),
      ]),
      truefalse('Nhận diện nhanh: Đúng ghi Đ, sai ghi S', [
        { text: '2 + 2 + 2 + 2 = 2 × 4', v: true },
        { text: '5 + 5 + 5 = 5 × 4', v: false },
        { text: 'Trong phép nhân 2 × 5 = 10, tổng tương ứng có 5 số hạng bằng 2.', v: true },
      ]),
    ],
    () => [
      raw('mathFlower', 'Tính nhẩm nhanh theo Bông hoa bảng nhân 2:', {
        icon: 'flower',
        coreOp: '× 2',
        petals: ['2', '3', '5', '6', '8', '9'],
      }),
      fill('Tính nhẩm kèm đơn vị đo:', [E(2, '×', 3, 'kg'), E(2, '×', 6, 'kg'), E(5, '×', 2, 'l'), E(5, '×', 4, 'l'), E(2, '×', 8, 'cm'), E(5, '×', 6, 'dm')]),
      wordBlock(makeWord('mul', { a: 5, b: 4, nm: 'Lan', th: 'quả cam' })),
    ],
    () => [
      chainBlock('train', '4', [{ op: '× 2' }, { op: '+ 7' }, { op: '− 5' }], 'Tính theo chuỗi mũi tên nhân – cộng – trừ:'),
      match('Nối phép nhân với kết quả đúng (mèo tìm cá, ong tìm hoa, thỏ tìm cà rốt):',
        [{ icon: 'cat', label: '2 × 4' }, { icon: 'bee', label: '5 × 3' }, { icon: 'rabbit', label: '2 × 6' }],
        [{ icon: 'carrot', label: '15' }, { icon: 'fish', label: '12' }, { icon: 'flower', label: '8' }], [2, 0, 1]),
      colorByBlock({
        prompt: 'Trò chơi tô màu theo kết quả phép nhân:',
        shape: 'flower',
        threshold: 10,
        hiColor: 'đỏ',
        loColor: 'xanh',
        items: [{ expr: '2 × 3' }, { expr: '2 × 7' }, { expr: '5 × 3' }, { expr: '2 × 4' }, { expr: '5 × 4' }, { expr: '2 × 2' }],
      }),
      mazeBlock({
        prompt: 'Mê cung thử thách: Tô màu đường đi qua các số là kết quả trong bảng nhân 2',
        mazeTheme: 'bee',
        size: 3,
        cells: ['4', '6', '9', '7', '12', '14', '5', '11', '18'],
        path: [0, 1, 4, 5, 8],
      }),
    ],
  ),

  /* Bài 46 – Khối trụ, khối cầu */
  46: byGoal(
    () => [
      {
        ...fill('Quan sát mẫu rồi đếm số hình khối ở mỗi hàng:', [countItem('cylinder', 3, 'khối trụ'), countItem('sphere', 4, 'khối cầu')], 'cube'),
        guide: {
          title: 'Khám phá / Quan sát mẫu: Khối trụ và Khối cầu',
          lines: [
            '• Khối cầu (quả bóng, viên bi) tròn đều và lăn được về mọi hướng.',
            '• Khối trụ (lon sữa, cái trống) có 2 mặt đáy hình tròn bằng nhau và lăn được khi đặt nằm ngang.',
          ],
        },
      },
      truefalse('Nhận diện nhanh: Đúng ghi Đ, sai ghi S', [
        { text: 'Quả bóng đá có dạng khối cầu.', v: true },
        { text: 'Lon sữa bò hình tròn có dạng khối cầu.', v: false },
        { text: 'Cái trống tròn ở trường có dạng khối trụ.', v: true },
      ]),
      mcqBlock({
        prompt: 'Khoanh tròn vào chữ đặt trước đáp án đúng:',
        shape: 'cloud',
        question: 'Đồ vật nào dưới đây có dạng KHỐI CẦU?',
        options: [
          { key: 'A', text: 'Quả bóng bàn' },
          { key: 'B', text: 'Lon nước ngọt' },
          { key: 'C', text: 'Viên xúc xắc' },
          { key: 'D', text: 'Hộp bút chữ nhật' },
        ],
        correct: 0,
      }),
    ],
    () => [
      solidMatch(),
      fill('Điền số hình khối thích hợp vào ô trống:', [
        eq2Item('5 khối trụ + 4 khối cầu =', 'khối', 9),
        eq2Item('Có 12 khối gỗ, trong đó có 5 khối cầu, còn lại', 'khối trụ', 7),
        eq2Item('3 hộp sữa tròn và 2 cái trống đều có dạng khối trụ. Tổng có', 'khối trụ', 5),
        eq2Item('6 quả bóng và 3 viên bi đều có dạng khối cầu. Tổng có', 'khối cầu', 9),
      ]),
      wordBlock(makeWord('add', { a: 6, b: 5, nm: 'Nam', th: 'khối gỗ' })),
    ],
    () => [
      raw('pictoChart', 'Kiểm đếm các hình khối lắp ghép mô hình Rô-bốt rồi trả lời:', {
        icon: 'robot',
        cols: [
          { icon: 'cylinder', label: 'Khối trụ', count: 6 },
          { icon: 'sphere', label: 'Khối cầu', count: 3 },
          { icon: 'cube', label: 'Lập phương', count: 8 },
          { icon: 'box', label: 'Hộp CN', count: 4 },
        ],
      }),
      raw('balanceCompare', 'So sánh tổng số hình khối giữa hai nhóm (điền dấu >, <, =):', {
        items: [
          { left: '6 + 3', right: '8 + 4', unit: '' },
          { left: '6 + 4', right: '8 + 2', unit: '' },
        ],
      }),
      mazeBlock({
        prompt: 'Mê cung thử thách: Giúp Rô-bốt đi qua các ô có số tròn chục về nhà',
        mazeTheme: 'mouse',
        size: 3,
        cells: ['10', '20', '17', '25', '30', '40', '14', '33', '50'],
        path: [0, 1, 4, 5, 8],
      }),
      mcqBlock({
        prompt: 'Góc Thử thách – Đố em hình khối:',
        shape: 'star',
        question: 'Hình khối nào có thể lăn được về MỌI hướng?',
        options: [
          { key: 'A', text: 'Khối lập phương' },
          { key: 'B', text: 'Khối cầu' },
          { key: 'C', text: 'Khối hộp chữ nhật' },
          { key: 'D', text: 'Hình tứ giác' },
        ],
        correct: 1,
      }),
    ],
  ),

  /* Bài 59 – Phép cộng trong phạm vi 1000 */
  59: byGoal(
    () => [
      {
        ...fill('Khám phá tia số tròn trăm và dãy số tròn chục trong phạm vi 1 000:', [
          cellsItem([100, 200, 300, 400, 500], [1, 3], true),
          cellsItem([230, 240, 250, 260, 270], [2, 4], false),
        ], 'star'),
        guide: {
          title: 'Khám phá / Quan sát mẫu: Phép cộng không nhớ trong phạm vi 1 000',
          lines: [
            '• Đặt tính thẳng cột: Trăm thẳng trăm, chục thẳng chục, đơn vị thẳng đơn vị.',
            '• Cộng lần lượt từ phải sang trái (Ví dụ: 235 + 142 = 377).',
          ],
        },
      },
      fill('Hoàn thành bảng cấu tạo Trăm – Chục – Đơn vị:', [
        eq2Item('Số 345 gồm 3 trăm, 4 chục và', 'đơn vị', 5),
        eq2Item('Số gồm 5 trăm, 2 chục, 8 đơn vị viết là', '', 528),
        eq2Item('400 + 60 + 2 =', '', 462),
        eq2Item('10 trăm bằng', '', 1000),
      ]),
      truefalse('Nhận diện nhanh: Đúng ghi Đ, sai ghi S', [
        { text: '235 + 142 = 377' },
        { text: '300 + 500 = 900' },
        { text: 'Khi đặt tính cộng số có ba chữ số, ta cộng từ hàng đơn vị trước.', v: true },
      ]),
    ],
    () => [
      fill('Tính nhẩm các số tròn trăm (Số ?):', [E(300, '+', 400), E(200, '+', 500), E(600, '+', 200), E(400, '+', 500), E(100, '+', 700), E(300, '+', 600)]),
      vertical('Đặt tính rồi tính (trong phạm vi 1 000):', [
        { a: '235', b: '142', op: '+' },
        { a: '324', b: '215', op: '+' },
        { a: '461', b: '328', op: '+' },
        { a: '507', b: '281', op: '+' },
      ]),
      wordBlock(makeWord('add', { a: 325, b: 143, nm: 'Hoa', th: 'quyển sách' })),
    ],
    () => [
      chainBlock('train', '210', [{ op: '+ 150' }, { op: '− 120' }, { op: '+ 300' }], 'Tính chuỗi phép tính nhiều chặng trong phạm vi 1 000:'),
      spotFixBlock({
        prompt: 'Giúp Rô-bốt tìm lỗi sai: Khoanh Đ/S rồi đặt tính lại phép tính sai cho đúng',
        items: [
          { a: '324', b: '153', op: '+', shown: '467', misaligned: false },
          { a: '412', b: '35', op: '+', shown: '762', misaligned: true },
          { a: '245', b: '134', op: '+', shown: '379', misaligned: false },
        ],
      }),
      raw('balanceCompare', 'Tính giá trị hai vế rồi điền dấu >, <, = vào trụ cân:', {
        items: [
          { left: '300 + 250 − 100', right: '450', unit: '' },
          { left: '420 + 130 − 200', right: '380', unit: '' },
        ],
      }),
      mcqBlock({
        prompt: 'Góc Thử thách – Lập số từ 3 thẻ chữ số:',
        shape: 'star',
        question: 'Từ 3 thẻ chữ số [3], [7], [2], số có ba chữ số LỚN NHẤT lập được là:',
        options: [
          { key: 'A', text: '723' },
          { key: 'B', text: '732' },
          { key: 'C', text: '372' },
          { key: 'D', text: '237' },
        ],
        correct: 1,
      }),
    ],
  ),
}
