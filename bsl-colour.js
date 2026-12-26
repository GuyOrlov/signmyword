(() => {
  'use strict';
  const letters = [...'ABHJO'];
  const tones = [
    ['Light', '#ffdbb4'], ['Medium light', '#f5bc89'], ['Medium', '#e9a173'],
    ['Medium dark', '#b97249'], ['Dark', '#794733'], ['Black and white', '#ffffff']
  ];
  const byId = id => document.getElementById(id);
  const name = 'signmyword.bslPreview.v1';
  const artworks = new Map();
  const thumbs = new Map();
  const left = byId('left'), markers = byId('markers'), compare = byId('compare');
  let tone = 2;
  try {
    const prefs = JSON.parse(localStorage.getItem(name) || '{}');
    if (Number.isInteger(prefs.tone) && tones[prefs.tone]) tone = prefs.tone;
    left.checked = prefs.left === true;
    markers.checked = prefs.markers !== false;
  } catch { /* Private browsing can disable storage. */ }

  function selected() {
    const id = location.hash.slice(1).toUpperCase();
    return letters.includes(id) ? id : 'A';
  }
  function choice(parent, label, callback) {
    const button = document.createElement('button');
    button.setAttribute('aria-label', label);
    button.addEventListener('click', callback);
    document.querySelector(parent).append(button);
    return button;
  }
  for (const letter of letters) {
    const button = choice('nav', 'Letter ' + letter, () => { location.hash = letter; });
    const thumb = new Image();
    thumb.alt = '';
    thumb.src = './assets/bsl-colour/' + letter + '.svg';
    button.append(thumb, letter);
    thumbs.set(letter, thumb);
  }
  const buttons = tones.map(([label, hex], i) => {
    const button = choice('.swatches', label, () => { tone = i; update(); });
    button.style.setProperty('--tone', i === 5 ? 'linear-gradient(135deg,#fff 50%,#132540 50%)' : hex);
    button.title = label;
    return button;
  });
  function customise(original, fullscreen = false) {
    const svg = original.cloneNode(true);
    if (fullscreen) {
      svg.setAttribute('width', '100%');
      svg.setAttribute('height', '100%');
    }
    const hands = svg.querySelector('#hands');
    hands.setAttribute('fill', tones[tone][1]);
    if (left.checked) hands.setAttribute('transform', 'translate(420 0) scale(-1 1)');
    if (!markers.checked) svg.querySelector('#contact')?.remove();
    if (tone === 5) {
      hands.setAttribute('stroke', 'black');
      svg.querySelectorAll('[opacity],[fill-opacity]').forEach(path => {
        if (path.getAttribute('stroke') === 'none') path.remove();
        else path.removeAttribute('opacity');
      });
      svg.querySelectorAll('[stroke="#095ccf"]').forEach(path => path.setAttribute('stroke', 'black'));
    }
    const text = new XMLSerializer().serializeToString(svg);
    return URL.createObjectURL(new Blob([text], {type: 'image/svg+xml'}));
  }
  function update() {
    const letter = selected();
    try {
      localStorage.setItem(name, JSON.stringify({tone, left:left.checked, markers:markers.checked}));
    } catch { /* The current preview still works. */ }
    byId('toneName').textContent = ' · ' + tones[tone][0];
    buttons.forEach((button,i) => button.setAttribute('aria-pressed', i === tone));
    for (const [id, thumb] of thumbs) {
      thumb.parentElement.setAttribute('aria-pressed', letter === id);
      if (!artworks.has(id)) continue;
      if (thumb.src.startsWith('blob:')) URL.revokeObjectURL(thumb.src);
      thumb.src = customise(artworks.get(id));
    }
    byId('letter').textContent = 'Letter ' + letter;
    byId('instruction').textContent = artworks.get(letter)?.querySelector('desc').textContent ||
      'The colour options are unavailable for this letter. Reload the page to try again.';
    const url = thumbs.get(letter).src;
    byId('drawing').src = byId('download').href = url;
    const large = byId('large');
    if (large.href.startsWith('blob:')) URL.revokeObjectURL(large.href);
    large.href = artworks.has(letter) ? customise(artworks.get(letter), true) : url;
    byId('drawing').alt = 'BSL ' + letter + (left.checked ? ', left-handed' : ', right-handed');
    byId('download').download = 'SignMyWord-BSL-' + letter + (left.checked ? '-left' : '') + '.svg';
    byId('source').href = 'https://commons.wikimedia.org/wiki/File:BSL_letter_' + letter + '.svg';
    byId('feedback').href = 'mailto:guyorlov@gmail.com?subject=' + encodeURIComponent('BSL preview feedback · ' + letter);
    byId('before').hidden = byId('after').hidden = !compare.checked;
    document.querySelector('.panel').classList.toggle('compare', compare.checked);
    if (compare.checked) {
      const classic = byId('classic');
      classic.src = './assets/bsl/' + letter + '.svg';
      classic.alt = 'Original BSL ' + letter;
      classic.style.transform = 'scale(' + (left.checked ? '-1.14' : '1.14') + ',1.14)';
    }
  }
  async function load(letter) {
    const response = await fetch('./assets/bsl-colour/' + letter + '.svg');
    if (!response.ok) throw new Error('Missing SVG');
    const doc = new DOMParser().parseFromString(await response.text(), 'image/svg+xml');
    if (!doc.querySelector('svg #hands') || !doc.querySelector('desc')) throw new Error('Invalid SVG');
    artworks.set(letter, doc.documentElement);
  }
  window.addEventListener('hashchange', update);
  [compare, markers, left].forEach(box => box.addEventListener('change', update));
  Promise.allSettled(letters.map(load)).then(update);
})();
