/*
  디자인 설정(src/data/theme.json) → CSS 변수.
  관리자 화면 '🎨 디자인'에서 편집. 비거나 잘못된 값은 기본값으로 돌아간다.
*/
import raw from '../data/theme.json';

const HEX = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;
const r: any = raw ?? {};
const pick = (v: unknown, ok: string[], def: string) => (ok.includes(String(v)) ? String(v) : def);
const color = (custom: unknown, v: unknown, def: string) => {
  const c = String(custom ?? '').trim();
  if (HEX.test(c)) return c;
  return HEX.test(String(v ?? '')) ? String(v) : def;
};
const cc = r.customColors ?? {};

export const theme = {
  accent: color(cc.accent, r.accent, '#0068b7'),
  ink: color(cc.ink, r.ink, '#0b2238'),
  paper: color(cc.paper, r.paper, '#f2f4f5'),
  deep: color(cc.deep, r.deep, '#0b3d5c'),
  headingFont: pick(r.headingFont, ['serif', 'sans', 'mixed'], 'serif'),
  bodySize: pick(r.bodySize, ['16', '17', '18', '19'], '17'),
  buttonShape: pick(r.buttonShape, ['pill', 'round', 'square'], 'pill'),
  imageCorners: pick(r.imageCorners, ['0', '6', '14'], '0'),
  headerStyle: pick(r.headerStyle, ['light', 'dark'], 'light'),
  customCss: String(r.customCss ?? '').replace(/<\/?style[^>]*>/gi, ''),
};

const radius = { pill: '999px', round: '8px', square: '0' }[theme.buttonShape];
const fonts =
  theme.headingFont === 'sans'
    ? '--serif: var(--sans); --serif-ko: var(--sans); --display: var(--sans);'
    : theme.headingFont === 'mixed'
      ? '--serif-ko: var(--sans);'
      : '';

export const themeCss = `:root:root{--c-navy:${theme.ink};--c-blue:${theme.accent};--c-paper:${theme.paper};--c-deep:${theme.deep};--body-size:${theme.bodySize}px;--btn-radius:${radius};--img-radius:${theme.imageCorners}px;${fonts}}
${theme.customCss}`;
