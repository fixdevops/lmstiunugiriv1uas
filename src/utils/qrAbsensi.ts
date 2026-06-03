/** Format isi QR: LMS|YYYY-MM-DD|TOKEN */
export const QR_PREFIX = 'LMS';

export function todayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

/** Payload yang di-encode ke gambar QR */
export function buildQrPayload(token: string, tanggal: string): string {
  const t = token.toUpperCase().trim();
  const d = tanggal.slice(0, 10);
  return `${QR_PREFIX}|${d}|${t}`;
}

/** Parse hasil scan kamera atau paste manual */
export function parseQrInput(raw: string): { token: string; tanggal: string } | null {
  const s = raw.trim().toUpperCase();

  if (s.includes('|')) {
    const parts = s.split('|').map((p) => p.trim());
    if (parts.length >= 3 && parts[0] === QR_PREFIX) {
      return { tanggal: parts[1].slice(0, 10), token: parts[2].replace(/[^A-Z0-9]/g, '').slice(0, 12) };
    }
    if (parts.length === 2) {
      return { tanggal: parts[0].slice(0, 10), token: parts[1].replace(/[^A-Z0-9]/g, '').slice(0, 12) };
    }
  }

  // Hanya token 6–12 karakter (input manual)
  const tokenOnly = s.replace(/[^A-Z0-9]/g, '');
  if (tokenOnly.length >= 6 && tokenOnly.length <= 12) {
    return { token: tokenOnly, tanggal: todayIsoDate() };
  }

  return null;
}

export function formatTanggalAbsensi(isoDate: string): string {
  try {
    const d = new Date(isoDate + 'T12:00:00');
    return d.toLocaleDateString('id-ID', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  } catch {
    return isoDate;
  }
}

export function formatTanggalSingkat(isoDate: string): string {
  try {
    const d = new Date(isoDate + 'T12:00:00');
    return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
  } catch {
    return isoDate;
  }
}
