/* Visual state shared by both Arena Guide pages. */
(() => {
  const body = document.body;
  const meta = document.querySelector('meta[name="theme-color"]');
  const syncTheme = () => {
    if (meta) meta.content = body.classList.contains('dark') ? '#0f1013' : '#f4f5f8';
  };
  syncTheme();
  new MutationObserver(syncTheme).observe(body, {attributes:true, attributeFilter:['class']});

  // The dock communicates which part of the guide is currently on screen.
  if (!body.classList.contains('shop-page')) {
    const home = document.querySelector('.bottom-home');
    const video = document.querySelector('.bottom-nav a[href="#video-guide"]');
    const updateDock = () => {
      const section = document.getElementById('video-guide');
      const rect = section?.getBoundingClientRect();
      const inVideo = rect && rect.top < innerHeight * .55 && rect.bottom > innerHeight * .35;
      const atTop = scrollY < 200;
      home?.classList.toggle('is-current', atTop);
      video?.classList.toggle('is-current', Boolean(inVideo));
    };
    let scheduled = false;
    addEventListener('scroll', () => {
      if (scheduled) return;
      scheduled = true;
      requestAnimationFrame(() => {updateDock(); scheduled = false;});
    }, {passive:true});
    addEventListener('resize', updateDock, {passive:true});
    updateDock();
  }
})();
