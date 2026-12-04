/*
  사이트 설정(src/data/site.json)을 안전하게 읽는 곳.
  관리자 편집기(Pages CMS)에서 칸을 비우거나 항목이 빠져도 홈페이지 빌드가 실패하지 않도록
  모든 항목에 기본값을 둔다. 새 항목을 site.json에 추가하면 여기와 .pages.yml에도 추가할 것.
*/
import raw from '../data/site.json';
import rawVideos from '../data/videos.json';

const DEFAULTS = {
  mode: 'offseason',
  current: {
    year: new Date().getFullYear(), title: '', subtitle: '', dates: '', startDate: '', endDate: '', venues: '',
    keyVisual: '', keyVisualCredit: '', programBook: '', programBookEn: '', sponsorImage: '',
  },
  next: { year: new Date().getFullYear() + 1, dates: '', message: '' },
  ticketUrl: 'https://bookon.kr/shows',
  offseasonHero: 'photo',
  offseasonPhoto: { image: '', caption: '' },
  ticker: { text: '', url: '' },
  contact: { phone: '', email: '', hours: '', address: '' },
  social: { youtube: '', instagram: '', facebook: '', kakao: '', blog: '' },
  homeGallery: [] as string[],
  behindGallery: [] as { image: string; caption: string }[],
};

function merge(def: any, val: any): any {
  if (Array.isArray(def)) return Array.isArray(val) ? val.filter((x) => x != null && x !== '') : def;
  if (def && typeof def === 'object') {
    const v = val && typeof val === 'object' && !Array.isArray(val) ? val : {};
    const out: any = { ...v };
    for (const k of Object.keys(def)) out[k] = merge(def[k], v[k]);
    return out;
  }
  if (val === null || val === undefined || val === '') return def;
  if (typeof def === 'number') { const n = Number(val); return Number.isFinite(n) ? n : def; }
  if (typeof def === 'string') return String(val);
  return val;
}

export const site: typeof DEFAULTS = merge(DEFAULTS, raw);
export const videos: { year: number; ids: string[] }[] = (Array.isArray(rawVideos) ? rawVideos : [])
  .filter((v: any) => v && typeof v === 'object')
  .map((v: any) => ({ year: Number(v.year) || 0, ids: Array.isArray(v.ids) ? v.ids.filter(Boolean).map(String) : [] }));
