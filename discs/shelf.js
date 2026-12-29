(() => {
  'use strict';

  const root = document.getElementById('js-discs');
  if (!root) return;
  const grid = document.getElementById('disc-shelf-grid');
  const controls = root.querySelector('.disc-shelf__controls');
  const view = document.getElementById('js-disc-view');
  const count = document.getElementById('disc-shelf-count');
  const empty = document.getElementById('disc-shelf-empty');
  const details = {
    image: document.getElementById('js-disc-view-img'),
    title: document.getElementById('js-disc-view-title'),
    artist: document.getElementById('js-disc-view-who'),
    list: document.getElementById('js-disc-view-dl'),
    memo: document.getElementById('js-disc-view-memo'),
    links: document.getElementById('js-disc-view-links')
  };

  const normalize = value => String(value ?? '').normalize('NFKC').trim().toLowerCase();
  const records = Array.from(grid.querySelectorAll('.disc-shelf__record'), card => ({
    card,
    disc: JSON.parse(card.querySelector('.disc-shelf__data').content.textContent)
  }));
  if (!records.length) return;

  const byAnchor = new Map(records.map(record => [record.card.id, record]));
  const albumKey = disc => JSON.stringify([normalize(disc.artist), normalize(disc.album)]);
  const copies = new Map();
  for (const { disc } of records) {
    const key = albumKey(disc);
    copies.set(key, (copies.get(key) ?? 0) + 1);
  }
  for (const record of records) {
    const { card, disc } = record;
    const label = card.querySelector('.disc-shelf__edition');
    if (!label.textContent.trim()) {
      if ((disc.status || '').includes('签名')) {
        label.textContent = disc.status.split(' · ').find(part => part.includes('签名'));
      } else if (copies.get(albumKey(disc)) > 1 && disc.ver) {
        label.textContent = disc.ver.split(' · ')[0];
      }
    }
    label.hidden = !label.textContent;
    if (!label.hidden) label.title = label.textContent;
    record.title = normalize(disc.album);
    record.artist = normalize(disc.artist);
    record.keywords = normalize([disc.album, disc.artist, disc.year, label.textContent, disc.ver, disc.status].join(' '));
  }

  const recent = records.slice().reverse().sort((left, right) =>
    (right.disc.added || '').localeCompare(left.disc.added || '')
  );
  const artists = new Map([...new Set(recent.map(({ disc }) => disc.artist))]
    .map((artist, index) => [artist, index]));
  const query = document.getElementById('disc-shelf-query');
  const artist = document.getElementById('disc-shelf-artist');
  const order = document.getElementById('disc-shelf-order');
  const cols = () => Math.max(1, Number.parseInt(getComputedStyle(grid).getPropertyValue('--cols'), 10) || 1);
  let currentColumns = 0;
  let active = null;

  function matches(term) {
    const inArtist = recent.filter(({ disc }) => !artist.value || disc.artist === artist.value);
    if (!term) return inArtist;
    const direct = inArtist.filter(record => record.title.includes(term) || record.artist.includes(term));
    if (direct.length) return direct;
    const words = term.split(/\s+/);
    return inArtist.filter(record => words.every(word => record.keywords.includes(word)));
  }

  function render() {
    currentColumns = cols();
    const term = normalize(query.value);
    const items = matches(term);
    if (order.value === 'artist') {
      items.sort((left, right) =>
        artists.get(left.disc.artist) - artists.get(right.disc.artist) ||
        (left.disc.year || 0) - (right.disc.year || 0) ||
        left.disc.album.localeCompare(right.disc.album)
      );
    }
    const visibleArtists = new Set(items.map(({ disc }) => disc.artist)).size;
    count.textContent = items.length + (term ? ' 张符合' : ' 张收藏') + ' · ' + visibleArtists + ' 位艺人';
    empty.hidden = items.length > 0;
    empty.textContent = '没找到符合的唱片。';

    const rows = document.createDocumentFragment();
    for (let i = 0; i < items.length; i += currentColumns) {
      const row = document.createElement('div');
      row.className = 'disc-shelf__row';
      for (const { card } of items.slice(i, i + currentColumns)) row.append(card);
      rows.append(row);
    }
    grid.replaceChildren(rows);
    grid.classList.add('disc-shelf__grid--rows');
  }

  function open(record, updateHash) {
    const { card, disc } = record;
    const cover = card.querySelector('img');
    details.image.hidden = !cover;
    if (cover) {
      details.image.src = cover.src;
      details.image.alt = disc.album;
    } else {
      details.image.removeAttribute('src');
      details.image.alt = '';
    }
    details.title.textContent = disc.album;
    details.artist.textContent = [disc.artist, disc.year].filter(Boolean).join(' · ');
    details.list.replaceChildren();
    for (const [key, label] of [['ver', '版本'], ['status', '状态'], ['added', '收录日期']]) {
      if (!disc[key]) continue;
      const term = document.createElement('dt');
      term.textContent = label;
      const description = document.createElement('dd');
      description.textContent = disc[key];
      details.list.append(term, description);
    }
    details.memo.hidden = !disc.memo;
    details.memo.textContent = disc.memo || '';
    const wall = card.querySelector('.disc-shelf__wallhref');
    details.links.replaceChildren();
    details.links.hidden = !wall;
    if (wall) {
      const link = document.createElement('a');
      link.href = wall.content.textContent.trim();
      link.textContent = '去唱片墙看摘录和翻译 ›';
      details.links.appendChild(link);
    }
    // Allow comparing physical editions of the same album without losing the shelf filter.
    const editions = document.getElementById('js-disc-editions');
    editions.replaceChildren();
    editions.hidden = copies.get(albumKey(disc)) < 2;
    if (!editions.hidden) {
      const heading = document.createElement('strong');
      heading.textContent = '柜里的其他版本';
      editions.append(heading);
      records.filter(r => r !== record && albumKey(r.disc) === albumKey(disc)).forEach(r => {
        const button = document.createElement('button');
        button.type = 'button';
        const img = r.card.querySelector('img');
        if (img) button.append(img.cloneNode());
        const edition = r.card.querySelector('.disc-shelf__edition').textContent;
        button.append(edition || r.disc.ver || r.disc.album);
        button.title = r.disc.ver || r.disc.album;
        button.addEventListener('click', () => {
          open(r, true);
          view.scrollTop = 0;
          view.querySelector('.disc-shelf-detail__close').focus({preventScroll:true});
        });
        editions.append(button);
      });
    }
    active = card;
    if (!view.open) view.showModal();
    if (updateHash) history.replaceState(null, '', '#' + card.id);
  }

  function followAnchor() {
    const anchor = location.hash.slice(1);
    if (byAnchor.has(anchor)) {
      open(byAnchor.get(anchor), false);
    } else {
      if (view.open) view.close();
      if (anchor.startsWith('band-')) {
        const entry = records.find(record => record.card.dataset.band === anchor && record.card.isConnected);
        if (entry) entry.card.scrollIntoView({ block: 'start' });
      }
    }
  }

  // Catch the direction of the light on the disc, never on the printed cover.
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  function glint(event) {
    if (still.matches || event.pointerType === 'touch') return;
    const surface = event.target.closest('.disc-shelf__open, .disc-shelf-detail__panel');
    if (!surface) return;
    const box = surface.getBoundingClientRect();
    const angle = Math.atan2(event.clientY - box.top - box.height/2, event.clientX - box.left - box.width/2);
    surface.style.setProperty('--glint', (angle * 0.65) + 'rad');
  }
  grid.addEventListener('pointermove', glint);
  view.addEventListener('pointermove', glint);
  root.addEventListener('click', event => {
    const button = event.target.closest('.disc-shelf__open');
    if (button) open(byAnchor.get(button.closest('.disc-shelf__record').id), true);
  });
  view.addEventListener('click', event => { if (event.target === view) view.close(); });
  view.addEventListener('close', () => {
    if (active && location.hash === '#' + active.id) history.replaceState(null, '', location.pathname + location.search);
    if (active && active.isConnected) active.querySelector('button').focus({ preventScroll: true });
    active = null;
  });
  window.addEventListener('hashchange', followAnchor);
  window.addEventListener('resize', () => { if (cols() !== currentColumns) render(); });
  query.form.addEventListener('submit', event => event.preventDefault());
  query.addEventListener('input', render);
  artist.addEventListener('change', render);
  order.addEventListener('change', render);
  controls.hidden = false;
  render();
  followAnchor();
})();
