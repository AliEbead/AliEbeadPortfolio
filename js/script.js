const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const safeHex = c => /^#[0-9a-f]{3,8}$/i.test(c) ? c : '#00b8a9';

// 1. إمالة الكروت عند حركة الماوس
document.querySelectorAll('.card').forEach(el => {
  if (still) return;
  el.onpointermove = e => {
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - .5;
    const y = (e.clientY - r.top) / r.height - .5;
    el.style.transform = `rotateY(${x * 18}deg) rotateX(${-y * 18}deg)`;
  };
  el.onpointerleave = () => { el.style.transform = ''; };
});

// 2. مشهد Three.js ثلاثي الأبعاد
let paintScreen = () => {};
try {
  const canvasC = document.getElementById('c');
  const renderer = new THREE.WebGLRenderer({ canvas: canvasC, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(40, 1, .1, 100), stack = new THREE.Group();
  cam.position.z = 13;
  scene.add(stack);

  const shapes = Array.from({ length: 14 }, (_, i) => {
    const o = new THREE.Mesh(
      [new THREE.IcosahedronGeometry(.45), new THREE.TorusGeometry(.4, .13, 8, 24), new THREE.OctahedronGeometry(.5)][i % 3],
      new THREE.MeshBasicMaterial({ color: [0xff6b4a, 0xc6f432, 0x00b8a9][i % 3], wireframe: true })
    );
    o.position.set((Math.random() - .5) * 16, (Math.random() - .5) * 10, -2 - Math.random() * 5);
    scene.add(o);
    return o;
  });

  const box = (w, h, color, x, y, z, parent) => {
    const g = new THREE.BoxGeometry(w, h, .12);
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color, transparent: true, opacity: .92 }));
    m.position.set(x, y, z);
    m.add(new THREE.LineSegments(new THREE.EdgesGeometry(g), new THREE.LineBasicMaterial({ color: 0x06302b })));
    parent.add(m);
    return m;
  };

  const layers = [0, 1, 2].map(() => {
    const g = new THREE.Group();
    g.position.y = .6;
    stack.add(g);
    return g;
  });

  box(5, 3.4, 0x00806c, 0, .2, 0, layers[0]);
  box(.6, .9, 0x00806c, 0, -1.9, 0, layers[0]);
  box(2.2, .22, 0x00806c, 0, -2.4, 0, layers[0]);
  const keys = box(4, 1.3, 0x6fe7dd, -.3, -2.8, 1.3, layers[0]);
  keys.rotation.x = -1.25;
  for (let r = 0; r < 3; r++) for (let k = 0; k < 9; k++) box(.3, .24, 0xffffff, -1.6 + k * .4, .35 - r * .35, .14, keys);
  box(.5, .8, 0xff6b4a, 2.4, -2.8, 1.3, layers[0]).rotation.x = -1.25;
  box(4.6, 3, 0x06302b, 0, .2, .1, layers[1]);

  const cv = document.createElement('canvas');
  cv.width = 512; cv.height = 330;
  const q = cv.getContext('2d'), tex = new THREE.CanvasTexture(cv);
  tex.minFilter = THREE.LinearFilter;
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(4.5, 2.9), new THREE.MeshBasicMaterial({ map: tex }));
  screen.position.set(0, .2, .22);
  layers[2].add(screen);

  const code = "const dev = {\n  name: 'Ali Ebead',\n  skills: ['HTML', 'CSS', 'JS', 'React'],\n};\n\nfunction build(idea) {\n  return animate(design(idea));\n}\n\nbuild('your website');";
  const rect = (c, x, y, w, h) => { q.fillStyle = c; q.fillRect(x, y, w, h); };
  const text = (t, x, y, size, c) => { q.fillStyle = c; q.font = `bold ${size}px ${size > 20 ? 'sans-serif' : 'monospace'}`; q.fillText(t, x, y); };
  let tick = still ? code.length + 1 : 0;

  paintScreen = () => {
    if (tick < code.length + 20) {
      rect('#06302b', 0, 0, 512, 330);
      code.slice(0, tick).split('\n').forEach((l, i) => text(l, 24, 38 + i * 29, 20, ['#c6f432', '#e9fff7', '#6fe7dd', '#ffab91'][i % 4]));
    } else {
      rect('#e9fff7', 0, 0, 512, 330);
      rect('#06302b', 0, 0, 512, 34);
      ['#ff6b4a', '#ffd166', '#c6f432'].forEach((c, i) => rect(c, 14 + i * 22, 11, 12, 12));
      text('Ali Ebead', 24, 66, 18, '#06302b');
      text('Interfaces with', 24, 128, 40, '#06302b');
      text('depth.', 24, 172, 40, '#00806c');
      rect('#06302b', 24, 192, 140, 34);
      text('See my work', 40, 214, 16, '#e9fff7');
      ['#ffab91', '#c6f432', '#6fe7dd'].forEach((c, i) => rect(c, 24 + i * 158, 248, 144, 66));
    }
    tex.needsUpdate = true;
  };
  paintScreen();

  const codeTimer = !still ? setInterval(() => {
    if (document.hidden) return;
    tick = (tick + 2) % (code.length + 120);
    paintScreen();
  }, 80) : null;

  let mx = 0, my = 0, s = 0;
  addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; }, { passive: true });
  function size() {
    const w = innerWidth, h = innerHeight;
    renderer.setSize(w, h, false);
    cam.aspect = w / h;
    cam.updateProjectionMatrix();
    stack.position.x = w > 700 ? (document.documentElement.lang === 'ar' ? -3.4 : 3.4) : 0;
  }
  addEventListener('resize', () => { size(); if (still) draw(0); });
  size();

  function draw(t) {
    if (document.hidden && !still) return;
    const p = Math.min(scrollY / innerHeight, 1);
    s += (p - s) * .08;
    layers.forEach((g, i) => {
      g.position.z = (i - 1) * s * 2.2;
      g.position.y = .6 + (still ? 0 : Math.sin(t / 900) * .12);
    });
    stack.rotation.y = -.6 + (still ? 0 : mx * .7 + s * 1.2);
    stack.rotation.x = .15 + (still ? 0 : my * .4);
    stack.scale.setScalar(1 - s * .3);
    canvasC.style.opacity = scrollY > innerHeight * .6 ? .3 : '';
    if (!still) shapes.forEach((o, i) => {
      o.rotation.x = t / 1400 + i;
      o.rotation.y = t / 1800 + i;
      o.position.y = ((i * 1.7 + t / 2500 + scrollY / 250) % 12) - 6;
    });
    renderer.render(scene, cam);
  }
  if (still) { draw(0); addEventListener('scroll', () => draw(0), { passive: true }); }
  else renderer.setAnimationLoop(draw);
  addEventListener('pagehide', () => { if (codeTimer) clearInterval(codeTimer); });
} catch {
  document.getElementById('c')?.remove();
}

