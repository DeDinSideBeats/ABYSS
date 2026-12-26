const el = (tag, text, cls) => {
  const n = document.createElement(tag);
  if (text) n.textContent = text;
  if (cls) n.className = cls;
  return n;
};
const image = (p) => {
  const i = el('img', '', p.image ? 'shot' : 'shot empty');
  i.src = p.image || 'assets/img/mark.svg';
  i.alt = p.image ? p.name : '';
  return i;
};
const load = (url) => fetch(url).then((r) => r.json());

const list = document.getElementById('list');
const box = document.getElementById('plugin');
if (list || box) load('data/plugins.json').then((plugins) => {
  if (list) {
    const bar = document.getElementById('filters');
    const show = (cat) => {
      const found = plugins.filter((p) => cat === 'Усі' || p.category === cat);
      list.replaceChildren(...found.slice(0, Number(list.dataset.limit) || found.length).map((p) => {
        const a = el('a', '', 'card');
        a.href = 'plugin.html?id=' + encodeURIComponent(p.id);
        a.append(image(p), el('small', p.category), el('h3', p.name), el('p', p.short), el('span', 'Безкоштовно', 'tag'));
        return a;
      }));
      for (const b of bar ? bar.children : []) b.setAttribute('aria-pressed', b.textContent === cat);
    };
    for (const cat of bar ? ['Усі', ...new Set(plugins.map((p) => p.category))] : []) {
      const b = el('button', cat);
      b.onclick = () => show(cat);
      bar.append(b);
    }
    show('Усі');
  }
  if (box) {
    const p = plugins.find((x) => x.id === new URLSearchParams(location.search).get('id'));
    if (!p) return box.append(el('p', 'Плагін не знайдено.'));
    document.title = p.name + ' · ABYSS AUDIO';
    const info = el('div');
    const b = el('a', p.download ? 'Завантажити безкоштовно' : 'Скоро', p.download ? 'btn' : 'btn off');
    if (p.download) b.href = p.download;
    info.append(el('p', p.category, 'eyebrow'), el('h1', p.name), el('p', p.description, 'lead'),
      el('p', `Версія ${p.version} · ${p.formats.join(', ')} · ${p.systems.join(', ')}`), b);
    const wrap = el('div', '', 'split');
    wrap.append(image(p), info);
    box.append(wrap);
  }
});

const news = document.getElementById('news');
if (news) load('data/news.json').then((items) => {
  items.slice(0, Number(news.dataset.limit) || items.length).forEach((n) => {
    const a = el('article');
    a.append(el('small', new Date(n.date).toLocaleDateString('uk-UA')), el('h3', n.title), el('p', n.text));
    news.append(a);
  });
});
