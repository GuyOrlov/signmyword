(() => {
  'use strict';
  const {prefs,tones,save,link,vector,blob,path,source,show} = SignHands;
  const lang = new URLSearchParams(location.search).get('lang') === 'asl' ? 'asl' : 'bsl';
  const code = lang.toUpperCase();
  const letters = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'];
  const byId = id => document.getElementById(id);
  const left = byId('left'), markers = byId('markers'), compare = byId('compare');
  left.checked = prefs.left;
  markers.checked = prefs.markers;
  markers.parentElement.hidden = lang !== 'bsl';
  byId('alphabet').textContent = code + ' alphabet';
  byId('alphabet').href = './' + lang + '-fingerspelling.html';
  document.title = code + ' hands in colour · SignMyWord';
  document.querySelector('h1').textContent = code + ' hands in colour';
  byId('instruction').textContent = 'Loading drawing…';
  if (lang === 'asl') byId('credits').innerHTML = 'Adapted from <a id="source">wpclipart.com via Wikimedia Commons</a> with new colour, shading and movement arrows.';
  const selected = () => letters.includes(location.hash.slice(1).toUpperCase()) ? location.hash.slice(1).toUpperCase() : 'A';
  function choice(parent, label, callback) {
    const button = document.createElement('button');
    button.setAttribute('aria-label',label);
    button.onclick = callback;
    document.querySelector(parent).append(button);
    return button;
  }
  const thumbnails = letters.map(letter => {
    const button = choice('nav','Letter '+letter,()=>{location.hash = letter;});
    const thumb = new Image();
    thumb.alt = '';
    button.append(thumb,letter);
    return thumb;
  });
  const swatches = tones.map(([name,colour],i) => {
    const button = choice('.swatches',name,()=>{ prefs.tone=i; change(); });
    button.style.setProperty('--tone', i === 5 ? 'linear-gradient(135deg,#fff 50%,#132540 50%)' : colour);
    button.title = name;
    return button;
  });
  let revision = 0;
  function change() {
    prefs.left = left.checked;
    prefs.markers = markers.checked;
    save();
    refresh();
  }
  function refresh() {
    swatches.forEach((button,i) => button.setAttribute('aria-pressed',i===prefs.tone));
    byId('toneName').textContent = ' · ' + tones[prefs.tone][0];
    thumbnails.forEach((img,i) => show(img,lang,letters[i]));
    render();
  }
  async function render() {
    const now = ++revision;
    const letter = selected();
    const download = byId('download'), large = byId('large');
    const other = lang === 'bsl' ? 'asl' : 'bsl';
    byId('switch').textContent = 'View in ' + other.toUpperCase();
    byId('switch').href = SignHands.studio(other,letter);
    byId('alphabet').href = link(new URL('./'+lang+'-fingerspelling.html',location.href)).href;
    thumbnails.forEach((img,i) => {
      const active = letters[i] === letter;
      img.parentElement.setAttribute('aria-pressed',active);
      if (active) {
        const nav = document.querySelector('nav');
        nav.scrollLeft = img.parentElement.offsetLeft - (nav.clientWidth-img.parentElement.offsetWidth)/2;
      }
    });
    byId('letter').textContent = 'Letter ' + letter;
    byId('source').href = source(lang,letter);
    byId('feedback').href = 'mailto:guyorlov@gmail.com?subject=' + encodeURIComponent(code+' fingerspelling feedback · '+letter);
    byId('before').hidden = byId('after').hidden = !compare.checked;
    document.querySelector('.panel').classList.toggle('compare',compare.checked);
    if (compare.checked) {
      const classic = byId('classic');
      classic.src = path(lang,letter,true);
      classic.alt = 'Original '+code+' '+letter;
      classic.style.transform = prefs.left ? 'scaleX(-1)' : '';
    }
    for (const a of [large,download]) {
      if (a.href.startsWith('blob:')) URL.revokeObjectURL(a.href);
      a.removeAttribute('href');
    }
    const drawing = byId('drawing');
    drawing.alt = code+' '+letter+(prefs.left ? ', left-handed' : ', right-handed');
    drawing.removeAttribute('src');
    byId('instruction').textContent = 'Loading drawing…';
    try {
      const svg = await vector(lang,letter);
      if (revision !== now) return;
      byId('instruction').textContent = svg.querySelector('desc').textContent;
      drawing.src = download.href = URL.createObjectURL(blob(svg));
      download.download = 'SignMyWord-'+code+'-'+letter+(prefs.left ? '-left' : '')+'.svg';
      svg.setAttribute('width','100%');
      svg.setAttribute('height','100%');
      large.href = URL.createObjectURL(blob(svg));
    } catch {
      if (revision !== now) return;
      byId('instruction').textContent = 'Showing the original. Reload to try the colour drawing again.';
      drawing.src = path(lang,letter,true);
    }
  }
  window.addEventListener('hashchange',render);
  byId('reset').onclick = () => {
    SignHands.reset();
    left.checked = prefs.left;
    markers.checked = prefs.markers;
    compare.checked = false;
    refresh();
  };
  compare.onchange = render;
  left.onchange = markers.onchange = change;
  refresh();
})();