// 3. تأثير الشرارات (Canvas #fx)
(() => {
  if (still) return;
  const c = document.getElementById('fx'), x = c.getContext('2d');
  const colors = ['#ff6b4a', '#ff9f1c', '#00b8a9', '#c6f432'];
  let bits = [];
  const size = () => { c.width = innerWidth; c.height = innerHeight; };
  addEventListener('resize', size); size();
  const add = (px, py, n, v) => {
    for (let i = 0; i < n; i++) bits.push({ x: px, y: py, dx: (Math.random() - .5) * v, dy: (Math.random() - .5) * v, l: 1, r: 3 + Math.random() * 5, c: colors[Math.random() * 4 | 0] });
  };
  addEventListener('pointermove', e => add(e.clientX, e.clientY, 2, 2), { passive: true });
  addEventListener('pointerdown', e => add(e.clientX, e.clientY, 45, 11), { passive: true });
  (function draw() {
    if (!document.hidden) {
      x.clearRect(0, 0, c.width, c.height);
      if (Math.random() < .25) add(Math.random() * c.width, Math.random() * c.height, 1, .6);
      bits = bits.filter(b => (b.l -= .016) > 0).slice(-300);
      bits.forEach(b => {
        b.x += b.dx; b.y += b.dy - .3;
        const r = b.r * b.l;
        x.globalAlpha = b.l; x.fillStyle = b.c; x.shadowColor = b.c; x.shadowBlur = 12;
        x.beginPath(); x.moveTo(b.x, b.y - r * 1.8); x.quadraticCurveTo(b.x, b.y, b.x + r * 1.8, b.y);
        x.quadraticCurveTo(b.x, b.y, b.x, b.y + r * 1.8); x.quadraticCurveTo(b.x, b.y, b.x - r * 1.8, b.y);
        x.quadraticCurveTo(b.x, b.y, b.x, b.y - r * 1.8); x.fill();
      });
    }
    requestAnimationFrame(draw);
  })();
})();

