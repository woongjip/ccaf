// 관리자 편집기(Pages CMS) 설정(.pages.yml)과 실제 내용 파일이 서로 맞는지 검사한다.
// 맞지 않으면 편집기에서 저장이 막히거나(빨간 오류), 저장할 때 내용이 지워질 수 있다.
// 실행: npm run check   (GitHub에 올라갈 때마다 자동 실행 — .github/workflows/check.yml)
import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';

const cfg = yaml.load(fs.readFileSync('.pages.yml', 'utf8'));
const errors = [];
const err = (file, msg) => errors.push(`${file}: ${msg}`);

const media = Array.isArray(cfg.media) ? cfg.media[0] : cfg.media;
const mediaIn = media.input.replace(/\/$/, '');
const mediaOut = media.output.replace(/\/$/, '');

// 1) 사진 폴더 안에 하위 폴더가 있으면 편집기가 그 사진들을 '폴더 밖'으로 보고 저장을 막는다
for (const e of fs.readdirSync(mediaIn, { withFileTypes: true })) {
  if (e.isDirectory()) err(mediaIn, `하위 폴더 '${e.name}' 가 있습니다. 사진은 ${mediaIn} 바로 아래에만 두세요.`);
}

function readData(file) {
  const s = fs.readFileSync(file, 'utf8');
  if (file.endsWith('.json')) return JSON.parse(s);
  const m = s.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  return m ? yaml.load(m[1], { schema: yaml.JSON_SCHEMA }) ?? {} : {};
}

const empty = (v) => v === null || v === undefined || v === '' || (Array.isArray(v) && v.length === 0);

function check(fields, data, file, where) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return;
  const byName = Object.fromEntries(fields.map((f) => [f.name, f]));
  // 2) 편집기에 칸이 없는 항목은 저장할 때 지워진다
  for (const k of Object.keys(data)) {
    if (!byName[k]) err(file, `'${where}${k}' 항목이 편집기 설정(.pages.yml)에 없습니다. 편집기에서 저장하면 지워집니다.`);
  }
  for (const f of fields) {
    const v = data[f.name];
    const w = `${where}${f.name}`;
    if (empty(v)) {
      if (f.required) err(file, `'${w}' 는 필수 칸인데 비어 있습니다.`);
      continue;
    }
    const items = f.list ? (Array.isArray(v) ? v : [v]) : [v];
    if (f.list && !Array.isArray(v)) err(file, `'${w}' 는 목록이어야 합니다.`);
    items.forEach((x, i) => {
      const wi = f.list ? `${w}[${i}]` : w;
      const t = f.type || 'string';
      if (t === 'object') return check(f.fields || [], x, file, `${wi}.`);
      if (empty(x)) return;
      if (t === 'image' || t === 'file') {
        if (typeof x !== 'string' || !x.startsWith(mediaOut + '/') || x.slice(mediaOut.length + 1).includes('/'))
          return err(file, `'${wi}' 사진 주소 '${x}' 가 ${mediaOut}/파일이름 형식이 아닙니다.`);
        if (!fs.existsSync(path.join(mediaIn, x.slice(mediaOut.length + 1)))) err(file, `'${wi}' 사진 파일 '${x}' 이 없습니다.`);
      } else if (t === 'date') {
        if (!/^\d{4}-\d{2}-\d{2}/.test(String(x))) err(file, `'${wi}' 날짜 '${x}' 형식이 YYYY-MM-DD 가 아닙니다.`);
      } else if (t === 'number') {
        if (typeof x !== 'number') err(file, `'${wi}' 는 숫자여야 합니다 (지금: ${JSON.stringify(x)}).`);
      } else if (t === 'boolean') {
        if (typeof x !== 'boolean') err(file, `'${wi}' 는 예/아니오 값이어야 합니다.`);
      } else if (t === 'select') {
        const ok = (f.options?.values || []).map((o) => (typeof o === 'object' ? o.value : o));
        if (!ok.includes(x)) err(file, `'${wi}' 값 '${x}' 가 선택지(${ok.join(', ')})에 없습니다.`);
      } else if (t === 'string' || t === 'text') {
        if (typeof x !== 'string') err(file, `'${wi}' 는 글자여야 합니다 (지금: ${JSON.stringify(x)}).`);
      }
    });
  }
}

let count = 0;
for (const c of cfg.content) {
  const files = c.type === 'file' ? [c.path]
    : fs.readdirSync(c.path, { recursive: true }).map((f) => path.join(c.path, f)).filter((f) => /\.(md|json)$/.test(f));
  for (const file of files) {
    count++;
    let data;
    try { data = readData(file); } catch (e) { err(file, `파일을 읽을 수 없습니다: ${e.message}`); continue; }
    const fields = (c.fields || []).filter((f) => f.name !== 'body');
    if (c.type === 'file' && c.list) {
      if (!Array.isArray(data)) { err(file, '목록 형식이어야 합니다.'); continue; }
      data.forEach((row, i) => check(fields, row, file, `[${i}].`));
    } else check(fields, data, file, '');
  }
}

if (errors.length) {
  console.error(`편집기 설정 점검: 문제 ${errors.length}건 (파일 ${count}개 검사)\n`);
  for (const e of errors) console.error(' - ' + e);
  process.exit(1);
}
console.log(`편집기 설정 점검: 문제 없음 (파일 ${count}개 검사)`);
