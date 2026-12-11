import { toPng } from 'html-to-image'

// Xuất ảnh PNG siêu nét (3x pixelRatio) theo đúng danh sách trang đã chọn,
// tự động bật trạng thái xuất sạch (.export-clean) để loại bỏ 100% viền khung thiết kế & nút phụ trợ.
export async function exportPagesToPng(pageItems, lessonNo) {
  const normalized = (pageItems || [])
    .map((item, idx) => (item && item.el ? { el: item.el, pageNo: item.pageNo ?? idx + 1 } : { el: item, pageNo: idx + 1 }))
    .filter((item) => Boolean(item.el))
  if (!normalized.length) throw new Error('Không tìm thấy trang phiếu để xuất ảnh.')

  const filter = (node) => {
    if (!node || node.nodeType !== 1) return true
    if (node.classList?.contains('no-print')) return false
    if (node.classList?.contains('icon-ghost')) return false
    if (node.getAttribute?.('data-html2canvas-ignore') === 'true') return false
    return true
  }

  for (let i = 0; i < normalized.length; i++) {
    const { el, pageNo } = normalized[i]
    el.classList.add('export-clean')
    try {
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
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
    } finally {
      el.classList.remove('export-clean')
    }
    if (normalized.length > 1) await new Promise((r) => setTimeout(r, 250))
  }
}
