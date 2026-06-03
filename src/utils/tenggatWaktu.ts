const pad = (n: number) => n.toString().padStart(2, '0');

const DAY_LABELS = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
const MONTH_LABELS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agt', 'Sep', 'Okt', 'Nov', 'Des'];

/** Parse nilai tenggat dari DB (timestamptz ISO atau legacy DATE YYYY-MM-DD). */
export function parseTenggatWaktu(value: string): Date {
  const trimmed = value.trim();
  const dateOnly = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (dateOnly) {
    const [, y, m, d] = dateOnly;
    return new Date(Number(y), Number(m) - 1, Number(d), 23, 59, 0, 0);
  }
  const d = new Date(trimmed);
  return isNaN(d.getTime()) ? new Date() : d;
}

/** Simpan ke Supabase timestamptz (UTC ISO). */
export function toTenggatIso(date: Date): string {
  return date.toISOString();
}

/** Tampilkan deadline dalam waktu lokal perangkat (WIB jika timezone Asia/Jakarta). */
export function formatTenggatWaktu(value: string, withWibSuffix = true): string {
  const d = parseTenggatWaktu(value);
  const time = `${pad(d.getHours())}:${pad(d.getMinutes())}`;
  const datePart = `${DAY_LABELS[d.getDay()]}, ${d.getDate()} ${MONTH_LABELS[d.getMonth()]} ${d.getFullYear()}`;
  return withWibSuffix ? `${datePart} · ${time} WIB` : `${datePart} · ${time}`;
}

export function formatTenggatDate(value: string): string {
  const d = parseTenggatWaktu(value);
  return `${DAY_LABELS[d.getDay()]}, ${d.getDate()} ${MONTH_LABELS[d.getMonth()]} ${d.getFullYear()}`;
}

export function formatTenggatTime(value: string): string {
  const d = parseTenggatWaktu(value);
  return `${pad(d.getHours())}:${pad(d.getMinutes())} WIB`;
}
