const el = (tag, text, cls) => {
  const n = document.createElement(tag);
  if (text) n.textContent = text;
  if (cls) n.className = cls;
  return n;
};
const image = (p) => {
  if (!p.image) return el('div', '', 'shot');
  const i = el('img', '', 'shot');
  i.src = p.image;
  i.alt = p.name;
  return i;
};
fetch('data/plugins.json')
  .then((r) => r.json())
  .then((plugins) => {
    const list = document.getElementById('list');
    if (list) plugins.forEach((p) => {
      const a = el('a', '', 'card');
      a.href = 'plugin.html?id=' + encodeURIComponent(p.id);
      a.append(image(p), el('h2', p.name), el('p', p.short));
      list.append(a);
    });
    const box = document.getElementById('plugin');
    if (!box) return;
    const p = plugins.find((x) => x.id === new URLSearchParams(location.search).get('id'));
    if (!p) return box.append(el('p', 'Плагін не знайдено.'));
    document.title = p.name + ' · ABYSS AUDIO';
    box.append(image(p), el('h1', p.name), el('p', p.description),
      el('p', `Версія ${p.version} · ${p.formats.join(', ')} · ${p.systems.join(', ')}`));
    const b = el('a', p.download ? 'Завантажити безкоштовно' : 'Скоро', 'btn');
    if (p.download) b.href = p.download;
    box.append(b);
  });