// 4. شريط التقدم + الظهور عند التمرير
const bar = document.getElementById('bar');
addEventListener('scroll', () => {
  const h = document.documentElement;
  bar.style.transform = `scaleX(${scrollY / (h.scrollHeight - h.clientHeight || 1)})`;
}, { passive: true });
const io = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
}), { threshold: .2 });
document.querySelectorAll('h2,li,.split p,.rail').forEach(el => io.observe(el));

// 5. الروبوت المساعد وحركة العينين والسحب
const bot = color => {
  const c = safeHex(color);
  return `<svg class="bot" viewBox="0 0 100 120" aria-hidden="true" stroke="#06302b" stroke-width="3"><path d="M50 20V7"/><circle cx="50" cy="7" r="5" fill="#ff6b4a"/><rect x="14" y="20" width="72" height="48" rx="18" fill="${c}"/><rect x="23" y="29" width="54" height="29" rx="12" fill="#06302b"/><g class="eyes" fill="#e9fff7" stroke="none"><circle class="lid" cx="39" cy="43" r="6"/><circle class="lid" cx="61" cy="43" r="6"/></g><rect x="28" y="72" width="44" height="34" rx="12" fill="${c}"/><path d="M28 80L12 94M38 106v10M62 106v10" stroke-linecap="round" stroke-width="7" stroke="${c}"/><path class="arm" d="M72 80L92 66" stroke-linecap="round" stroke-width="7" stroke="${c}"/><text x="50" y="94" text-anchor="middle" font-size="14" stroke="none" fill="#06302b">&lt;/&gt;</text></svg>`;
};
document.querySelectorAll('[data-bot]').forEach(el => el.insertAdjacentHTML('afterbegin', bot(el.dataset.bot)));
addEventListener('pointermove', e => document.querySelectorAll('.eyes').forEach(g => {
  const r = g.ownerSVGElement.getBoundingClientRect();
  const a = Math.atan2(e.clientY - r.top - r.height / 3, e.clientX - r.left - r.width / 2);
  g.style.transform = `translate(${Math.cos(a) * 4}px,${Math.sin(a) * 3}px)`;
}), { passive: true });

const sayBubble = document.getElementById('say');
setTimeout(() => { sayBubble.hidden = true; }, 6000);

