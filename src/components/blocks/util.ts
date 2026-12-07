/* 블록 공통 도우미: 값이 비어도 깨지지 않게 */
export const s = (v: unknown, d = '') => (v === undefined || v === null || v === '' ? d : String(v));
export const n = (v: unknown, d: number) => { const x = Number(v); return Number.isFinite(x) && x > 0 ? x : d; };
export const arr = <T = any>(v: unknown, d: T[] = []): T[] => (Array.isArray(v) && v.length ? (v.filter((x) => x !== null && x !== undefined && x !== '') as T[]) : d);
export const img = (v: any) => (typeof v === 'string' ? v : v?.image ?? v?.src ?? '');
export const br = (t: string) => t.split('\n');
export const ext = (u: string) => /^https?:\/\//.test(u);
/* 서식 있는 글: HTML이면 그대로, 일반 글이면 문단으로 */
export function rich(v: unknown) {
  const t = s(v).trim();
  if (!t) return '';
  if (/<[a-z][\s\S]*>/i.test(t)) return t;
  const esc = (x: string) => x.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  return t.split(/\n{2,}/).map((p) => `<p>${esc(p).replace(/\n/g, '<br />')}</p>`).join('');
}
export function ytId(v: unknown) {
  const t = s(v).trim();
  const m = t.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([\w-]{11})/);
  return m ? m[1] : /^[\w-]{11}$/.test(t) ? t : '';
}
