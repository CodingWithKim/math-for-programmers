/* 迷你公式引擎：把 LaTeX 的一个小子集转成浏览器原生支持的 MathML。
   不依赖任何网络资源，所以离线也能显示公式。遇到不认识的命令会抛错（测试脚本靠它抓错字）。 */
(function (root) {
  const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const MI = { alpha:'α', beta:'β', gamma:'γ', delta:'δ', epsilon:'ε', theta:'θ', lambda:'λ', mu:'μ', pi:'π', sigma:'σ', phi:'φ', eta:'η', infty:'∞', emptyset:'∅', ell:'ℓ' };
  const MN = { Theta:'Θ', Omega:'Ω', Delta:'Δ', Sigma:'Σ', Pi:'Π' };
  const MO = { le:'≤', ge:'≥', ne:'≠', approx:'≈', cdot:'·', times:'×', div:'÷', in:'∈', notin:'∉', cup:'∪', cap:'∩',
    subseteq:'⊆', subset:'⊂', setminus:'∖', forall:'∀', exists:'∃', land:'∧', lor:'∨', neg:'¬', to:'→', leftarrow:'←', Rightarrow:'⇒', iff:'⇔',
    partial:'∂', nabla:'∇', pm:'±', mid:'∣', nmid:'∤', equiv:'≡', ldots:'…', cdots:'⋯', vdots:'⋮', oplus:'⊕', gg:'≫', ll:'≪', propto:'∝', colon:':' };
  const FENCE = { lfloor:'⌊', rfloor:'⌋', lceil:'⌈', rceil:'⌉', langle:'⟨', rangle:'⟩', '{':'{', '}':'}', '|':'‖' };
  const FN = ['log','ln','sin','cos','tan','max','min','gcd','lcm','exp','det','deg'];
  const BIG = { sum:'∑', prod:'∏', int:'∫' };

  function tokenize(s) {
    const re = /\\[a-zA-Z]+|\\.|\d+(?:\.\d+)?|[^\s]/gu, out = [];
    let m; while ((m = re.exec(s))) out.push({ t: m[0], i: m.index });
    return out;
  }
  function toMathML(src, display) {
    const toks = tokenize(src); let p = 0;
    const peek = () => toks[p] && toks[p].t;
    const next = () => { if (p >= toks.length) throw new Error('公式提前结束: ' + src); return toks[p++].t; };
    const expect = t => { const g = next(); if (g !== t) throw new Error(`公式里期待 ${t} 却遇到 ${g}: ${src}`); };
    const rawGroup = () => { // 读取 {...} 里的原文（给 \text 用）
      expect('{'); const start = toks[p - 1].i + 1; let d = 1;
      while (d) { const t = next(); if (t === '{') d++; if (t === '}') d--; }
      return src.slice(start, toks[p - 1].i);
    };
    const arg = () => { if (peek() === '{') { next(); const r = row(['}']); expect('}'); return `<mrow>${r}</mrow>`; } return atom().x; };
    function row(stop) {
      let out = '';
      while (p < toks.length && !stop.includes(peek())) {
        const isFn = FN.includes(peek().slice(1)) && peek()[0] === '\\';
        if (isFn && /<\/m(i|n|sup|sub|frac|row)>$/.test(out)) out += '<mspace width="0.17em"></mspace>'; // n log n 的间距
        out += scripted(stop);
      }
      return out;
    }
    function scripted() {
      const a = atom(); let sub, sup;
      while (peek() === '_' || peek() === '^' || peek() === "'") {
        const t = next();
        if (t === '_') sub = arg();
        else if (t === '^') sup = arg();
        else { let s = '′'; while (peek() === "'") { next(); s += '′'; } a.x += `<mtext>${s}</mtext>`; }
      }
      let x = a.x;
      const under = a.k === 'lim' || (a.k === 'big' && display);
      if (sub && sup) x = under ? `<munderover>${x}${sub}${sup}</munderover>` : `<msubsup>${x}${sub}${sup}</msubsup>`;
      else if (sub) x = under ? `<munder>${x}${sub}</munder>` : `<msub>${x}${sub}</msub>`;
      else if (sup) x = under ? `<mover>${x}${sup}</mover>` : `<msup>${x}${sup}</msup>`;
      if (a.k && peek() && !['(', ')', '}', ',', '=', '|'].includes(peek())) x += '<mspace width="0.2em"></mspace>';
      return x;
    }
    function atom() {
      const t = next();
      if (t === '{') { const r = row(['}']); expect('}'); return { x: `<mrow>${r}</mrow>` }; }
      if (/^\d/.test(t)) return { x: `<mn>${t}</mn>` };
      if (/^[a-zA-Z]$/.test(t)) return { x: `<mi>${t}</mi>` };
      if (t[0] === '\\') {
        const c = t.slice(1);
        if (MI[c]) return { x: `<mi>${MI[c]}</mi>` };
        if (MN[c]) return { x: `<mi mathvariant="normal">${MN[c]}</mi>` };
        if (MO[c]) return { x: `<mo>${MO[c]}</mo>` };
        if (FENCE[c]) return { x: `<mo stretchy="false">${FENCE[c]}</mo>` };
        if (BIG[c]) return { x: `<mo${display ? ' largeop="true"' : ''}>${BIG[c]}</mo>`, k: 'big' };
        if (c === 'lim') return { x: '<mi>lim</mi>', k: 'lim' };
        if (FN.includes(c)) return { x: `<mi>${c}</mi>`, k: 'fn' };
        if (c === 'frac') { const a = arg(), b = arg(); return { x: `<mfrac>${a}${b}</mfrac>` }; }
        if (c === 'sqrt') return { x: `<msqrt>${arg()}</msqrt>` };
        if (c === 'binom') { const a = arg(), b = arg(); return { x: `<mrow><mo>(</mo><mfrac linethickness="0">${a}${b}</mfrac><mo>)</mo></mrow>` }; }
        if (c === 'vec') return { x: `<mover>${arg()}<mo stretchy="false">→</mo></mover>` };
        if (c === 'bar') return { x: `<mover>${arg()}<mo stretchy="false">‾</mo></mover>` };
        if (c === 'text') return { x: `<mtext>${esc(rawGroup())}</mtext>` };
        if (c === 'bmod') return { x: '<mspace width="0.3em"></mspace><mi>mod</mi><mspace width="0.3em"></mspace>' };
        if (c === 'pmod') return { x: `<mspace width="0.5em"></mspace><mrow><mo>(</mo><mi>mod</mi><mspace width="0.3em"></mspace>${arg()}<mo>)</mo></mrow>` };
        if (c === 'left' || c === 'right') return { x: `<mo stretchy="true">${esc(next())}</mo>` };
        if (c === 'qquad') return { x: '<mspace width="2em"></mspace>' };
        if (c === 'quad') return { x: '<mspace width="1em"></mspace>' };
        if (c === ',' || c === ' ') return { x: '<mspace width="0.17em"></mspace>' };
        if (c === '%') return { x: '<mo>%</mo>' };
        if (c === 'begin') {
          const env = rawGroup(); if (env !== 'bmatrix') throw new Error('只支持 bmatrix: ' + src);
          const rows = [[]];
          for (;;) {
            rows[rows.length - 1].push(row(['&', '\\\\', '\\end']));
            const s = next();
            if (s === '\\\\') rows.push([]);
            else if (s === '\\end') { rawGroup(); break; }
          }
          return { x: `<mrow><mo>[</mo><mtable>${rows.map(r => `<mtr>${r.map(c => `<mtd>${c}</mtd>`).join('')}</mtr>`).join('')}</mtable><mo>]</mo></mrow>` };
        }
        throw new Error(`不认识的公式命令 ${t}: ${src}`);
      }
      if (t === '|') return { x: '<mo stretchy="false" lspace="0" rspace="0">|</mo>' };
      if (t === '-') return { x: '<mo>−</mo>' };
      if (t === '*') return { x: '<mo>·</mo>' };
      if (t === '^' || t === '_' || t === '}' || t === '&') throw new Error(`公式里多了一个 ${t}: ${src}`);
      if (/[\u3400-\u9fff]/u.test(t)) throw new Error('中文要放进 \\text{}: ' + src);
      return { x: `<mo${'()[]'.includes(t) ? ' stretchy="false"' : ''}>${esc(t)}</mo>` };
    }
    const body = row([]);
    return `<math${display ? ' display="block"' : ''}><mrow>${body}</mrow></math>`;
  }
  root.MathLite = { toMathML };
})(typeof window !== 'undefined' ? window : globalThis);