(() => {
  const b = document.getElementById('buddy'), s = document.getElementById('say');
  let start = null, moved = false;
  const clamp = (v, max) => Math.max(4, Math.min(v, max - 4));
  const place = (x, y) => {
    x = clamp(x, document.documentElement.clientWidth - b.offsetWidth);
    y = clamp(y, innerHeight - b.offsetHeight);
    Object.assign(b.style, { left: x + 'px', top: y + 'px', right: 'auto', bottom: 'auto' });
    follow();
  };
  const follow = () => {
    if (!b.style.left || s.hidden) return;
    const r = b.getBoundingClientRect();
    Object.assign(s.style, { right: 'auto', bottom: 'auto', left: clamp(r.right - s.offsetWidth, document.documentElement.clientWidth - s.offsetWidth) + 'px', top: (r.top > s.offsetHeight + 12 ? r.top - s.offsetHeight - 8 : r.bottom + 8) + 'px' });
  };
  b.addEventListener('pointerdown', e => { const r = b.getBoundingClientRect(); start = { x: e.clientX, y: e.clientY, dx: e.clientX - r.left, dy: e.clientY - r.top }; moved = false; b.setPointerCapture(e.pointerId); });
  b.addEventListener('pointermove', e => { if (!start) return; if (Math.hypot(e.clientX - start.x, e.clientY - start.y) > 6) moved = true; if (moved) place(e.clientX - start.dx, e.clientY - start.dy); });
  b.addEventListener('pointerup', () => { start = null; });
  b.addEventListener('pointercancel', () => { start = null; });
  b.addEventListener('click', e => { if (moved) { e.stopImmediatePropagation(); moved = false; } }, true);
  b.addEventListener('keydown', e => {
    const d = { ArrowLeft: [-20, 0], ArrowRight: [20, 0], ArrowUp: [0, -20], ArrowDown: [0, 20] }[e.key];
    if (!d) return; e.preventDefault(); const r = b.getBoundingClientRect(); place(r.left + d[0], r.top + d[1]);
  });
  addEventListener('resize', () => { if (b.style.left) place(parseFloat(b.style.left), parseFloat(b.style.top)); });
})();

// 6. الثيم والآلة الكاتبة ونسخ الإيميل وزر العودة للأعلى
(() => {
  const $ = s => document.querySelector(s), root = document.documentElement;
  const button = (text, parent, fn) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'tool'; b.textContent = text; b.onclick = () => fn(b);
    parent.append(b); return b;
  };
  button('Switch theme', $('nav'), () => {
    const dark = root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
    root.dataset.theme = dark ? 'light' : 'dark';
  });
  const line = document.createElement('p');
  const words = ['React apps.', 'Bootstrap layouts.', 'smooth animation.', 'accessible websites.'];
  line.setAttribute('aria-label', 'I build React apps, Bootstrap layouts, animation and accessible websites.');
  $('h1').after(line);
  if (still) line.textContent = 'I build ' + words[0];
  else {
    let w = 0, n = 0, d = 1;
    (function type() {
      n += d;
      const ar = root.lang === 'ar', list = ar ? ['تطبيقات React.', 'تصميمات Bootstrap.', 'حركات سلسة.', 'مواقع سهلة الاستخدام.'] : words;
      line.textContent = (ar ? 'أنا أبني ' : 'I build ') + list[w].slice(0, n) + '|';
      let wait = d > 0 ? 90 : 40;
      if (n >= list[w].length) { d = -1; wait = 1400; } else if (n === 0) { d = 1; w = (w + 1) % words.length; }
      setTimeout(type, wait);
    })();
  }
  button('Copy email address', $('#contact .actions'), async b => {
    try { await navigator.clipboard.writeText('aliebead65@gmail.com'); b.textContent = root.lang === 'ar' ? 'تم النسخ' : 'Copied'; }
    catch { b.textContent = 'aliebead65@gmail.com'; }
  });
  const top = button('Back to top', document.body, () => scrollTo({ top: 0, behavior: 'smooth' }));
  top.id = 'top';
  const links = [...document.querySelectorAll('nav a[href^="#"]')].filter(a => a.hash.length > 1);
  const spy = () => {
    top.hidden = scrollY < innerHeight;
    let cur; links.forEach(a => { const s = $(a.hash); if (s && s.getBoundingClientRect().top < innerHeight / 2) cur = a; });
    links.forEach(a => a.classList.toggle('on', a === cur));
  };
  addEventListener('scroll', spy, { passive: true }); spy();
})();

