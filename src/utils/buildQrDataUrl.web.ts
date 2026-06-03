import { buildQrMatrix } from '../components/buildQrMatrix';

/** Web: QR sebagai PNG data-URL (browser menampilkan gambar sungguhan) */
export function buildQrDataUrl(
  payload: string,
  size: number,
  color: string,
  bg = '#FFFFFF'
): string {
  if (typeof document === 'undefined') return '';

  const cells = buildQrMatrix(payload);
  const n = cells.length || 1;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const cell = size / n;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, size, size);
  ctx.fillStyle = color;
  for (let row = 0; row < n; row++) {
    for (let col = 0; col < n; col++) {
      if (cells[row][col]) {
        ctx.fillRect(
          Math.floor(col * cell),
          Math.floor(row * cell),
          Math.ceil(cell),
          Math.ceil(cell)
        );
      }
    }
  }
  return canvas.toDataURL('image/png');
}
