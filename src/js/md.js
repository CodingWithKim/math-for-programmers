/* 讲义解析器：Markdown 子集 + 本项目专用的几种积木（callout / widget / lab / 习题） */
(function (root) {
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const KW = {
    python: /^(?:def|return|for|in|if|elif|else|while|import|from|not|and|or|True|False|None|lambda|class|yield|break|continue|range|len|print|with|as|pass)$/,
    js: /^(?:function|return|for|of|in|if|else|while|const|let|var|new|true|false|null|break|continue|class|undefined)$/
  };
  function highlight(code, lang) {
    if (!KW[lang]) return esc(code);
    const cm = lang === 'python' ? '#[^\\n]*' : '//[^\\n]*';
    const re = new RegExp(`(${cm})|("(?:[^"\\\\\\n]|\\\\.)*"|'(?:[^'\\\\\\n]|\\\\.)*')|([A-Za-z_$][\\w$]*)|(\\d[\\d_.]*(?:e\\d+)?n?)|([\\s\\S])`, 'g');
    return code.replace(re, (m, c, s, w, n) => c ? `<i class="tk-c">${esc(c)}</i>` : s ? `<i class="tk-s">${esc(s)}</i>`
      : w ? (KW[lang].test(w) ? `<i class="tk-k">${w}</i>` : w) : n ? `<i class="tk-n">${n}</i>` : esc(m));
  }
  function codeBlock(code, lang) {
    return `<pre class="code" tabindex="0"${lang ? ` data-lang="${esc(lang)}"` : ''}><code>${highlight(code, lang)}</code></pre>`;
  }
  function inline(s) {
    const keep = []; const stash = h => `\u0001${keep.push(h) - 1}\u0002`;
    s = s.replace(/`([^`]+)`/g, (_, c) => stash(`<code>${esc(c)}</code>`))
      .replace(/\$([^$\n]+)\$/g, (_, m) => stash(MathLite.toMathML(m, false)));
    s = esc(s)
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/==([^=]+)==/g, '<mark>$1</mark>')
      .replace(/\[([^\]]+)\]\((#[^)\s]+)\)/g, '<a href="$2">$1</a>');
    return s.replace(/\u0001(\d+)\u0002/g, (_, i) => keep[+i]);
  }
  const CALL = { why: tr('为什么要学', 'Why bother?'), apply: tr('用来优化算法', 'Make it faster'), pit: tr('常见的坑', 'Watch out'), recap: tr('带走这几句', 'Take this with you'), eg: tr('手算一遍', 'Work it by hand'), plain: tr('说人话', 'In plain English') };

  function parseEx(lines) {
    const ex = { q: '', level: 1, hints: [], steps: [], oops: [], options: null, answers: null, check: null };
    let cur = l => { ex.q += l + '\n'; };
    for (const l of lines) {
      const m = /^@(\w+)\s*(.*)$/.exec(l);
      if (!m) { cur(l); continue; }
      const [, k, v] = m;
      if (k === 'level') { ex.level = +v; }
      else if (k === 'choice') { ex.options = []; cur = t => {
          const o = /^- (\*?)\s*(.*)$/.exec(t); if (!o) return;
          const [text, why] = o[2].split(' :: '); ex.options.push({ ok: !!o[1], text, why: why || '' }); }; }
      else if (k === 'answer') ex.answers = v.split('|').map(x => x.trim());
      else if (k === 'check') ex.check = v;
      else if (k === 'hint') { const i = ex.hints.push(v) - 1; cur = t => { ex.hints[i] += '\n' + t; }; }
      else if (k === 'step') { const [t0, ...r] = v.split(' :: '); const st = { t: t0, b: r.join(' :: ') }; ex.steps.push(st); cur = t => { st.b += '\n' + t; }; }
      else if (k === 'oops') { const [a, w] = v.split(' :: '); ex.oops.push({ a: a.trim(), w }); }
      else throw new Error('不认识的习题指令 @' + k);
    }
    ex.q = ex.q.trim();
    return ex;
  }

  /* 返回 {html, exercises}；exId 用来给习题编号 */
  function render(src, prefix) {
    const L = src.replace(/\r/g, '').split('\n'); const exs = [];
    function block(lines) {
      let out = '', i = 0;
      const isSpecial = l => /^(#{2,4} |```|\||> |- |\d+\. |:::|\$\$|\{\{|@@ex)/.test(l);
      while (i < lines.length) {
        const l = lines[i]; let m;
        if (!l.trim()) { i++; continue; }
        if ((m = /^(#{2,4}) (.*)$/.exec(l))) { const n = m[1].length; out += `<h${n}>${inline(m[2])}</h${n}>`; i++; }
        else if ((m = /^```(\w*)/.exec(l))) { const b = []; i++; while (i < lines.length && !lines[i].startsWith('```')) b.push(lines[i++]); i++; out += codeBlock(b.join('\n'), m[1]); }
        else if (l.startsWith('$$')) {
          let t = l.slice(2); i++;
          while (!/\$\$\s*$/.test(t)) { if (i >= lines.length) throw new Error('$$ 没有闭合'); t += ' ' + lines[i++]; }
          out += `<div class="eq" tabindex="0">${MathLite.toMathML(t.replace(/\$\$\s*$/, ''), true)}</div>`;
        }
        else if ((m = /^\{\{(widget|lab) ([\w-]+)\}\}/.exec(l))) { out += `<div class="mount" data-${m[1]}="${m[2]}"></div>`; i++; }
        else if (l.startsWith('@@ex')) {
          const b = []; i++; while (lines[i] !== '@@end') { if (i >= lines.length) throw new Error('@@ex 没有 @@end'); b.push(lines[i++]); } i++;
          const ex = parseEx(b); ex.id = `${prefix}-${exs.length + 1}`; exs.push(ex);
        }
        else if ((m = /^:::(\w+)\s*(.*)$/.exec(l))) {
          const b = []; i++; while (lines[i] !== ':::') { if (i >= lines.length) throw new Error('::: 没有闭合: ' + l); b.push(lines[i++]); } i++;
          if (!CALL[m[1]]) throw new Error('未知 callout ' + m[1]);
          out += `<section class="call call-${m[1]}"><p class="call-t">${inline(m[2] || CALL[m[1]])}</p>${block(b)}</section>`;
        }
        else if (l.startsWith('|')) {
          const r = []; while (i < lines.length && lines[i].startsWith('|')) r.push(lines[i++]);
          // 单元格里的公式/代码可以写 \| 表示竖线
          const cells = x => x.trim().replace(/^\||\|$/g, '').split(/(?<!\\)\|/).map(c => inline(c.trim().replace(/\\\|/g, '|')));
          out += `<div class="tbl" tabindex="0"><table><thead><tr>${cells(r[0]).map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${r.slice(2).map(x => `<tr>${cells(x).map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
        }
        else if (l.startsWith('> ')) { const b = []; while (i < lines.length && lines[i].startsWith('>')) b.push(lines[i++].replace(/^> ?/, '')); out += `<blockquote>${block(b)}</blockquote>`; }
        else if ((m = /^(- |\d+\. )/.exec(l))) {
          const ol = m[1] !== '- '; const items = [];
          while (i < lines.length) {
            const n = ol ? /^\d+\. (.*)$/.exec(lines[i]) : /^- (.*)$/.exec(lines[i]);
            if (n) { items.push(n[1]); i++; }
            else if (/^\s{2,}\S/.test(lines[i])) { items[items.length - 1] += '<br/>' + lines[i++].trim(); }
            else break;
          }
          const h = items.map(t => `<li>${t.split('<br/>').map(inline).join('<br>')}</li>`).join('');
          out += ol ? `<ol>${h}</ol>` : `<ul>${h}</ul>`;
        }
        else { const b = [l]; i++; while (i < lines.length && lines[i].trim() && !isSpecial(lines[i])) b.push(lines[i++]); out += `<p>${inline(b.join('\n')).replace(/\n/g, EN ? ' ' : '')}</p>`; }
      }
      return out;
    }
    const html = block(L);
    return { html, exercises: exs };
  }

  /* —— 答案比对 —— */
  function num(s) {
    s = String(s).trim().replace(/[０-９．－／]/g, c => String.fromCharCode(c.charCodeAt(0) - 0xFEE0)).replace(/[,，_\s]/g, '').replace(/−/g, '-');
    let m;
    if ((m = /^(-?\d+(?:\.\d+)?)%$/.exec(s))) return m[1] / 100;
    if ((m = /^(-?\d+(?:\.\d+)?)\/(-?\d+(?:\.\d+)?)$/.exec(s))) return m[2] == 0 ? NaN : m[1] / m[2];
    if ((m = /^(-?\d+(?:\.\d+)?)(?:\^|\*\*)(-?\d+)$/.exec(s))) return Math.pow(+m[1], +m[2]);
    if (/^-?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(s)) return +s;
    return NaN;
  }
  const norm = s => String(s).toLowerCase().replace(/[\s*]/g, '').replace(/[，]/g, ',').replace(/（/g, '(').replace(/）/g, ')').replace(/−/g, '-').replace(/²/g, '^2').replace(/³/g, '^3');
  function same(input, ans) {
    const a = num(input), b = num(ans);
    if (!isNaN(a) && !isNaN(b)) return a === b || Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(b)) || (!Number.isInteger(b) && Math.abs(a - b) < 0.006 && Math.abs(b) >= 0.1);
    return norm(input) !== '' && norm(input) === norm(ans);
  }
  root.MD = { render, inline, esc, codeBlock, same, num };
})(typeof window !== 'undefined' ? window : globalThis);