// 7. الشات بوت + اقتراحات سريعة
(() => {
  const answers = [
    [/whats\s?app/, 'Tap “Chat on WhatsApp” in the contact section, or open https://wa.me/message/PL7FFDCUSSBYO1'],
    [/\b(hi|hello|hey)\b/, 'Hello! What would you like to know?'],
    [/email|contact|reach|hire/, 'Email aliebead65@gmail.com to get in touch.'],
    [/skill|your tools|html|css|javascript|react|bootstrap|ai tools/, 'I use HTML, CSS, JavaScript, React, Bootstrap and AI tools.'],
    [/project|work(s)? (have|did)|portfolio/, 'My projects are Fajr (https://fajr-alpha.vercel.app/) and the Sarab restaurant website (https://restaurant-alpha-two-75.vercel.app/).'],
    [/freelance|available|job|full.?time/, 'Yes, open to freelance and full-time roles.'],
    [/phone|mobile/, 'Yes, every build is tested on small screens.'],
    [/design/, 'Yes, I can build from a design file or a rough sketch.'],
    [/price|your rate|website cost|cost of a (web)?site/, 'It depends on the project. Send an email with your goal and deadline.']
  ];
  const $ = s => document.querySelector(s), chat = $('#chat'), log = $('#log'), input = $('#ask input'), quick = $('#quick-tips');
  const appendLinkedText = (container, text) => {
    const urlRe = /(https?:\/\/[^\s]+)/g;
    let last = 0, m;
    while ((m = urlRe.exec(text)) !== null) {
      if (m.index > last) container.append(text.slice(last, m.index));
      const a = document.createElement('a');
      a.href = m[0]; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.textContent = m[0];
      container.append(a);
      last = m.index + m[0].length;
    }
    if (last < text.length) container.append(text.slice(last));
  };
  const say = (who, text) => {
    const p = document.createElement('p'), b = document.createElement('b');
    b.textContent = who + ': '; p.append(b); appendLinkedText(p, text);
    log.append(p); log.scrollTop = log.scrollHeight;
    return p;
  };
  ['Skills', 'Projects', 'Freelance', 'Contact'].forEach(label => {
    const btn = document.createElement('button');
    btn.type = 'button'; btn.textContent = label;
    btn.onclick = () => { input.value = label; $('#ask').requestSubmit(); };
    quick.append(btn);
  });
  const buddy = $('#buddy');
  buddy.onclick = () => { $('#say').hidden = true; chat.hidden = !chat.hidden; if (!chat.hidden) input.focus(); };
  chat.onkeydown = e => { if (e.key === 'Escape') chat.hidden = true; };
  $('#ask').onsubmit = async e => {
    e.preventDefault(); const t = input.value.trim(); if (!t) return; input.value = '';
    const ar = /[\u0600-\u06FF]/.test(t) || (document.documentElement.lang === 'ar' && !/[a-z]/i.test(t));
    say(ar ? 'أنت' : 'You', t);
    const q = t.toLowerCase().replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[\u064B-\u0652]/g, '');
    const wa = 'https://wa.me/message/PL7FFDCUSSBYO1';
    const arabic = [
      [/واتس|تواصل|اتواصل|ايميل|بريد|رقم|اكلم|كلمك/, 'تواصل مع علي على الإيميل aliebead65@gmail.com أو واتساب: ' + wa],
      [/(الموقع|موقعك).*(يقدم|بيقدم|عن|ايه|فيه)|(يقدم|بيقدم|فايده|ما هو|ايه هو|عن ايه).*(الموقع|موقع)|خدمات|خدماتك|بتقدم|ماذا تقدم/, 'هذا موقع علي عبيد، مطور واجهات أمامية. تجد فيه مهاراته ومشاريعه (فجر ومطعم سراب) وطريقة التواصل معه لعمل موقع لك.'],
      [/مشروع|مشاريع|اعمال|شغلك|فجر|مطعم|سراب/, 'مشاريع علي: فجر https://fajr-alpha.vercel.app/ لمساعدة المصابين بإدمان الإباحية، وموقع مطعم سراب https://restaurant-alpha-two-75.vercel.app/'],
      [/مهار|ادوات|تقني|لغات|بتعرف|تعرف ايه|برمج|رياكت|بوتستراب|ذكاء/, 'يستخدم علي HTML و CSS و JavaScript و React و Bootstrap وأدوات الذكاء الاصطناعي.'],
      [/فريلانس|عمل حر|شغل حر|وظيف|متاح|دوام|توظ/, 'نعم، علي متاح للعمل الحر والدوام الكامل.'],
      [/سعر|تكلف|بكام/, 'السعر يعتمد على المشروع. أرسل الهدف والموعد عبر واتساب: ' + wa],
      [/موبايل|هاتف|تليفون|جوال/, 'نعم، تُختبر المواقع على الشاشات الصغيرة.'],
      [/تصميم/, 'نعم، يمكن العمل من ملف تصميم أو رسم مبدئي.'],
      [/مين علي|من هو علي|عن علي|من انت|انت مين|اسمك/, 'أنا ' + (window.botName || 'جعفور') + '، مساعد موقع علي عبيد، مطور واجهات أمامية.'],
      [/مرحبا|اهلا|سلام|ازيك|هاي|صباح|مساء/, 'أهلاً بك! اسألني عن المهارات أو المشاريع أو التواصل.']
    ];
    const hit = (ar ? arabic : answers).find(a => a[0].test(ar ? q : t.toLowerCase()));
    const botLabel = window.botName || 'جعفور';
    const pending = say(botLabel, '...');
    try {
      const res = await fetch('/api/chat', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ message: t }) });
      const data = await res.json();
      if (res.ok && data.reply) { pending.remove(); say(botLabel, data.reply); return; }
    } catch {}
    pending.remove();
    say(botLabel, hit ? hit[1] : ar ? 'مش قادر أجاوب على السؤال ده دلوقتي. جرّب تاني بعد شوية.' : 'I can’t answer that right now. Please try again later.');
  };
})();

