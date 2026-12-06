import { readFileAsDataUrl } from './format'

export async function compressImage(file: File, maxSize = 1100, quality = 0.78): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('File harus berupa gambar (JPG, PNG, atau WebP).')
  }
  if (file.size > 5 * 1024 * 1024) {
    throw new Error('Ukuran gambar maksimal 5 MB.')
  }

  const dataUrl = await readFileAsDataUrl(file)
  const image = new Image()
  await new Promise<void>((resolve, reject) => {
    image.onload = () => resolve()
    image.onerror = () => reject(new Error('Gambar tidak dapat dibaca.'))
    image.src = dataUrl
  })

  const scale = Math.min(1, maxSize / Math.max(image.width, image.height))
  if (scale === 1 && file.size < 450 * 1024) return dataUrl

  const canvas = document.createElement('canvas')
  canvas.width = Math.round(image.width * scale)
  canvas.height = Math.round(image.height * scale)
  const context = canvas.getContext('2d')
  if (!context) return dataUrl
  context.fillStyle = '#ffffff'
  context.fillRect(0, 0, canvas.width, canvas.height)
  context.drawImage(image, 0, 0, canvas.width, canvas.height)
  return canvas.toDataURL('image/jpeg', quality)
}

export function buildProofDemo(orderId: string, amount: string, method: 'bank_transfer' | 'qris') {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="720" height="520" viewBox="0 0 720 520">
  <rect width="720" height="520" fill="#EEF1EA"/>
  <rect x="70" y="40" width="580" height="440" rx="24" fill="#fff" stroke="#DDE3D7"/>
  <rect x="70" y="40" width="580" height="90" rx="24" fill="#244B35"/>
  <rect x="70" y="106" width="580" height="24" fill="#244B35"/>
  <text x="110" y="82" font-family="Arial, sans-serif" font-size="22" font-weight="700" fill="#F8F8F4">BUKTI TRANSFER</text>
  <text x="110" y="108" font-family="Arial, sans-serif" font-size="13" fill="#DCE7D6">ReptiMart · Dokumen demo</text>
  <text x="110" y="175" font-family="Arial, sans-serif" font-size="13" fill="#6C756E">Tujuan transfer</text>
  <text x="110" y="200" font-family="Arial, sans-serif" font-size="19" font-weight="700" fill="#252B27">PT ReptiMart Nusantara</text>
  <text x="110" y="225" font-family="Arial, sans-serif" font-size="14" fill="#6C756E">BCA 8830 1229 4501</text>
  <line x1="110" y1="250" x2="610" y2="250" stroke="#E3E6DC" stroke-dasharray="4 5"/>
  <text x="110" y="290" font-family="Arial, sans-serif" font-size="13" fill="#6C756E">Nominal</text>
  <text x="110" y="325" font-family="Arial, sans-serif" font-size="30" font-weight="800" fill="#244B35">${amount}</text>
  <text x="110" y="365" font-family="Arial, sans-serif" font-size="14" fill="#252B27">No. pesanan: ${orderId}</text>
  <text x="110" y="390" font-family="Arial, sans-serif" font-size="14" fill="#252B27">Metode: ${method === 'qris' ? 'QRIS' : 'Transfer Bank BCA'}</text>
  <text x="110" y="415" font-family="Arial, sans-serif" font-size="14" fill="#252B27">Status: Berhasil</text>
  <rect x="110" y="438" width="500" height="24" rx="6" fill="#F0F5F0"/>
  <text x="122" y="455" font-family="Arial, sans-serif" font-size="11" fill="#4F7A5B">Gambar simulasi untuk demo. Tidak untuk transaksi nyata.</text>
</svg>`
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}

export function buildQrisDemo(orderId: string) {
  let seed = 0
  for (const char of orderId) seed = (seed * 31 + char.charCodeAt(0)) & 0xffff
  const cells: string[] = []
  const isFinder = (x: number, y: number) => {
    const zones = [
      [0, 0],
      [17, 0],
      [0, 17],
    ]
    return zones.some(([zx, zy]) => x >= zx && x < zx + 7 && y >= zy && y < zy + 7)
  }
  for (let y = 0; y < 25; y += 1) {
    for (let x = 0; x < 25; x += 1) {
      if (isFinder(x, y)) continue
      seed = (seed * 1103515245 + 12345) & 0x7fffffff
      if (seed % 100 < 42) cells.push(`<rect x="${x}" y="${y}" width="1" height="1" fill="#173526"/>`)
    }
  }
  const finders = [
    [0, 0],
    [17, 0],
    [0, 17],
  ]
    .map(
      ([x, y]) =>
        `<rect x="${x + 0.5}" y="${y + 0.5}" width="6" height="6" rx="1" fill="none" stroke="#173526" stroke-width="1.3"/><rect x="${x + 2}" y="${y + 2}" width="3" height="3" rx="0.5" fill="#173526"/>`,
    )
    .join('')
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="250" height="250" viewBox="0 0 25 25"><rect width="25" height="25" fill="#fff"/>${cells.join('')}${finders}</svg>`
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}
