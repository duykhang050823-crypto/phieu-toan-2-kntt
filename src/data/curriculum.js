// 14 chủ đề – 75 bài (Toán 2, Kết nối tri thức với cuộc sống).
// `kind` chọn dạng bài sinh tự động (xem lib/generate.js).
// Lưu ý: tên bài có thể chỉnh lại cho khớp bản SGK đang dùng.
const L = (no, title, kind) => ({ no, title, kind })

export const TOPICS = [
  { no: 1, vol: 1, title: 'Ôn tập và bổ sung', lessons: [
    L(1, 'Ôn tập các số đến 100', 'num100'), L(2, 'Tia số. Số liền trước, số liền sau', 'numline'),
    L(3, 'Các thành phần của phép cộng, phép trừ', 'addsub100'), L(4, 'Hơn, kém nhau bao nhiêu', 'diff'),
    L(5, 'Ôn tập phép cộng, phép trừ (không nhớ) trong phạm vi 100', 'addsub100'), L(6, 'Em làm được những gì?', 'addsub100'),
  ] },
  { no: 2, vol: 1, title: 'Phép cộng, phép trừ (qua 10) trong phạm vi 20', lessons: [
    L(7, 'Phép cộng (qua 10) trong phạm vi 20', 'add20'), L(8, 'Bảng cộng (qua 10)', 'add20'),
    L(9, 'Bài toán về thêm, bớt một số đơn vị', 'addsub20'), L(10, 'Luyện tập chung', 'add20'),
    L(11, 'Phép trừ (qua 10) trong phạm vi 20', 'sub20'), L(12, 'Bảng trừ (qua 10)', 'sub20'),
    L(13, 'Bài toán về nhiều hơn, ít hơn một số đơn vị', 'moreless'), L(14, 'Luyện tập chung', 'addsub20'),
    L(15, 'Em làm được những gì?', 'addsub20'),
  ] },
  { no: 3, vol: 1, title: 'Làm quen với khối lượng, dung tích', lessons: [
    L(16, 'Ki-lô-gam', 'kg'), L(17, 'Lít', 'lit'), L(18, 'Luyện tập chung', 'kg'), L(19, 'Em làm được những gì?', 'lit'),
  ] },
  { no: 4, vol: 1, title: 'Phép cộng, phép trừ (có nhớ) trong phạm vi 100', lessons: [
    L(20, 'Phép cộng (có nhớ) số có hai chữ số với số có một chữ số', 'add100c'),
    L(21, 'Phép cộng (có nhớ) số có hai chữ số với số có hai chữ số', 'add100c'),
    L(22, 'Luyện tập chung', 'add100c'),
    L(23, 'Phép trừ (có nhớ) số có hai chữ số cho số có một chữ số', 'sub100c'),
    L(24, 'Phép trừ (có nhớ) số có hai chữ số cho số có hai chữ số', 'sub100c'),
    L(25, 'Luyện tập chung', 'sub100c'), L(26, 'Bài toán về thêm, bớt (có nhớ)', 'addsub100c'),
    L(27, 'Luyện tập chung', 'addsub100c'), L(28, 'Em làm được những gì?', 'addsub100c'),
  ] },
  { no: 5, vol: 1, title: 'Làm quen với hình phẳng', lessons: [
    L(29, 'Đường thẳng, đường cong', 'shape2d'), L(30, 'Đường gấp khúc', 'shape2d'),
    L(31, 'Hình tứ giác', 'shape2d'), L(32, 'Luyện tập chung', 'shape2d'),
  ] },
  { no: 6, vol: 1, title: 'Ngày – giờ, giờ – phút, ngày – tháng', lessons: [
    L(33, 'Ngày, giờ', 'time'), L(34, 'Giờ, phút', 'time'), L(35, 'Ngày, tháng', 'time'), L(36, 'Ôn tập học kì 1', 'addsub100c'),
  ] },
  { no: 7, vol: 2, title: 'Phép nhân, phép chia', lessons: [
    L(37, 'Phép nhân', 'mul2'), L(38, 'Thừa số, tích', 'mul2'), L(39, 'Bảng nhân 2', 'mul2'), L(40, 'Bảng nhân 5', 'mul5'),
    L(41, 'Phép chia', 'div2'), L(42, 'Số bị chia, số chia, thương', 'div2'), L(43, 'Bảng chia 2', 'div2'),
    L(44, 'Bảng chia 5', 'div5'), L(45, 'Luyện tập chung', 'mul5'),
  ] },
  { no: 8, vol: 2, title: 'Làm quen với hình khối', lessons: [
    L(46, 'Khối trụ, khối cầu', 'solid'), L(47, 'Khối hộp chữ nhật, khối lập phương', 'solid'), L(48, 'Luyện tập chung', 'solid'),
  ] },
  { no: 9, vol: 2, title: 'Bảng nhân, bảng chia 3 và 4', lessons: [
    L(49, 'Bảng nhân 3', 'mul3'), L(50, 'Bảng nhân 4', 'mul4'), L(51, 'Bảng chia 3', 'div3'), L(52, 'Bảng chia 4', 'div4'),
  ] },
  { no: 10, vol: 2, title: 'Đơn vị đo độ dài', lessons: [
    L(53, 'Đề-xi-mét', 'dm'), L(54, 'Mét', 'm'), L(55, 'Ki-lô-mét', 'km'), L(56, 'Luyện tập chung', 'dm'),
  ] },
  { no: 11, vol: 2, title: 'Các số đến 1000', lessons: [
    L(57, 'Đơn vị, chục, trăm, nghìn', 'num1000'), L(58, 'Các số có ba chữ số', 'num1000'),
  ] },
  { no: 12, vol: 2, title: 'Phép cộng, phép trừ trong phạm vi 1000', lessons: [
    L(59, 'Phép cộng trong phạm vi 1000', 'add1000'), L(60, 'Phép cộng (có nhớ) trong phạm vi 1000', 'add1000c'),
    L(61, 'Luyện tập chung', 'add1000'), L(62, 'Phép trừ trong phạm vi 1000', 'sub1000'),
    L(63, 'Phép trừ (có nhớ) trong phạm vi 1000', 'sub1000c'), L(64, 'Luyện tập chung', 'sub1000'),
    L(65, 'Tiền Việt Nam', 'add1000'), L(66, 'Em làm được những gì?', 'add1000'),
  ] },
  { no: 13, vol: 2, title: 'Thu thập, phân loại, kiểm đếm; biểu đồ tranh', lessons: [
    L(67, 'Thu thập, phân loại, kiểm đếm', 'stats'), L(68, 'Biểu đồ tranh', 'stats'),
    L(69, 'Chắc chắn, có thể, không thể', 'stats'), L(70, 'Luyện tập chung', 'stats'),
  ] },
  { no: 14, vol: 2, title: 'Ôn tập cuối năm', lessons: [
    L(71, 'Ôn tập các số trong phạm vi 1000', 'num1000'), L(72, 'Ôn tập phép cộng, phép trừ', 'addsub100c'),
    L(73, 'Ôn tập phép nhân, phép chia', 'mul5'), L(74, 'Ôn tập hình học và đo lường', 'dm'), L(75, 'Ôn tập chung', 'add1000'),
  ] },
]

export const LESSONS = TOPICS.flatMap((t) => t.lessons.map((l) => ({ ...l, topic: t.no, vol: t.vol, topicTitle: t.title })))
export const lessonByNo = (no) => LESSONS.find((l) => l.no === no) || LESSONS[0]

export const GOALS = [
  { id: 'kp', label: 'Khám phá' },
  { id: 'hd', label: 'Hoạt động' },
  { id: 'lt', label: 'Luyện tập' },
]