// 8. الترجمة (عربي / إنجليزي)
(() => {
  const d = {
    "About": "نبذة عني",
    "Work": "أعمالي",
    "Game": "اللعبة",
    "Contact": "تواصل",
    "Interfaces with depth.": "واجهات ذات عمق.",
    "I’m Ali Ebead, a front-end developer. I build fast, accessible websites that move with purpose.": "أنا علي عبيد، مطور واجهات أمامية. أبني مواقع سريعة وسهلة الاستخدام بحركة هادفة.",
    "See my work": "شاهد أعمالي",
    "Ali Ebead": "علي عبيد",
    "HTML, CSS, JavaScript, React, Bootstrap, AI tools": "HTML، CSS، JavaScript، React، Bootstrap، أدوات الذكاء الاصطناعي",
    "Design sense, developer habits": "حس التصميم وعادات المطور",
    "I turn design files into working products. I care about clear layouts, smooth motion, keyboard access and pages that load quickly on any phone.": "أحوّل التصميمات إلى منتجات تعمل. أهتم بوضوح التخطيط وسلاسة الحركة وسرعة التحميل على أي هاتف.",
    "What I do": "ماذا أقدم",
    "Front-end builds": "تطوير الواجهات",
    "Responsive sites and apps in HTML, CSS, JavaScript and React.": "مواقع وتطبيقات متجاوبة باستخدام HTML و CSS و JavaScript و React.",
    "Motion": "الحركة",
    "CSS and JavaScript animation": "تحريك باستخدام CSS و JavaScript",
    "AI tools": "أدوات الذكاء الاصطناعي",
    "Used to speed up building": "لتسريع العمل",
    "Accessibility": "سهولة الوصول",
    "Semantic HTML and keyboard support": "HTML دلالي ودعم لوحة المفاتيح",
    "Responsive layouts and components": "تخطيطات ومكونات متجاوبة",
    "Selected work": "أعمال مختارة",
    "Fajr (فجر)": "فجر",
    "A website that helps people overcome pornography addiction": "موقع يساعد الناس على التغلب على إدمان الإباحية",
    "Sarab restaurant": "مطعم سراب",
    "Restaurant website with a food menu, offers and a contact form": "موقع مطعم بقائمة طعام وعروض ونموذج تواصل",
    "Meet my build crew": "فريقي المساعد",
    "Keeps layouts lined up on every screen.": "يضبط التخطيط على كل الشاشات.",
    "Makes animation run smoothly.": "يجعل الحركة سلسة.",
    "Hunts bugs before visitors find them.": "يصطاد الأخطاء قبل أن يراها الزوار.",
    "Experiments": "تجارب",
    "Swipe or scroll sideways.": "اسحب أو مرّر جانبياً.",
    "Particle text": "نص جزيئي",
    "Magnetic buttons": "أزرار مغناطيسية",
    "Page transitions": "انتقالات الصفحات",
    "Shader gradients": "تدرجات لونية",
    "How I work": "طريقة عملي",
    "Plan": "التخطيط",
    "Agree on goals, content and deadlines.": "نتفق على الأهداف والمحتوى والمواعيد.",
    "Prototype": "النموذج الأولي",
    "Test layout and motion in the browser early.": "نختبر التخطيط والحركة في المتصفح مبكراً.",
    "Build and launch": "البناء والإطلاق",
    "Ship, check speed and accessibility, then refine.": "نطلق ثم نراجع السرعة وسهولة الوصول ونحسّن.",
    "Tools I use": "الأدوات التي أستخدمها",
    "Common questions": "أسئلة شائعة",
    "Are you open to freelance work?": "هل تقبل العمل الحر؟",
    "Yes. Send an email with your goal and deadline.": "نعم. أرسل هدفك والموعد النهائي.",
    "Do you work from a design file?": "هل تعمل من ملف تصميم؟",
    "Yes, from a design file or a rough sketch.": "نعم، من ملف تصميم أو رسم مبدئي.",
    "Will my site work on phones?": "هل سيعمل موقعي على الهاتف؟",
    "Yes. Every build is tested on small screens.": "نعم. أختبر كل موقع على الشاشات الصغيرة.",
    "Robot battle": "معركة الروبوتات",
    "Pick": "اختر",
    "or": "أو",
    "and fight in a 3D arena.": "وقاتل في حلبة ثلاثية الأبعاد.",
    "Play the game": "لنحارب من أجل البقاء",
    "Let’s build something": "لنبنِ شيئاً معاً",
    "Open to freelance and full-time front-end roles. Fast replies by email or WhatsApp.": "متاح للعمل الحر والدوام الكامل كمطور واجهات أمامية. رد سريع عبر البريد أو واتساب.",
    "Email me": "راسلني",
    "Chat on WhatsApp": "تواصل عبر واتساب",
    "Switch theme": "تغيير المظهر",
    "Copy email address": "نسخ البريد",
    "Back to top": "للأعلى",
    "Ask": "اسأل"
  };

  const root = document.documentElement, done = new Map(), input = document.querySelector('#ask input');
  const btn = document.createElement('button');
  btn.type = 'button'; btn.id = 'langBtn'; btn.className = 'tool'; btn.textContent = 'العربية';
  document.querySelector('nav').append(btn);

  btn.onclick = () => {
    const ar = root.lang !== 'ar';
    root.lang = ar ? 'ar' : 'en';
    root.dir = ar ? 'rtl' : 'ltr';
    btn.textContent = ar ? 'English' : 'العربية';
    if (input) input.placeholder = ar ? 'اكتب سؤالك' : 'Type a question';

    if (ar) {
      const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      let n;
      while ((n = w.nextNode())) {
        const k = n.nodeValue.trim();
        if (Object.hasOwn(d, k)) {
          done.set(n, n.nodeValue);
          n.nodeValue = d[k];
        }
      }
    } else {
      done.forEach((v, n) => { n.nodeValue = v; });
      done.clear();
    }

    if (window.botName) {
      const buddy = document.getElementById('buddy');
      buddy?.setAttribute('aria-label', (ar ? 'اسأل ' : 'Ask ') + window.botName);
    }
    dispatchEvent(new Event('resize'));
  };
})();

