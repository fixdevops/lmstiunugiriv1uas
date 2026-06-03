type QrFactory = (typeNumber: number, errorCorrectionLevel: string) => {
  addData: (data: string) => void;
  make: () => void;
  getModuleCount: () => number;
  isDark: (row: number, col: number) => boolean;
};

// eslint-disable-next-line @typescript-eslint/no-require-imports
const rawMod = require('qrcode-generator') as QrFactory | { default: QrFactory };
const qrFactory: QrFactory =
  typeof rawMod === 'function' ? rawMod : (rawMod as { default: QrFactory }).default;

export function buildQrMatrix(value: string): boolean[][] {
  const qr = qrFactory(0, 'M');
  qr.addData(value || '-');
  qr.make();
  const n = qr.getModuleCount();
  const matrix: boolean[][] = [];
  for (let row = 0; row < n; row++) {
    const line: boolean[] = [];
    for (let col = 0; col < n; col++) {
      line.push(qr.isDark(row, col));
    }
    matrix.push(line);
  }
  return matrix;
}
