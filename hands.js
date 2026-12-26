// Shared artwork, preferences and self-contained vector exports.
window.SignHands = (() => {
  'use strict';
  const base = new URL('.', document.currentScript.src);
  const tones = [
    ['Light','#ffdbb4'], ['Medium light','#f5bc89'], ['Medium','#e9a173'],
    ['Medium dark','#b97249'], ['Dark','#794733'], ['Black and white','#ffffff']
  ];
  const key = 'signmyword.bslPreview.v1';
  const prefs = {tone:2, left:false, markers:true};
  try {
    const saved = JSON.parse(localStorage.getItem(key) || '{}');
    if (Number.isInteger(saved.tone) && tones[saved.tone]) prefs.tone = saved.tone;
    prefs.left = saved.left === true;
    prefs.markers = saved.markers !== false;
  } catch { /* Storage may be disabled. */ }
  const params = new URLSearchParams(location.search);
  const style = params.get('hands');
  if (/^[0-5][lr][01]$/.test(style)) {
    prefs.tone = Number(style[0]);
    prefs.left = style[1] === 'l';
    prefs.markers = style[2] === '1';
  }
  function setting() {
    return String(prefs.tone) + (prefs.left ? 'l' : 'r') + Number(prefs.markers);
  }
  function link(url) {
    if (setting() !== '2r1' || style) url.searchParams.set('hands', setting());
    else url.searchParams.delete('hands');
    return url;
  }
  function save() {
    try { localStorage.setItem(key, JSON.stringify(prefs)); } catch {}
    history.replaceState({}, '', link(new URL(location.href)));
  }
  function reset() {
    Object.assign(prefs, {tone:2, left:false, markers:true});
    save();
  }
  function path(lang, letter, original = false) {
    if (!['asl','bsl'].includes(lang) || !/^[A-Z]$/.test(letter)) throw Error('Invalid alphabet letter');
    return new URL('assets/' + lang + (original ? '' : '-colour') + '/' + letter + '.svg', base).href;
  }
  function source(lang, letter) {
    return 'https://commons.wikimedia.org/wiki/File:' +
      (lang === 'bsl' ? 'BSL_letter_' : 'Sign_language_') + letter + '.svg';
  }
  function studio(lang, letter) {
    const url = new URL('bsl-colour.html', base);
    url.searchParams.set('lang', lang);
    url.hash = letter;
    return link(url).href;
  }
  const templates = new Map();
  function load(lang, letter) {
    const url = path(lang, letter);
    if (!templates.has(url)) {
      const task = fetch(url).then(async response => {
        if (!response.ok) throw Error('Missing SVG');
        const doc = new DOMParser().parseFromString(await response.text(),'image/svg+xml');
        if (!doc.querySelector('svg #hands') || !doc.querySelector('desc') ||
            doc.querySelector('script,foreignObject,image,use,style')) throw Error('Unexpected artwork');
        return doc.documentElement;
      }).catch(error => { templates.delete(url); throw error; });
      templates.set(url, task);
    }
    return templates.get(url);
  }
  async function vector(lang,letter,options={...prefs}) {
    const svg = (await load(lang,letter)).cloneNode(true);
    const hands = svg.querySelector('#hands');
    hands.setAttribute('fill', tones[options.tone][1]);
    if (options.left) hands.setAttribute('transform','translate(420 0) scale(-1 1)');
    if (!options.markers) svg.querySelector('#contact')?.remove();
    if (options.tone === 5) {
      if (lang === 'bsl') hands.setAttribute('stroke','black');
      svg.querySelector('.outline')?.setAttribute('fill','black');
      svg.querySelectorAll('[opacity],[fill-opacity]').forEach(item => {
        if (item.getAttribute('stroke') === 'none') item.remove();
        else item.removeAttribute('opacity');
      });
      svg.querySelectorAll('[stroke="#095ccf"]').forEach(item => item.setAttribute('stroke','black'));
    }
    return svg;
  }
  const serialize = node => new XMLSerializer().serializeToString(node);
  const blob = node => new Blob([serialize(node)], {type:'image/svg+xml'});
  const revisions = new WeakMap();
  function show(img,lang,letter) {
    const id = Symbol();
    revisions.set(img,id);
    const current = () => revisions.get(img) === id;
    const fallback = () => {
      if (!current()) return;
      img.onerror = () => {
        img.onerror = null;
        if (!current()) return;
        img.src = source(lang,letter).replace('/wiki/File:', '/wiki/Special:FilePath/');
      };
      img.src = path(lang,letter,true);
      img.style.transform = prefs.left ? 'scaleX(-1)' : '';
    };
    img.style.transform = '';
    img.onerror = fallback;
    if (setting() === '2r1') { img.src = path(lang,letter); img.handReady = Promise.resolve(); }
    else {
      img.removeAttribute('src');
      img.handReady = vector(lang,letter).then(svg => {
        if (current()) img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(serialize(svg));
      }).catch(fallback);
    }
  }
  function controls(host, language, refresh) {
    host.innerHTML = '<div class="hand-palette" role="group" aria-label="Skin tone"></div>' +
      '<label><input type="checkbox" name="mirror"> Left-handed</label>' +
      '<label><input type="checkbox" name="circles"> Contact circles</label>';
    const palette = host.firstElementChild;
    const restore = document.createElement('button');
    restore.type = 'button';
    restore.className = 'hand-reset';
    restore.textContent = 'Reset';
    restore.setAttribute('aria-label', 'Reset hand settings');
    restore.onclick = () => { reset(); refresh(); };
    host.append(restore);
    const left = host.querySelector('[name=mirror]');
    const circles = host.querySelector('[name=circles]');
    function change() {
      prefs.left = left.checked;
      prefs.markers = circles.checked;
      save();
      refresh();
    }
    const swatches = tones.map(([name,colour],index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.title = name;
      button.setAttribute('aria-label',name);
      button.style.setProperty('--swatch',index === 5 ? 'linear-gradient(135deg,#fff 50%,#192943 50%)' : colour);
      button.onclick = () => { prefs.tone = index; change(); };
      palette.append(button);
      return button;
    });
    left.onchange = circles.onchange = change;
    return () => {
      left.checked = prefs.left;
      circles.checked = prefs.markers;
      circles.parentElement.hidden = language() !== 'bsl';
      swatches.forEach((button,i) => button.setAttribute('aria-pressed',i === prefs.tone));
    };
  }
  function download(file,name) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(file);
    a.download = name;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(()=>URL.revokeObjectURL(a.href),60000);
  }
  async function exportWord(lang,word) {
    const words = word.toUpperCase().match(/[A-Z]+/g) || [];
    const letters = [...new Set(words.join(''))];
    if (!letters.length) throw Error('Enter a word first.');
    const code = lang.toUpperCase();
    const drawings = await Promise.all(letters.map(l => vector(lang,l)));
    const cols = Math.min(5,Math.max(...words.map(w=>w.length)));
    const lines = words.flatMap(w=>w.match(/.{1,5}/g));
    const width = Math.max(520,cols*390+48), height = lines.length*380+172;
    const xml = document.implementation.createDocument('http://www.w3.org/2000/svg','svg');
    const root = xml.documentElement;
    function add(parent,name,attributes,text) {
      const node = xml.createElementNS(root.namespaceURI,name);
      for (const [key,value] of Object.entries(attributes)) node.setAttribute(key,value);
      if (text) node.textContent = text;
      parent.append(node);
      return node;
    }
    const label = code + ' · ' + word;
    root.setAttribute('viewBox',[0,0,width,height].join(' '));
    root.setAttribute('font-family','Arial, sans-serif');
    root.setAttribute('fill','#152944');
    add(root,'title',{},label);
    const defs = add(root,'defs',{});
    drawings.forEach((svg,i) => {
      const group = add(defs,'g',{id:'letter-'+letters[i]});
      const hands = xml.importNode(svg.querySelector('#hands'),true);
      hands.removeAttribute('id');
      hands.querySelectorAll('[id]').forEach(node=>node.removeAttribute('id'));
      group.append(xml.importNode(svg.querySelector('metadata'),true),hands);
    });
    add(root,'rect',{width,height,fill:'white'});
    const centre = {'text-anchor':'middle','font-weight':700};
    add(root,'text',{...centre,x:width/2,y:62,'font-size':Math.min(46,Math.floor((width-40)/label.length))},label);
    lines.forEach((line,r) => [...line].forEach((l,c) => {
      const x = (width-line.length*390)/2 + c*390, y = 96+r*380;
      add(root,'rect',{x:x+5,y,width:380,height:365,rx:24,fill:'#f1f6ff'});
      add(root,'use',{href:'#letter-'+l,transform:'translate('+(x+10)+' '+(y+8)+') scale(.88)'});
      add(root,'text',{...centre,x:x+195,y:y+340,'font-size':52},l);
    }));
    const credit = lang === 'bsl' ? 'Adapted from Coloringbuddymike · CC BY-SA 3.0' : 'Adapted from wpclipart.com';
    add(root,'text',{x:width/2,y:height-32,'text-anchor':'middle','font-size':Math.min(24,width/56)},'SignMyWord.com · '+credit+' · signmyword.com/terms.html#artwork');
    download(blob(root),'SignMyWord-'+code+'-'+words.join('-')+'.svg');
  }
  return {tones,prefs,setting,link,save,reset,path,source,studio,vector,blob,show,controls,exportWord};
})();
