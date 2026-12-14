/* Media-style navigation and article cards, retaining the original guide DOM. */
(() => {
  const $ = s => document.querySelector(s);
  const script = document.currentScript;
  const assets = new URL('../images/', script.src);

  for (const chapter of document.querySelectorAll('.chapter')) {
    const title = chapter.querySelector('h2');
    if (!title) continue;
    const label = chapter.querySelector('.chapter-label');
    const author = document.createElement('div');author.className='media-post-author';
    const avatar = document.createElement('img');avatar.src=new URL('author-alexandr.jpg',assets).href;avatar.alt='';avatar.width=40;avatar.height=40;avatar.loading='lazy';
    const byline = document.createElement('div');const name=document.createElement('strong');name.textContent='Alexandr';byline.append(name);
    if (label) byline.append(label);
    author.append(avatar,byline);title.before(author);
  }
})();
