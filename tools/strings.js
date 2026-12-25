/* 给 verify.js 用：找出源码里含中文的字符串（注释除外）。模板字符串只有内层含中文时，往内层找。返回 [开始, 结束] */
const CJK = /[\u2e80-\u9fff\uff00-\uffef]/;
function scan(s) {
  const str = (i, q) => { let j = i + 1; while (s[j] !== q) { if (s[j] === '\\') j++; j++; } return j + 1; };
  const tpl = i => {
    let j = i + 1, own = ''; const kids = [];
    while (s[j] !== '`') {
      if (s[j] === '\\') { own += s.slice(j, j + 2); j += 2; }
      else if (s[j] === '$' && s[j + 1] === '{') { const r = code(j + 2, true); kids.push(...r.found); j = r.end + 1; }
      else own += s[j++];
    }
    return { end: j + 1, found: CJK.test(own) ? [[i, j + 1]] : kids };
  };
  function code(i, nested) {
    const found = []; let depth = 0, prev = '(';
    while (i < s.length) {
      const c = s[i];
      if (/\s/.test(c)) { i++; continue; }
      if (c === '/' && s[i + 1] === '/') { while (i < s.length && s[i] !== '\n') i++; continue; }
      if (c === '/' && s[i + 1] === '*') { i = s.indexOf('*/', i) + 2; continue; }
      if (c === '"' || c === "'") { const e = str(i, c); if (CJK.test(s.slice(i, e))) found.push([i, e]); i = e; prev = 'x'; continue; }
      if (c === '`') { const r = tpl(i); found.push(...r.found); i = r.end; prev = 'x'; continue; }
      if (c === '/' && /[(,=:\[!&|?{};>]/.test(prev)) { let j = i + 1, cls = false; while (cls || s[j] !== '/') { if (s[j] === '\\') j++; else if (s[j] === '[') cls = true; else if (s[j] === ']') cls = false; j++; } i = j + 1; prev = 'x'; continue; }
      if (c === '{') depth++;
      if (c === '}') { if (nested && depth === 0) return { end: i, found }; depth--; }
      prev = c; i++;
    }
    return { end: i, found };
  }
  return code(0, false).found;
}
module.exports = { scan, CJK };
