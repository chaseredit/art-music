// Shartnomani PDF qilib yuklab olish. Kutubxonalar faqat kerak bo'lganda yuklanadi.
// Element nusxasi ekrandan tashqarida A4 kengligida chiziladi (scroll ichidagi qismi ham kiradi).
export async function downloadContractPdf(element, fileName) {
  const [{ default: html2canvas }, { jsPDF }] = await Promise.all([import('html2canvas'), import('jspdf')])

  const holder = document.createElement('div')
  holder.style.cssText = 'position:fixed;left:-10000px;top:0;width:794px;padding:48px 56px;background:#fff;'
  const clone = element.cloneNode(true)
  clone.classList.add('contract-print')
  holder.appendChild(clone)
  document.body.appendChild(holder)

  try {
    const canvas = await html2canvas(holder, { scale: 2, backgroundColor: '#ffffff', useCORS: true })
    const pdf = new jsPDF({ unit: 'mm', format: 'a4' })
    const pageW = 210
    const pageH = 297
    const sliceH = Math.floor((canvas.width * pageH) / pageW) // bir sahifaga sig'adigan piksel balandligi

    for (let y = 0, page = 0; y < canvas.height; y += sliceH, page++) {
      const part = document.createElement('canvas')
      part.width = canvas.width
      part.height = Math.min(sliceH, canvas.height - y)
      part.getContext('2d').drawImage(canvas, 0, y, canvas.width, part.height, 0, 0, canvas.width, part.height)
      if (page > 0) pdf.addPage()
      pdf.addImage(part.toDataURL('image/jpeg', 0.92), 'JPEG', 0, 0, pageW, (part.height * pageW) / canvas.width)
    }
    pdf.save(fileName)
  } finally {
    holder.remove()
  }
}