// 9. حفظ الإعدادات في localStorage
(() => {
  const get = k => { try { return localStorage.getItem(k); } catch { return null; } };
  const put = (k, v) => { try { localStorage.setItem(k, v); } catch {} };
  const root = document.documentElement, sections = [...document.querySelectorAll('main section')];
  const buttons = [...document.querySelectorAll('nav button')];
  const theme = buttons.find(b => b.textContent === 'Switch theme');
  const lang = document.getElementById('langBtn');

  if (get('theme')) root.dataset.theme = get('theme');
  theme && theme.addEventListener('click', () => put('theme', root.dataset.theme));
  if (lang) {
    if (get('lang') === 'ar') lang.click();
    lang.addEventListener('click', () => put('lang', root.lang));
  }

  const saved = Number(get('section'));
  if (!location.hash && saved > 0 && sections[saved]) {
    history.scrollRestoration = 'manual';
    sections[saved].scrollIntoView({ behavior: 'instant' });
  }
  let timer;
  addEventListener('scroll', () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      let i = 0; sections.forEach((s, n) => { if (s.getBoundingClientRect().top < innerHeight / 2) i = n; });
      put('section', i);
    }, 150);
  }, { passive: true });
})();

// 10. اختيار الروبوت + الاحتفاظ بالفائز من المعركة بعد الريفرش
(() => {
  const cards = [...document.querySelectorAll('.crew>div')];
  const buddy = document.getElementById('buddy');
  const bubble = document.getElementById('say');
  if (!cards.length || !buddy) return;

  let timer;
  const pick = (card, announce) => {
    const name = card.querySelector('h3').textContent;
    const ar = document.documentElement.lang === 'ar';
    window.botName = name;
    buddy.querySelector('svg')?.remove();
    buddy.insertAdjacentHTML('afterbegin', bot(card.dataset.bot));
    buddy.setAttribute('aria-label', (ar ? 'اسأل ' : 'Ask ') + name);
    cards.forEach(c => c.setAttribute('aria-pressed', c === card));
    if (announce && bubble) {
      bubble.textContent = ar ? 'أهلاً، أنا ' + name + '. اضغط عليّ!' : 'Hi, I’m ' + name + '. Tap me!';
      bubble.hidden = false;
      clearTimeout(timer);
      timer = setTimeout(() => { bubble.hidden = true; }, 4000);
    }
  };

  const getWinnerIndex = () => {
    try {
      const raw = localStorage.getItem('winner');
      if (raw === null) return null;
      const idx = Number(raw);
      return Number.isInteger(idx) && idx >= 0 && idx < cards.length ? idx : null;
    } catch {
      return null;
    }
  };

  cards.forEach(c => {
    c.tabIndex = 0;
    c.setAttribute('role', 'button');
    c.onclick = () => pick(c, true);
    c.onkeydown = e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        pick(c, true);
      }
    };
  });

  const applyWinner = announce => {
    const idx = getWinnerIndex();
    pick(cards[idx ?? 0], Boolean(announce && idx !== null));
  };

  applyWinner(false);
  addEventListener('pageshow', () => applyWinner(false));
  addEventListener('storage', e => {
    if (e.key === 'winner') applyWinner(true);
  });
})();
