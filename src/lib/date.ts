const TIMEZONE = 'Asia/Jakarta';

const DAYS_ID = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const MONTHS_FULL_ID = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];
const MONTHS_SHORT_ID = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

function getWibParts(date: Date) {
  const formatter = new Intl.DateTimeFormat('en-GB', {
    timeZone: TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    weekday: 'short',
    hour12: false,
  });
  const parts = formatter.formatToParts(date);
  const pick = (type: string) => parts.find((p) => p.type === type)?.value ?? '';
  const weekdayMap: Record<string, number> = {
    Sun: 0,
    Mon: 1,
    Tue: 2,
    Wed: 3,
    Thu: 4,
    Fri: 5,
    Sat: 6,
  };
  return {
    dayOfWeek: weekdayMap[pick('weekday')] ?? 0,
    day: pick('day'),
    monthIdx: Math.max(0, Math.min(11, Number(pick('month')) - 1)),
    year: pick('year'),
    hour: pick('hour') === '24' ? '00' : pick('hour'),
    minute: pick('minute'),
  };
}

/** Contoh: Selasa, 08 Desember 2026 */
export function formatHeaderDate(date: Date = new Date()): string {
  const p = getWibParts(date);
  return `${DAYS_ID[p.dayOfWeek]}, ${p.day} ${MONTHS_FULL_ID[p.monthIdx]} ${p.year}`;
}

/** Contoh: 08 Desember 2026, 19:34 */
export function formatArticleDateTime(date: Date): string {
  const p = getWibParts(date);
  return `${p.day} ${MONTHS_FULL_ID[p.monthIdx]} ${p.year}, ${p.hour}:${p.minute}`;
}

/** Contoh: 08 Des 2026, 19:34 */
export function formatShortDateTime(date: Date): string {
  const p = getWibParts(date);
  return `${p.day} ${MONTHS_SHORT_ID[p.monthIdx]} ${p.year}, ${p.hour}:${p.minute}`;
}

/** Contoh: 08 Des 2026 */
export function formatShortDate(date: Date): string {
  const p = getWibParts(date);
  return `${p.day} ${MONTHS_SHORT_ID[p.monthIdx]} ${p.year}`;
}

/** Padanan Carbon diffForHumans() bahasa Indonesia */
export function diffForHumansId(date: Date, now: Date = new Date()): string {
  const diffSec = Math.max(0, Math.floor((now.getTime() - date.getTime()) / 1000));
  if (diffSec < 60) return `${Math.max(1, diffSec)} detik yang lalu`;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin} menit yang lalu`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return `${diffHour} jam yang lalu`;
  const diffDay = Math.floor(diffHour / 24);
  if (diffDay < 7) return `${diffDay} hari yang lalu`;
  const diffWeek = Math.floor(diffDay / 7);
  if (diffWeek < 4) return `${diffWeek} minggu yang lalu`;
  const diffMonth = Math.floor(diffDay / 30);
  if (diffMonth < 12) return `${diffMonth} bulan yang lalu`;
  const diffYear = Math.floor(diffDay / 365);
  return `${diffYear} tahun yang lalu`;
}
