import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

/*
  관리자 편집기(Pages CMS)에서 칸을 비우거나(null) 형식이 조금 달라도
  홈페이지 빌드가 절대 실패하지 않도록, 모든 칸을 '너그럽게' 읽고 기본값을 채운다.
*/
const str = (d = '') => z.any().transform((v): string => (v === null || v === undefined ? d : String(v)));
const opt = z.any().transform((v): string | undefined => (v === null || v === undefined || v === '' ? undefined : String(v)));
const num = (d: number) => z.any().transform((v): number => { const n = Number(v); return v === null || v === undefined || v === '' || !Number.isFinite(n) ? d : n; });
const bool = z.any().transform((v): boolean => v === true || v === 'true');
const date = z.any().transform((v): Date => { const d = new Date(v); return v == null || isNaN(d.getTime()) ? new Date(0) : d; });
const optDate = z.any().transform((v): Date | undefined => { const d = new Date(v); return v == null || v === '' || isNaN(d.getTime()) ? undefined : d; });
const list = <T extends z.ZodTypeAny>(item: T) =>
  z.any().transform((v) => (Array.isArray(v) ? v : v == null || v === '' ? [] : [v])).pipe(z.array(z.any())).transform((arr) =>
    arr.filter((x) => x !== null && x !== undefined && x !== '').map((x) => item.parse(x)) as z.output<T>[]);

const notices = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/notices' }),
  schema: z.object({
    title: str('(제목 없음)'),
    date: date,
    pinned: bool,
    deadline: optDate,
    image: opt,
    attachments: list(z.object({ label: str(), file: str() })),
  }),
});

const faq = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/faq' }),
  schema: z.object({
    question: str(),
    category: str('기타'),
    lang: z.any().transform((v): 'ko' | 'en' => (v === 'en' ? 'en' : 'ko')),
    order: num(100),
  }),
});

const GENRES = ['dance', 'music', 'theater', 'kids', 'etc'] as const;
const performances = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/performances' }),
  schema: z.object({
    year: num(new Date().getFullYear()),
    title: str('(작품명 없음)'),
    artist: str(),
    genre: z.any().transform((v): (typeof GENRES)[number] => (GENRES.includes(v) ? v : 'etc')),
    venue: str(),
    sessions: list(str()),
    image: opt,
    cover: opt,
    credit: opt,
    ticketUrl: opt,
    runtime: opt,
    age: opt,
    gallery: list(str()),
    order: num(100),
  }),
});

const festivals = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/festivals' }),
  schema: z.object({
    year: num(0),
    sort: num(0),
    title: str(),
    period: str(),
    poster: opt,
    link: opt,
    programBook: opt,
    programBookEn: opt,
    programBookLabel: opt,
    posterLarge: opt,
    source: opt,
    tagline: opt,
    venue: opt,
    program: opt,
    credits: opt,
    extraLinks: list(z.object({ label: str(), url: str() })),
    gallery: list(z.object({ image: str(), title: opt, artist: opt, credit: opt })),
  }),
});

const pages = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/pages' }),
  schema: z.object({
    title: str(),
    eyebrow: opt,
    lead: opt,
    hero: opt,
    gallery: list(str()),
    buttons: list(z.object({ label: str(), url: str() })),
    notice: opt,
    sections: z.any().transform((v): any[] => (Array.isArray(v) ? v.filter((x) => x && typeof x === 'object') : [])),
  }),
});

export const collections = { notices, faq, performances, festivals, pages };
