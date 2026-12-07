/* ==========================================================================
   CYLA & KARIM — BIRTHDAY SURPRISE · EXPERIENCE ENGINE
   All copy comes from content.js. No text is defined or invented here.
   ========================================================================== */
(function () {
  'use strict';

  const CFG = window.CONTENT;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rand = (a, b) => a + Math.random() * (b - a);
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouch = window.matchMedia('(pointer: coarse)').matches;

  /* ------------------------------------------------------------------
     Tiny sound kit (WebAudio, zero assets, mute-able)
  ------------------------------------------------------------------ */
  const Sound = {
    ctx: null, master: null, muted: false,
    init() {
      if (this.ctx) return;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.5;
      this.master.connect(this.ctx.destination);
      try {
        const stored = localStorage.getItem('ck-muted');
        if (stored === '1') this.setMuted(true);
      } catch (e) { /* private mode */ }
    },
    unlock() {
      this.init();
      if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
    },
    setMuted(v) {
      this.muted = v;
      if (this.master) this.master.gain.setTargetAtTime(v ? 0 : 0.5, this.ctx.currentTime, 0.02);
      const btn = $('#soundBtn');
      if (btn) {
        btn.setAttribute('aria-pressed', String(v));
        btn.setAttribute('aria-label', v ? 'Unmute sound' : 'Mute sound');
      }
      try { localStorage.setItem('ck-muted', v ? '1' : '0'); } catch (e) {}
    },
    toggle() { this.setMuted(!this.muted); this.unlock(); if (!this.muted) this.blip(660, 0.05); },
    tone(freq, dur, type = 'sine', vol = 0.18, when = 0, slide = 0) {
      if (this.muted || !this.ctx) return;
      const t = this.ctx.currentTime + when;
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = type;
      o.frequency.setValueAtTime(freq, t);
      if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(vol, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(this.master);
      o.start(t); o.stop(t + dur + 0.02);
    },
    noise(dur = 0.25, vol = 0.16, when = 0) {
      if (this.muted || !this.ctx) return;
      const t = this.ctx.currentTime + when;
      const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const f = this.ctx.createBiquadFilter();
      f.type = 'lowpass'; f.frequency.value = 1400;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      src.connect(f).connect(g).connect(this.master);
      src.start(t);
    },
    blip(f = 740, d = 0.08, type = 'triangle', v = 0.16) { this.tone(f, d, type, v); },
    pop() {
      this.tone(rand(500, 620), 0.07, 'triangle', 0.14, 0, 260);
      this.tone(rand(900, 1050), 0.05, 'sine', 0.06, 0.015);
    },
    whoosh() {
      this.noise(0.32, 0.12);
      this.tone(280, 0.4, 'sawtooth', 0.03, 0, 520);
    },
    boing() {
      this.tone(180, 0.16, 'sine', 0.2, 0, 240);
      this.tone(360, 0.1, 'triangle', 0.08, 0.06, 120);
    },
    sparkle() {
      const base = rand(1200, 1500);
      [0, 0.06, 0.12].forEach((t, i) => this.tone(base * (1 + i * 0.25), 0.14, 'sine', 0.07, t));
    },
    tada() {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
        this.tone(f, 0.5, 'triangle', 0.12, i * 0.09);
        this.tone(f / 2, 0.6, 'sine', 0.07, i * 0.09);
      });
      this.sparkle();
    },
    popMany(n = 8) {
      for (let i = 0; i < n; i++) this.blip(rand(520, 980), 0.06, 'triangle', 0.07);
    }
  };

  /* ------------------------------------------------------------------
     Wipe transition
  ------------------------------------------------------------------ */
  const Wipe = {
    el: null, badge: null, hearts: null, busy: false,
    init() {
      this.el = $('#wipe');
      this.badge = $('#wipeBadge');
      this.hearts = $('#wipeHearts');
      this.badge.src = CFG.stickers[0].src;
    },
    play(x, y, next, opts = {}) {
      if (this.busy) return;
      this.busy = true;
      const el = this.el;
      const maxR = Math.hypot(
        Math.max(x, innerWidth - x),
        Math.max(y, innerHeight - y)
      ) * 1.06;
      el.style.setProperty('--wx', x + 'px');
      el.style.setProperty('--wy', y + 'px');
      el.style.pointerEvents = 'auto';
      this.badge.src = opts.badge || CFG.stickers[Math.floor(Math.random() * CFG.stickers.length)].src;
      this.burst(x, y, opts.color);
      Sound.whoosh();

      const anim = el.animate([
        { clipPath: `circle(0px at ${x}px ${y}px)` },
        { clipPath: `circle(${maxR}px at ${x}px ${y}px)` }
      ], { duration: reduced ? 10 : 640, easing: 'cubic-bezier(.7, 0, .3, 1)', fill: 'forwards' });
      anim.onfinish = () => {
        el.classList.add('is-covered');
        setTimeout(() => {
          next && next();
          requestAnimationFrame(() => {
            const out = el.animate([
              { clipPath: `circle(${maxR}px at 50% 50%)` },
              { clipPath: `circle(0px at 50% 50%)` }
            ], { duration: reduced ? 10 : 700, easing: 'cubic-bezier(.7, 0, .3, 1)', fill: 'forwards' });
            out.onfinish = () => {
              el.classList.remove('is-covered');
              el.style.clipPath = 'circle(0px at 50% 50%)';
              el.style.pointerEvents = 'none';
              el.getAnimations().forEach(a => a.cancel());
              this.busy = false;
            };
          });
        }, opts.hold || 540);
      };
    },
    burst(x, y, color) {
      const cols = ['#fff', '#FFE9A6', '#FFD1E1'];
      const wrap = this.hearts;
      wrap.innerHTML = '';
      const n = reduced ? 0 : 32;
      const maxR = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      for (let i = 0; i < n; i++) {
        const h = document.createElement('span');
        h.className = 'wipe-heart';
        const ang = Math.random() * Math.PI * 2;
        const dist = maxR * rand(0.25, 1.05);
        h.style.cssText = `left:${x}px;top:${y}px;color:${color || cols[i % 3]};--dx:${Math.cos(ang) * dist}px;--dy:${Math.sin(ang) * dist}px;--rot:${rand(-260, 260)}deg;animation-delay:${rand(0, .5)}s;animation-duration:${rand(.9, 1.6)}s;width:${rand(10, 22)}px;height:auto`;
        h.innerHTML = STAR_SVG;
        wrap.appendChild(h);
      }
    }
  };

  const STAR_SVG = '<svg viewBox="0 0 24 24" fill="currentColor" style="width:100%;height:auto;display:block"><path d="M12 1.8l2.7 7.5 7.5 2.7-7.5 2.7-2.7 7.5-2.7-7.5L2 12l7.5-2.7z"/></svg>';

  /* ------------------------------------------------------------------
     Screens
  ------------------------------------------------------------------ */
  let current = 'intro';
  const shown = new Set();

  function activate(name) {
    $$('.screen').forEach(s => s.classList.toggle('is-active', s.dataset.screen === name));
    current = name;
    const scr = $(`#screen-${name}`);
    if (scr) {
      scr.scrollTop = 0;
      if (name === 'gallery') scr.style.overflowY = 'auto';
    }
    document.body.dataset.screen = name;
    if (!shown.has(name)) { shown.add(name); enter(name); }
  }

  function goTo(name, originEl, badge) {
    const x = originEl ? originEl.getBoundingClientRect().left + originEl.getBoundingClientRect().width / 2 : innerWidth / 2;
    const y = originEl ? originEl.getBoundingClientRect().top + originEl.getBoundingClientRect().height / 2 : innerHeight * 0.6;
    Wipe.play(x, y, () => activate(name), { badge });
  }

  /* ------------------------------------------------------------------
     1 · INTRO
  ------------------------------------------------------------------ */
  function buildIntro() {
    const line = $('#introLine');
    line.innerHTML = CFG.intro.text
      .split(' ')
      .map(w => `<span class="w">${escapeHtml(w)}</span>`)
      .join(' ');
    $('#startBtnLabel').textContent = CFG.intro.cta;
    const st = $('#introSticker');
    st.src = CFG.intro.sticker;
  }

  function escapeHtml(s) {
    return s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  $('#startBtn').addEventListener('click', (e) => {
    Sound.unlock();
    Sound.tada();
    Sound.pop();
    goTo('birthday', e.currentTarget, CFG.intro.sticker);
  });

  /* ------------------------------------------------------------------
     2 · BIRTHDAY MESSAGE
  ------------------------------------------------------------------ */
  function buildBirthday() {
    const el = $('#birthdayMsg');
    const words = CFG.birthday.text.split(' ');
    el.innerHTML = words.map((w, i) => {
      const num = /^\d+$/.test(w.replace(/[.,!?;:]/g, ''));
      return `<span class="w${num ? ' w--num' : ''}" style="animation-delay:${(0.22 + i * 0.085).toFixed(3)}s">${escapeHtml(w)}</span>`;
    }).join(' ');

    const floaters = $('#birthdayFloaters');
    floaters.innerHTML = '';
    CFG.birthday.floaters.slice(0, 6).forEach((src, i) => {
      const img = document.createElement('img');
      img.className = 'floater';
      img.src = src;
      img.alt = '';
      img.draggable = false;
      img.style.setProperty('--in', (0.5 + i * 0.16) + 's');
      img.style.setProperty('--del', (i * 0.7) + 's');
      img.style.setProperty('--dur', rand(6, 8.5).toFixed(2) + 's');
      img.addEventListener('animationend', function once(ev) {
        if (ev.animationName === 'floatIn') { img.classList.add('is-in'); }
      });
      floaters.appendChild(img);
    });
  }

  $('#toRevealBtn').addEventListener('click', (e) => {
    Sound.blip(880, 0.07);
    goTo('reveal', e.currentTarget, CFG.birthday.floaters[0]);
  });

  /* ------------------------------------------------------------------
     3 · REVEAL
  ------------------------------------------------------------------ */
  let revealTimers = [];
  function enterReveal() {
    revealTimers.forEach(clearTimeout); revealTimers = [];
    const peekL = $('#revealPeekL'), peekR = $('#revealPeekR');
    peekL.src = CFG.birthday.floaters[2] || CFG.intro.sticker;
    peekR.src = CFG.birthday.floaters[1] || CFG.intro.sticker;
    $('#revealTiny').src = CFG.birthday.floaters[0];
    const l1 = $('#revealLine1');
    const l2 = $('#revealLine2');
    l1.classList.remove('is-in');
    l2.classList.remove('is-in');
    l2.innerHTML = '';
    $('#revealLine1Text').textContent = CFG.reveal.line1;
    l2.textContent = CFG.reveal.line2;
    Sound.pop();
    revealTimers.push(setTimeout(() => {
      l1.classList.add('is-in');
      Sound.blip(620, 0.1, 'triangle', 0.14);
    }, 550));
    revealTimers.push(setTimeout(() => {
      document.body.classList.add('shake');
      setTimeout(() => document.body.classList.remove('shake'), 600);
      $('#flash').classList.add('is-on');
      setTimeout(() => $('#flash').classList.remove('is-on'), 700);
      l2.classList.add('is-in');
      Sound.tada();
      Sound.boing();
      sparkleBurst(innerWidth / 2, innerHeight / 2, 26);
      revealTimers.push(setTimeout(() => goTo('blast', $('#revealLine2'), CFG.explosion.stickers[0]), 1750));
    }, 2550));
  }

  /* ------------------------------------------------------------------
     4 · STICKER EXPLOSION
  ------------------------------------------------------------------ */
  let blastTimers = [];
  let flyingNodes = [];

  function enterBlast() {
    blastTimers.forEach(clearTimeout); blastTimers = [];
    Sound.unlock();
    const world = $('#blastWorld');
    world.querySelectorAll('.fly').forEach(n => n.remove());
    flyingNodes = [];
    $('#blastCta').classList.remove('is-in');
    $('#blastDock').classList.remove('is-in');
    $('#blastCtaLabel').textContent = CFG.explosion.nextLabel;
    const cake = $('#cakeWrap');
    cake.classList.remove('is-in');

    blastTimers.push(setTimeout(() => {
      cake.classList.add('is-in');
      Sound.blip(420, 0.12, 'triangle', 0.1);
    }, 120));

    const total = reduced ? 1 : CFG.explosion.stickers.length;
    const cols = 3;
    const rows = 5;
    const cellW = 100 / cols;
    const cellH = 100 / rows;

    const slots = [];
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        slots.push({ x: x * cellW + cellW / 2, y: y * cellH + cellH / 2 });
      }
    }
    // jitter + avoid dead-center (cake) cell
    const placed = slots.map((s, i) => {
      const jx = rand(-cellW * 0.22, cellW * 0.22);
      const jy = rand(-cellH * 0.18, cellH * 0.18);
      let x = clamp(s.x + jx, 11, 89);
      let y = clamp(s.y + jy, 9, 74);
      if (i === 5) { x = rand(50, 56); y = rand(9, 12); }         // just above cake
      if (i === 6) { x = rand(80, 86); y = rand(40, 46); }
      if (i === 7) { x = rand(14, 20); y = rand(42, 48); }
      if (i === 9) { x = rand(50, 54); y = rand(69, 73); }        // bottom, above the dock
      // keep the cake area clear on the third row
      if (y > 36 && y < 64 && x > 24 && x < 76) {
        x = x < 50 ? rand(12, 23) : rand(77, 88);
      }
      return { x, y };
    });

    CFG.explosion.stickers.forEach((src, i) => {
      const slot = placed[i % placed.length];
      const size = rand(74, 124) * (i % 3 === 0 ? 1.18 : 1);
      const el = document.createElement('div');
      el.className = 'fly';
      el.style.setProperty('--x', slot.x + 'vw');
      el.style.setProperty('--y', slot.y + 'vh');
      el.style.setProperty('--size', `min(${size.toFixed(0)}px, ${(size / 5.6).toFixed(1)}vw + ${size * 0.45}px, 30vmin)`);
      el.style.setProperty('--r', rand(-14, 14).toFixed(1) + 'deg');
      el.innerHTML = `<span class="bob" style="--bd:${rand(4.6, 7).toFixed(2)}s;--bdel:${rand(0, 1.4).toFixed(2)}s"><img src="${src}" alt="" draggable="false" decoding="async"></span>`;
      el.addEventListener('click', onStickerBoom, { passive: true });
      world.appendChild(el);
      flyingNodes.push(el);

      const delay = 200 + i * 155;
      blastTimers.push(setTimeout(() => flyIn(el), delay));
    });

    blastTimers.push(setTimeout(() => {
      $('#blastDock').classList.add('is-in');
      $('#blastCta').classList.add('is-in');
    }, 200 + CFG.explosion.stickers.length * 155 + 700));
  }

  function flyIn(el) {
    const dir = Math.floor(rand(0, 8));
    const from = [
      { x: -0.6, y: rand(0.1, 0.9) }, { x: 1.6, y: rand(0.1, 0.9) },
      { x: rand(0.1, 0.9), y: -0.6 }, { x: rand(0.1, 0.9), y: 1.6 },
      { x: -0.4, y: -0.4 }, { x: 1.4, y: -0.4 },
      { x: -0.4, y: 1.4 }, { x: 1.4, y: 1.4 }
    ][dir];
    const dx = (from.x * innerWidth);
    const dy = (from.y * innerHeight);
    const rot0 = rand(-160, 160);
    const overshoot = rand(0.05, 0.13);
    const frames = reduced ? [
      { opacity: 1, transform: 'translate(-50%, -50%) scale(1)' }
    ] : [
      { opacity: 0, transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(.35) rotate(${rot0}deg)` },
      { opacity: 1, offset: 0.55, transform: `translate(calc(-50% + ${-dx * overshoot}px), calc(-50% + ${-dy * overshoot}px)) scale(1.14) rotate(${rot0 * -0.08}deg)` },
      { opacity: 1, transform: 'translate(-50%, -50%) scale(1) rotate(0deg)' }
    ];
    const anim = el.animate(frames, {
      duration: rand(620, 900),
      easing: 'cubic-bezier(.22, 1, .36, 1)',
      fill: 'both'
    });
    el.style.opacity = 0;
    anim.onfinish = () => { el.style.opacity = 1; };
    if (Math.random() < 0.35) setTimeout(() => Sound.blip(rand(600, 900), 0.05, 'triangle', 0.05), 250);
  }

  function onStickerBoom(e) {
    const el = e.currentTarget;
    el.classList.remove('is-boop');
    void el.offsetWidth;
    el.classList.add('is-boop');
    const r = el.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    sparkleBurst(cx, cy, 9);
    Sound.pop();
    const img = el.querySelector('img');
    if (img) {
      const a = img.animate([
        { transform: img.style.transform || 'rotate(0deg)' },
        { transform: 'rotate(16deg) scale(1.25)' },
        { transform: 'rotate(-10deg) scale(1.12)' },
        { transform: img.style.transform || 'rotate(0deg)' }
      ], { duration: 480, easing: 'cubic-bezier(.34,1.56,.64,1)' });
      a.onfinish = () => a.cancel();
    }
  }

  $('#toGalleryBtn').addEventListener('click', (e) => {
    Sound.blip(920, 0.08);
    goTo('gallery', e.currentTarget, CFG.explosion.stickers[0]);
  });

  /* ------------------------------------------------------------------
     5 · GALLERY
  ------------------------------------------------------------------ */
  function buildGallery() {
    const title = $('#galleryTitle');
    const safeTitle = escapeHtml(CFG.gallery.title);
    title.innerHTML = /tiii/i.test(safeTitle)
      ? safeTitle.replace(/(tiii)/i, '<span class="accent">$1</span>')
      : safeTitle;
    const stickers = CFG.stickers;
    $('#headStickerL').src = stickers[Math.min(3, stickers.length - 1)].src;
    $('#headStickerR').src = stickers[Math.min(0, stickers.length - 1)].src;
    Wipe.badge.src = stickers[0].src;

    const grid = $('#stickerGrid');
    grid.innerHTML = '';
    stickers.forEach((s, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'card' + (/\.gif$/i.test(s.src) ? ' is-animated' : '');
      btn.style.setProperty('--ad', (0.06 + i * 0.035).toFixed(3) + 's');
      btn.dataset.index = String(i);
      btn.setAttribute('aria-label', CFG.gallery.openPhrase);
      btn.innerHTML = `<img src="${s.src}" alt="${escapeHtml(s.alt || '')}" loading="lazy" decoding="async" draggable="false">`;
      btn.addEventListener('click', () => openLightbox(i));
      grid.appendChild(btn);
    });
  }

  /* ------------------------------------------------------------------
     6 · LIGHTBOX
  ------------------------------------------------------------------ */
  const lb = {
    open: false, index: 0,
    el: null,
    init() {
      this.el = $('#lightbox');
      $('#lbClose').addEventListener('click', () => this.close());
      $('#lbPrev').addEventListener('click', () => this.step(-1));
      $('#lbNext').addEventListener('click', () => this.step(1));
      this.el.addEventListener('click', (e) => { if (e.target === this.el) this.close(); });
      document.addEventListener('keydown', (e) => {
        if (!this.open) return;
        if (e.key === 'Escape') this.close();
        if (e.key === 'ArrowLeft') this.step(-1);
        if (e.key === 'ArrowRight') this.step(1);
      });
      // swipe
      let sx = 0, sy = 0;
      this.el.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
      this.el.addEventListener('touchend', (e) => {
        if (!this.open) return;
        const dx = e.changedTouches[0].clientX - sx;
        const dy = e.changedTouches[0].clientY - sy;
        if (Math.abs(dx) > 52 && Math.abs(dx) > Math.abs(dy) * 1.4) this.step(dx > 0 ? -1 : 1);
      }, { passive: true });
    },
    show(i) {
      const stickers = CFG.stickers;
      this.index = ((i % stickers.length) + stickers.length) % stickers.length;
      const s = stickers[this.index];
      const img = $('#lbImg');
      img.src = s.src;
      img.alt = s.alt || '';
      img.style.animation = 'none';
      void img.offsetWidth;
      img.style.animation = '';
      const phrase = $('#lbPhrase');
      phrase.textContent = CFG.gallery.openPhrase;
      phrase.classList.remove('is-in');
      void phrase.offsetWidth;
      phrase.classList.add('is-in');
      const count = $('#lbCount');
      const total = stickers.length;
      const MAX = 9;
      let from = 0, to = total;
      if (total > MAX) {
        from = clamp(this.index - 4, 0, total - MAX);
        to = from + MAX;
      }
      let dots = '';
      for (let k = from; k < to; k++) dots += `<span class="lb-dot${k === this.index ? ' is-on' : ''}"></span>`;
      count.innerHTML = dots;
      Sound.pop();
      Sound.blip(rand(700, 820), 0.07, 'sine', 0.08);
    },
    openAt(i) {
      this.open = true;
      this.el.classList.add('is-open');
      this.el.setAttribute('aria-hidden', 'false');
      $('#screen-gallery').style.overflow = 'hidden';
      this.show(i);
      $('#lbClose').focus({ preventScroll: true });
    },
    close() {
      this.open = false;
      this.el.classList.remove('is-open');
      this.el.setAttribute('aria-hidden', 'true');
      $('#screen-gallery').style.overflow = 'auto';
      const card = $(`.card[data-index="${this.index}"]`);
      if (card) card.focus({ preventScroll: true });
      Sound.blip(520, 0.06);
    },
    step(d) {
      this.show(this.index + d);
      const img = $('#lbImg');
      img.animate([
        { opacity: 0, transform: 'translateX(' + (d * 26) + 'px) scale(.92)' },
        { opacity: 1, transform: 'none' }
      ], { duration: 360, easing: 'cubic-bezier(.22,1,.36,1)' });
    }
  };
  function openLightbox(i) { lb.openAt(i); sparkleBurst(innerWidth / 2, innerHeight / 2, 10); }

  /* ------------------------------------------------------------------
     7 · FINALE
  ------------------------------------------------------------------ */
  let finaleBuilt = false;
  function enterFinale() {
    if (finaleBuilt) {
      buildFinaleWords(true);
      buildFinaleStickers();
      return;
    }
    finaleBuilt = true;
    buildFinaleWords(false);
    buildFinaleStickers();
    Sound.tada();
    setTimeout(() => sparkleBurst(innerWidth / 2, innerHeight * 0.35, 30), 500);
  }
  function buildFinaleWords(again) {
    const el = $('#finaleMsg');
    const words = CFG.finale.message.split(' ');
    el.innerHTML = words.map((w, i) =>
      `<span class="w" style="animation-delay:${(0.15 + i * 0.12).toFixed(2)}s">${escapeHtml(w)}</span>`
    ).join(' ');
    const sig = $('#finaleSig');
    sig.textContent = CFG.finale.signature;
    if (again) {
      sig.style.animation = 'none';
      void sig.offsetWidth;
      sig.style.animation = '';
    }
  }
  function buildFinaleStickers() {
    const wrap = $('#finaleStickers');
    wrap.innerHTML = '';
    CFG.finale.stickers.forEach(src => {
      const img = document.createElement('img');
      img.src = src;
      img.alt = '';
      img.draggable = false;
      img.style.setProperty('--dur', rand(5.6, 8.4).toFixed(2) + 's');
      img.style.setProperty('--del', rand(0, 2).toFixed(2) + 's');
      wrap.appendChild(img);
    });
  }

  $('#toFinaleBtn').addEventListener('click', (e) => {
    Sound.blip(980, 0.09);
    goTo('finale', e.currentTarget, CFG.finale.stickers[0]);
  });
  $('#replayBtn').addEventListener('click', (e) => {
    Sound.blip(620, 0.08);
    goTo('blast', e.currentTarget, CFG.explosion.stickers[0]);
  });
  $('#backStickersBtn').addEventListener('click', (e) => {
    Sound.blip(760, 0.08);
    goTo('gallery', e.currentTarget, CFG.stickers[0].src);
  });

  /* ------------------------------------------------------------------
     Entry choreography
  ------------------------------------------------------------------ */
  function enter(name) {
    if (name === 'reveal') enterReveal();
    if (name === 'blast') enterBlast();
    if (name === 'finale') enterFinale();
    if (name === 'gallery') {
      $('#screen-gallery').scrollTop = 0;
    }
  }

  /* ------------------------------------------------------------------
     Sparkles
  ------------------------------------------------------------------ */
  const SPRK_COLORS = ['#F3A45C', '#E9699B', '#F3C34E', '#F08CB4', '#9FD6B4'];
  function sparkleBurst(x, y, n = 12) {
    if (reduced) return;
    for (let i = 0; i < n; i++) {
      const s = document.createElement('span');
      s.className = 'sprk';
      s.innerHTML = Math.random() < 0.5 ? STAR_SVG : HEART_SVG;
      const ang = Math.random() * Math.PI * 2;
      const dist = rand(46, 150);
      s.style.cssText = `left:${x}px;top:${y}px;--dx:${Math.cos(ang) * dist}px;--dy:${Math.sin(ang) * dist}px;--rot:${rand(-200, 200)}deg;--s:${rand(8, 18)}px;--c:${SPRK_COLORS[i % SPRK_COLORS.length]};--d:${rand(.7, 1.15)}s;animation-delay:${rand(0, .12)}s`;
      document.body.appendChild(s);
      setTimeout(() => s.remove(), 1400);
    }
  }
  const HEART_SVG = '<svg viewBox="0 0 24 24" fill="currentColor" style="width:100%;height:auto;display:block"><path d="M12 21s-7.5-4.7-9.7-9A5.4 5.4 0 0 1 12 5.6 5.4 5.4 0 0 1 21.7 12c-2.2 4.3-9.7 9-9.7 9z"/></svg>';

  /* ------------------------------------------------------------------
     Sound button
  ------------------------------------------------------------------ */
  $('#soundBtn').addEventListener('click', () => { Sound.init(); Sound.toggle(); });
  // First real gesture unlocks audio (iOS)
  const unlock = () => { Sound.init(); if (!Sound.muted) Sound.unlock(); window.removeEventListener('pointerdown', unlock); };
  window.addEventListener('pointerdown', unlock, { once: true, passive: true });

  /* ------------------------------------------------------------------
     Boot
  ------------------------------------------------------------------ */
  function boot() {
    Wipe.init();
    lb.init();
    buildIntro();
    buildBirthday();
    buildGallery();
    // prefill the static phrases so they are always present in the DOM
    $('#revealLine1Text').textContent = CFG.reveal.line1;
    $('#revealLine2').textContent = CFG.reveal.line2;
    $('#blastCtaLabel').textContent = CFG.explosion.nextLabel;
    activate('intro');
    // Apply saved mute state
    try { if (localStorage.getItem('ck-muted') === '1') Sound.setMuted(true); } catch (e) {}
    // Prefetch the heaviest screens in idle time
    const idle = window.requestIdleCallback || (fn => setTimeout(fn, 900));
    idle(() => {
      CFG.finale.stickers.forEach(src => { const i = new Image(); i.src = src; });
      CFG.explosion.stickers.forEach(src => { const i = new Image(); i.src = src; });
      CFG.stickers.forEach(s => { const i = new Image(); i.src = s.src; });
    });
    // debug deep-link (?s=blast) handy for testing
    const q = new URLSearchParams(location.search).get('s');
    if (q && ['birthday', 'reveal', 'blast', 'gallery', 'finale'].includes(q)) {
      activate(q);
    }
  }
  boot();
})();
