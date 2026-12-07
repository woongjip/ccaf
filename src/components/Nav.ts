/*
  메뉴는 관리자 화면 '🧭 메뉴'(src/data/menu.json)에서 편집한다.
  항목 이름의 {year}는 사이트 설정의 올해 축제 연도로 바뀐다.
*/
import raw from '../data/menu.json';
import { site } from '../lib/site';

type Item = { label: string; href: string };
type Group = { label: string; href?: string; items: Item[] };

const fill = (s: unknown) => String(s ?? '').replaceAll('{year}', String(site.current.year)).replaceAll('{next}', String(site.next.year));
const item = (i: any): Item | null => (i && i.label && i.href ? { label: fill(i.label), href: String(i.href) } : null);

const r: any = raw ?? {};
export const NAV_KO: Group[] = (Array.isArray(r.ko) ? r.ko : [])
  .filter((g: any) => g && g.label && !g.hidden)
  .map((g: any) => ({ label: fill(g.label), href: g.href || undefined, items: (Array.isArray(g.items) ? g.items : []).filter((i: any) => !i?.hidden).map(item).filter(Boolean) as Item[] }))
  .filter((g: Group) => g.items.length > 0 || g.href);

export const NAV_EN: Item[] = (Array.isArray(r.en) ? r.en : []).filter((i: any) => !i?.hidden).map(item).filter(Boolean) as Item[];
