(() => {
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');

  function animateIn(element) {
    if (reduceMotion.matches || !element.animate) return;
    element.animate([
      { opacity: .48, transform: 'translateY(7px)' },
      { opacity: 1, transform: 'translateY(0)' },
    ], { duration: 320, easing: 'cubic-bezier(.22,1,.36,1)' });
  }

  function onSwipe(element, step) {
    let origin;
    element.addEventListener('touchstart', event => {
      const touch = event.touches[0];
      origin = event.touches.length === 1 ? [touch.clientX, touch.clientY] : null;
    }, { passive: true });
    element.addEventListener('touchend', event => {
      if (!origin) return;
      const touch = event.changedTouches[0];
      const dx = touch.clientX - origin[0];
      const dy = touch.clientY - origin[1];
      origin = null;
      if (Math.abs(dx) >= 46 && Math.abs(dx) > Math.abs(dy) * 1.5) step(dx < 0 ? 1 : -1);
    }, { passive: true });
    element.addEventListener('touchcancel', () => { origin = null; }, { passive: true });
  }

  document.querySelectorAll('[data-tab-set]').forEach(wrapper => {
    const rail = wrapper.querySelector('[role="tablist"]');
    const tabs = [...rail.querySelectorAll('[role="tab"]')];
    const panels = tabs.map(tab => document.getElementById(tab.getAttribute('aria-controls')));
    let active = -1;

    function select(index, { focus = false, animate = true } = {}) {
      if (index === active) return;
      active = index;
      tabs.forEach((tab, i) => {
        const selected = i === index;
        tab.setAttribute('aria-selected', String(selected));
        tab.tabIndex = selected ? 0 : -1;
        panels[i].hidden = !selected;
      });
      if (focus) tabs[index].focus();
      if (animate) animateIn(panels[index]);
    }

    tabs.forEach((tab, index) => tab.addEventListener('click', () => select(index)));
    rail.addEventListener('keydown', event => {
      const destination = {
        ArrowLeft: (active + tabs.length - 1) % tabs.length,
        ArrowRight: (active + 1) % tabs.length,
        Home: 0,
        End: tabs.length - 1,
      }[event.key];
      if (destination === undefined) return;
      event.preventDefault();
      select(destination, { focus: true });
    });
    if (wrapper.classList.contains('showcase')) {
      panels.forEach(panel => onSwipe(panel, direction => select((active + direction + tabs.length) % tabs.length)));
    }
    select(0, { animate: false });
    rail.hidden = false;
  });

  const work = document.querySelector('.work');
  if (work) {
    const controls = work.querySelector('.project-tools');
    const buttons = [...controls.querySelectorAll('[data-filter]')];
    const cards = [...work.querySelectorAll('[data-project]')];
    const groups = [...work.querySelectorAll('[data-project-group]')];
    const count = controls.querySelector('.project-count');
    controls.hidden = false;
    buttons.forEach(button => button.addEventListener('click', () => {
      if (button.getAttribute('aria-pressed') === 'true') return;
      const category = button.dataset.filter;
      work.dataset.activeFilter = category;
      buttons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
      cards.forEach(card => { card.hidden = category !== 'all' && card.dataset.project !== category; });
      groups.forEach(group => { group.hidden = !group.querySelector('[data-project]:not([hidden])'); });
      const visible = cards.filter(card => !card.hidden);
      count.textContent = `${visible.length} 个项目`;
      visible.forEach(animateIn);
    }));
  }

  const nav = document.querySelector('.home [data-section-nav]');
  if (nav) {
    const links = [...nav.querySelectorAll('a[href^="#"]')];
    const sections = links.map(link => document.getElementById(link.hash.slice(1)));
    let frame;
    function updateNav() {
      frame = undefined;
      const line = nav.closest('header').offsetHeight + 88;
      let current = -1;
      sections.forEach((section,index) => {
        if (section.getBoundingClientRect().top <= line) current = index;
      });
      const aboutIndex = sections.findIndex(section => section.id === 'about');
      const about = sections[aboutIndex]?.getBoundingClientRect();
      if (location.hash === '#about' && about.top < innerHeight * .57 && about.bottom > line) current = aboutIndex;
      else if (scrollY > 0 && innerHeight + scrollY >= document.documentElement.scrollHeight - 4) current = links.length - 1;
      links.forEach((link,index) => {
        if (index === current) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    }
    function queueUpdate() {
      if (!frame) frame = requestAnimationFrame(updateNav);
    }
    addEventListener('scroll', queueUpdate, { passive: true });
    addEventListener('resize', queueUpdate);
    addEventListener('hashchange', queueUpdate);
    if ('ResizeObserver' in window) new ResizeObserver(queueUpdate).observe(document.querySelector('main'));
    updateNav();
  }

  const dialog = document.querySelector('.image-viewer');
  if (!dialog || typeof dialog.showModal !== 'function') return;

  const shell = dialog.querySelector('.viewer-shell');
  const stage = dialog.querySelector('.viewer-stage');
  const image = stage.querySelector('img');
  const status = stage.querySelector('.viewer-status');
  const caption = dialog.querySelector('.viewer-caption');
  const counter = dialog.querySelector('.viewer-count');
  const original = dialog.querySelector('.viewer-original');
  const zoom = dialog.querySelector('.viewer-zoom');
  const steps = [...dialog.querySelectorAll('[data-step]')];
  let trigger, photos, active, fullImage;

  function setZoom(enlarged) {
    stage.classList.toggle('is-zoomed', enlarged);
    zoom.textContent = enlarged ? '还原尺寸' : '放大 2 倍';
    stage.scrollLeft = enlarged ? (stage.scrollWidth - stage.clientWidth) / 2 : 0;
    stage.scrollTop = enlarged ? (stage.scrollHeight - stage.clientHeight) / 2 : 0;
  }

  function show(index) {
    if (index < 0 || index >= photos.length) return;
    active = index;
    const photo = photos[index];
    const thumbnail = photo.querySelector('img');
    setZoom(false);
    image.src = thumbnail.currentSrc || thumbnail.src;
    image.alt = thumbnail.alt;
    caption.textContent = thumbnail.alt;
    counter.textContent = `${index + 1} / ${photos.length}`;
    original.href = photo.href;
    status.textContent = '';
    steps[0].disabled = index === 0;
    steps[1].disabled = index === photos.length - 1;
    if (fullImage) fullImage.removeAttribute('src');
    const pending = new Image();
    fullImage = pending;
    pending.src = photo.href;
    pending.decode().then(() => {
      if (dialog.open && fullImage === pending) image.src = photo.href;
    }).catch(() => {
      if (dialog.open && fullImage === pending) status.textContent = '暂时无法载入原图，可点击下方链接重试。';
    });
    animateIn(image);
  }

  document.addEventListener('click', event => {
    const link = event.target.closest('[data-view-image]');
    if (!link || event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    photos = [...document.querySelectorAll('[data-view-image]')].filter(item => !item.closest('details:not([open])'));
    trigger = link;
    dialog.showModal();
    document.documentElement.classList.add('viewer-open');
    show(photos.indexOf(link));
  });
  steps.forEach(button => button.addEventListener('click', () => show(active + Number(button.dataset.step))));
  dialog.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    show(active + (event.key === 'ArrowRight' ? 1 : -1));
  });
  zoom.addEventListener('click', () => setZoom(!stage.classList.contains('is-zoomed')));
  onSwipe(stage, direction => {
    if (!stage.classList.contains('is-zoomed')) show(active + direction);
  });
  dialog.addEventListener('click', event => {
    if (!shell.contains(event.target)) dialog.close();
  });
  dialog.addEventListener('close', () => {
    document.documentElement.classList.remove('viewer-open');
    const pending = fullImage;
    fullImage = undefined;
    pending?.removeAttribute('src');
    image.removeAttribute('src');
    trigger?.focus({ preventScroll: true });
  });
})();
