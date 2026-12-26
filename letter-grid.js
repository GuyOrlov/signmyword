(() => {
  const images = [...document.querySelectorAll('img[src*="-colour/"]')].map(img => {
    const [,lang,letter] = img.src.match(/(asl|bsl)-colour\/([A-Z])\.svg/);
    return {img,lang,letter};
  });
  if (!images.length) return;
  const host = document.querySelector('#hand-settings');
  const sync = host && SignHands.controls(host, () => images[0].lang, render);
  function render() {
    sync?.();
    for (const {img,lang,letter} of images) SignHands.show(img,lang,letter);
    document.querySelectorAll('a[href*="?lang="]').forEach(a => {
      a.href = SignHands.link(new URL(a.href)).href;
    });
  }
  render();
})();
