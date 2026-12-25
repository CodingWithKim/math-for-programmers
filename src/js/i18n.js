/* 界面语言。最先加载，后面的文件都用 EN 和 tr(中文, English)。
   优先顺序：网址的 ?lang=en|zh → 上次选的 → 以前有学习进度的（当时只有中文版）→ 浏览器语言 */
(function (root) {
  if (!root.UILANG) {
    let s = {}; try { s = JSON.parse(localStorage.getItem('mfp.v1') || '{}') || {}; } catch { }
    const ok = x => x === 'en' || x === 'zh' ? x : '', url = ok(new URLSearchParams(location.search).get('lang'));
    const own = ok(s.ui) || (s.last || s.done ? 'zh' : '');
    root.UILANG = url || own || (/^zh/i.test(navigator.language || '') ? 'zh' : 'en');
    root.UISAVE = own || root.UILANG; // 第一次存进度时记下来；用网址临时切换不会盖掉原来的选择
  }
  root.EN = root.UILANG === 'en';
  root.tr = (zh, en) => root.EN ? en : zh;
})(typeof window !== 'undefined' ? window : globalThis);
