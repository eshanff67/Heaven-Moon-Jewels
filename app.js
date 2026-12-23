
(async () => {
const T = await import('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js');

const $ = s => document.querySelector(s);
const view = $('#view');
const drawer = $('#bag');
const PI = Math.PI;
const STEP = PI / 15;
const API='https://heaven-moon-jewels-server.vercel.app/api';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const money = n => '₹' + Number(n || 0).toLocaleString('en-IN');
const CATS = ['Rings', 'Necklaces', 'Earrings', 'Bangles', 'Sets'];

let authBusy = false;
let P = [];
let bag = [];
let edit = null;
let item = null;
let qty = 1;
let pack = 'Signature box';
let authed = !!sessionStorage.getItem('hmj-admin-token');
let customer = null;

try {
    customer = JSON.parse(sessionStorage.getItem('hmj-customer') || 'null');
} catch {
    customer = null;
}

try {
    bag = JSON.parse(localStorage.getItem('hmj-bag') || '[]');
    if (!Array.isArray(bag)) bag = [];
} catch {
    bag = [];
}

/* ---------------- API ---------------- */

const api = async (path, options = {}) => {
    const headers = {
        'Content-Type': 'application/json',
        ...(options.headers || {})
    };

    const token = sessionStorage.getItem('hmj-admin-token');

    if (token) {
        headers.Authorization = 'Bearer ' + token;
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 20000);

    try {
        const response = await fetch(API + path, {
            ...options,
            headers,
            signal: controller.signal
        });

        const data = await response.json().catch(() => ({
            success: false,
            message: 'Invalid server response'
        }));

        if (!response.ok || data.success === false) {
            throw new Error(data.message || 'Request failed');
        }

        return data;
    } catch (error) {
        if (error.name === 'AbortError') {
            throw new Error('Server is taking too long. Please try again.');
        }

        throw error;
    } finally {
        clearTimeout(timeout);
    }
};

const fromDB = x => ({
    id: x._id,
    title: x.name,
    cat: x.category?.name || 'Sets',
    material: x.material || '',
    price: Number(x.price) || 0,
    desc: x.description || '',
    img: x.images?.[0]?.url || ''
});

/* ---------------- PRODUCT ART ---------------- */

const cv = (w, h) => {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return [c, c.getContext('2d')];
};

const load = url => new Promise(resolve => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = url;
});

const art = {};

function draw(g, p) {
    const bg = g.createRadialGradient(300, 300, 20, 300, 375, 520);
    bg.addColorStop(0, '#FFFDF9');
    bg.addColorStop(1, '#E6D8C6');
    g.fillStyle = bg;
    g.fillRect(0, 0, 600, 750);

    const gold = g.createLinearGradient(140, 200, 460, 560);
    ['#8a6424', '#f6dd9a', '#a87f35', '#eccb78', '#765318']
        .forEach((c, i) => gold.addColorStop(i / 4, c));

    const ring = (x, y, rx, ry, width, a = 0, b = 2 * PI) => {
        g.beginPath();
        g.ellipse(x, y, rx, ry, 0, a, b);
        g.lineWidth = width;
        g.strokeStyle = gold;
        g.stroke();
    };

    const gem = (x, y, r, color) => {
        const shade = g.createRadialGradient(x-r/3, y-r/3, 1, x, y, r);
        shade.addColorStop(0, '#fff');
        shade.addColorStop(1, color);
        g.fillStyle = shade;
        g.beginPath();
        g.arc(x, y, r, 0, 7);
        g.fill();
        ring(x, y, r, r, 5);
    };

    const colors = ['#8fc8ff', '#3b62d9', '#efe3d3', '#c23b5e'];
    const color = colors[p.title.length % 4];

    g.shadowColor = '#4a2a1855';
    g.shadowBlur = 30;
    g.shadowOffsetY = 18;

    const category = CATS.indexOf(p.cat);

    if (category === 0) {
        ring(300, 430, 140, 150, 30);
        gem(300, 268, 52, color);
    } else if (category === 1) {
        ring(300, 110, 185, 340, 9, 0, PI);
        gem(300, 495, 46, color);
        gem(300, 438, 13, color);
    } else if (category === 2) {
        for (const x of [195, 405]) {
            gem(x, 230, 22, color);
            ring(x, 315, 26, 62, 9);
            gem(x, 425, 48, color);
        }
    } else {
        ring(300, 380, 195, 135, 40);
        ring(300, 380, 195, 135, 6, 0, 7);

        for (let i = 0; i < 7; i++) {
            const a = PI * (.12 + i * .127);
            gem(
                300 + 195 * Math.cos(a),
                380 + 135 * Math.sin(a),
                15,
                color
            );
        }
    }

    g.shadowColor = 'transparent';
}

async function makeArt(p) {
    const [canvas, context] = cv(600, 750);
    let img = null;

    if (p.img) {
        let url = p.img;

        if (url.startsWith('photo:')) {
            const photos = window.PHOTOS || {};
            url = photos[p.img.slice(6)] || '';
        }

        if (url) img = await load(url);
    }

    if (img) {
        const scale = Math.max(600 / img.width, 750 / img.height);
        context.drawImage(
            img,
            (600 - img.width * scale) / 2,
            (750 - img.height * scale) / 2,
            img.width * scale,
            img.height * scale
        );
    } else {
        draw(context, p);
    }

    art[p.id] = {
        c: canvas,
        url: canvas.toDataURL('image/jpeg', .88)
    };
}

async function loadProducts() {
    const data = await api('/products');

    P = (data.products || []).map(fromDB);

    await Promise.all(P.map(makeArt));

    hang();
    drawBag();
}

/* ---------------- THREE.JS GALLERY ---------------- */

const R = new T.WebGLRenderer({
    canvas: $('#gl'),
    antialias: true
});

const scene = new T.Scene();
const cam = new T.PerspectiveCamera(56, 1, .05, 100);
const frames = new T.Group();

R.setPixelRatio(Math.min(devicePixelRatio, 2));
scene.background = new T.Color('#FAF3E9');
scene.fog = new T.Fog('#FAF3E9', 10, 44);
scene.add(frames);

const tex = canvas => {
    const texture = new T.CanvasTexture(canvas);
    texture.colorSpace = T.SRGBColorSpace;
    texture.anisotropy = R.capabilities.getMaxAnisotropy();
    return texture;
};

const mesh = (geometry, options, y, parent = scene) => {
    const m = new T.Mesh(
        geometry,
        new T.MeshBasicMaterial(options)
    );

    m.position.y = y;
    parent.add(m);
    return m;
};

mesh(
    new T.CylinderGeometry(18, 18, 6.2, 160, 1, true),
    { color: '#F6ECDF', side: T.BackSide },
    3.1
);

mesh(
    new T.CylinderGeometry(12.2, 12.2, 6.2, 120, 1, true),
    { color: '#FBF4EA' },
    3.1
);

mesh(
    new T.CircleGeometry(18, 160),
    { color: '#6E1F31' },
    0
).rotation.x = -PI / 2;

{
    const [canvas, context] = cv(1024, 1024);

    for (let i = 0; i < 48; i++) {
        context.fillStyle = i % 2 ? '#EFE0CC' : '#FBF4EA';
        context.beginPath();
        context.moveTo(512, 512);
        context.arc(
            512, 512, 512,
            i * PI / 24,
            (i + 1) * PI / 24
        );
        context.fill();
    }

    mesh(
        new T.CircleGeometry(18, 160),
        { map: tex(canvas), side: T.BackSide },
        6.2
    ).rotation.x = -PI / 2;
}

for (const [radius, y] of [
    [17.95, .12],
    [12.25, .12],
    [17.95, 4.6],
    [12.25, 4.6],
    [14, .01],
    [16.6, .01]
]) {
    mesh(
        new T.TorusGeometry(radius, .018, 6, 240),
        { color: '#BF9B5A' },
        y
    ).rotation.x = PI / 2;
}

const soft = (rgb, alpha) => {
    const [canvas, context] = cv(256, 256);
    const gradient = context.createRadialGradient(
        128, 128, 30, 128, 128, 128
    );

    gradient.addColorStop(0, `rgba(${rgb},${alpha})`);
    gradient.addColorStop(1, `rgba(${rgb},0)`);

    context.fillStyle = gradient;
    context.fillRect(0, 0, 256, 256);

    return tex(canvas);
};

let hits = [];

function hang() {
    frames.traverse(object => {
        if (object.material) {
            object.material.map?.dispose();
            object.material.dispose();
            object.geometry.dispose();
        }
    });

    frames.clear();
    hits = [];

    if (!P.length) return;

    for (let s = 0; s < 50; s++) {
        const outer = s < 30;
        const k = outer ? s : s - 30;
        const angle = outer ? k * STEP : (k + .5) * PI / 10;
        const radius = outer ? 17.98 : 12.2;
        const p = P[(outer ? k : k + 3) % P.length];
        const group = new T.Group();

        group.position.set(
            radius * Math.cos(angle),
            0,
            radius * Math.sin(angle)
        );

        group.lookAt(
            outer ? 0 : group.position.x * 2,
            0,
            outer ? 0 : group.position.z * 2
        );

        frames.add(group);

        const glow = mesh(
            new T.PlaneGeometry(2.8, 3.1),
            {
                map: soft('255,226,160', .9),
                transparent: true,
                depthWrite: false
            },
            1.98,
            group
        );

        glow.position.z = .006;

        const shadow = mesh(
            new T.PlaneGeometry(1.8, 2.2),
            {
                map: soft('80,35,25', .35),
                transparent: true,
                depthWrite: false
            },
            1.87,
            group
        );

        shadow.position.z = .012;

        const frame = mesh(
            new T.BoxGeometry(1.42, 1.76, .07),
            { color: '#BF9B5A' },
            1.95,
            group
        );

        frame.position.z = 0;

        const picture = mesh(
            new T.PlaneGeometry(1.36, 1.7),
            { map: tex(art[p.id].c) },
            1.95,
            group
        );

        picture.position.z = .037;
        picture.userData = { p, a: angle, out: outer };
        hits.push(picture);

        const [canvas, context] = cv(640, 180);

        context.textAlign = 'center';
        context.fillStyle = '#2A1A17';
        context.font = '56px "Cormorant Garamond",serif';
        context.fillText(p.title, 320, 70, 620);

        context.fillStyle = '#7A2233';
        context.font = '40px Jost,sans-serif';
        context.fillText(money(p.price), 320, 135);

        const label = mesh(
            new T.PlaneGeometry(1.36, .38),
            { map: tex(canvas), transparent: true },
            .8,
            group
        );

        label.position.z = .03;
    }
}

const tall = () => innerWidth < innerHeight;
const D = () => tall() ? .3 : .14;
const walk = th => ({
    th,
    r: 15.4,
    yaw: tall() ? -.42 : -.3,
    y: 1.9,
    p: -.1
});

let cur = walk(D() + .16);
let target = D();
let focus = null;
let glide = null;
let last = performance.now();

const glideTo = to => {
    glide = {
        from: { ...cur },
        to,
        t: performance.now(),
        d: matchMedia('(prefers-reduced-motion:reduce)').matches ? 1 : 950
    };
};

function focusOn(m) {
    const { a, out } = m.userData;
    const distance = tall() ? 5.2 : 3.8;

    focus = m;

    glideTo({
        th: a + Math.round((cur.th - a) / (2 * PI)) * 2 * PI,
        r: out ? 18 - distance : 12.2 + distance,
        yaw: out ? PI / 2 : -PI / 2,
        y: tall() ? 1.2 : 1.55,
        p: 0
    });
}

function back() {
    if (!focus) return;

    focus = null;
    target = cur.th + D();
    glideTo(walk(target));
}

function step(direction) {
    back();
    target = (Math.round((target - D()) / STEP) - direction) * STEP + D();
}

function frame(now) {
    const dt = Math.min((now - last) / 1000, .1);
    last = now;

    if (glide) {
        const t = Math.min((now - glide.t) / glide.d, 1);

        for (const k in cur) {
            cur[k] = glide.from[k] +
                (glide.to[k] - glide.from[k]) *
                (1 - (1 - t) ** (k === 'th' ? 4 : k === 'yaw' ? 2 : 3));
        }

        if (t === 1) glide = null;
    } else if (!focus) {
        cur = walk(
            cur.th + (target - cur.th) * (1 - Math.exp(-dt / .36))
        );
    }

    const { th, r, yaw, y, p } = cur;
    const c = Math.cos(th);
    const s = Math.sin(th);
    const a = Math.cos(yaw);
    const b = Math.sin(yaw);

    cam.position.set(r * c, y, r * s);

    cam.lookAt(
        r * c + a * s + b * c,
        y + p,
        r * s - a * c + b * s
    );

    R.render(scene, cam);
    requestAnimationFrame(frame);
}

function size() {
    R.setSize(innerWidth, innerHeight);
    cam.aspect = innerWidth / innerHeight;
    cam.fov = tall() ? 70 : 56;
    cam.updateProjectionMatrix();
}

addEventListener('resize', size);
size();

const gl = $('#gl');
let down = null;

gl.onwheel = e => {
    back();
    target -= e.deltaY * (e.deltaMode ? 33 : 1) * .0016;
};

gl.onpointerdown = e => {
    down = {
        x: e.clientX,
        y: e.clientY,
        t: cur.th
    };

    gl.setPointerCapture(e.pointerId);
};

gl.onpointermove = e => {
    if (!down) return;

    const x = e.clientX - down.x;
    const y = e.clientY - down.y;

    if (Math.hypot(x, y) > 6) {
        down.drag = true;
        back();

        target = down.t +
            (Math.abs(x) > Math.abs(y) ? x : y) *
            (innerWidth < 820 ? .0042 : .0022);
    }
};

gl.onpointercancel = () => down = null;

gl.onpointerup = e => {
    const d = down;
    down = null;

    if (!d || d.drag) return;

    const ray = new T.Raycaster();

    ray.setFromCamera(
        new T.Vector2(
            e.clientX / innerWidth * 2 - 1,
            1 - e.clientY / innerHeight * 2
        ),
        cam
    );

    const hit = ray.intersectObjects(hits)[0];

    if (!hit) {
        back();
    } else if (hit.object === focus) {
        product(focus.userData.p);
    } else {
        focusOn(hit.object);
    }
};

addEventListener('keydown', e => {
    if (e.key === 'Escape') {
        drawer.classList.remove('open');
        back();
    }

    if (!view.hidden || e.target.closest('input,textarea,select')) return;

    if (e.key === 'ArrowRight') step(1);
    if (e.key === 'ArrowLeft') step(-1);
});

/* ---------------- NAVIGATION ---------------- */

function show(html) {
    $('#views').hidden = true;
    view.innerHTML = html;
    view.hidden = false;
    view.scrollTop = 0;
    $('nav').className = 'solid';
    $('#gui').hidden = true;
}

function home() {
    $('#views').hidden = false;
    view_('home');
    view.hidden = true;
    $('nav').className = '';
    $('#gui').hidden = false;
    back();
}

const card = p => `
<div class="card">
    <button data-open="${esc(p.id)}">
        <i><img src="${art[p.id]?.url || ''}" alt=""></i>
        <b>${esc(p.title)}</b>
        <span>${esc(p.material)}</span><br>
        <span class="price">${money(p.price)}</span>
    </button>
    <button class="chip" data-quick="${esc(p.id)}">Add to bag</button>
</div>`;

const F = {
    cat: 'All',
    q: '',
    sort: ''
};

function grid() {
    const q = F.q.toLowerCase();

    const list = P.filter(p =>
        (F.cat === 'All' || p.cat === F.cat) &&
        (p.title + ' ' + p.material).toLowerCase().includes(q)
    );

    if (F.sort) {
        list.sort((a, b) => (a.price - b.price) * Number(F.sort));
    }

    $('#grid').innerHTML = list.map(card).join('') ||
        '<p>No pieces match. Try another search or filter.</p>';
}

function list(cat = F.cat) {
    F.cat = cat;

    show(`
        <h1>The collection</h1>

        <div class="row">
            ${['All', ...CATS].map(c => `
                <button class="chip ${c === cat ? 'on' : ''}" data-cat="${c}">
                    ${c}
                </button>
            `).join('')}
        </div>

        <div class="filters">
            <input id="search" type="search"
                placeholder="Search jewellery"
                aria-label="Search"
                value="${esc(F.q)}">

            <select id="sort" aria-label="Sort">
                ${[
                    ['', 'Featured'],
                    ['1', 'Price: low to high'],
                    ['-1', 'Price: high to low']
                ].map(([v, t]) => `
                    <option value="${v}" ${v === F.sort ? 'selected' : ''}>
                        ${t}
                    </option>
                `).join('')}
            </select>
        </div>

        <div class="grid" id="grid"></div>
    `);

    grid();
    view_('list');
    $('#views').hidden = false;
}

view.addEventListener('input', e => {
    if (e.target.id === 'search') {
        F.q = e.target.value;
        grid();
    }

    if (e.target.id === 'sort') {
        F.sort = e.target.value;
        grid();
    }
});

const view_ = v => {
    document.querySelectorAll('#views button').forEach(b => {
        b.classList.toggle('on', b.dataset.go === v);
    });
};

/* ---------------- SHOPPING BAG ---------------- */

function addBag(id, selectedPack, amount) {
    const existing = bag.find(x =>
        x.id === id && x.pack === selectedPack
    );

    if (existing) {
        existing.q = Math.min(9, existing.q + amount);
    } else {
        bag.push({
            id,
            pack: selectedPack,
            q: amount
        });
    }

    drawBag();
    drawer.classList.add('open');
}

function product(p) {
    item = p;
    qty = 1;
    pack = 'Signature box';

    show(`
        <div class="cols">
            <div>
                <img class="hero" src="${art[p.id]?.url || ''}" alt="${esc(p.title)}">
            </div>

            <div>
                <h1>${esc(p.title)}</h1>
                <p>${esc(p.material)}</p>
                <h2 class="price" style="margin:14px 0">${money(p.price)}</h2>
                <p>${esc(p.desc)}</p>

                <div class="row">
                    ${['Signature box', 'Velvet gift box'].map((o, i) => `
                        <button class="chip ${i ? '' : 'on'}" data-pack="${o}">
                            ${o}
                        </button>
                    `).join('')}
                </div>

                <div class="row">
                    <button class="chip" data-q="-1">−</button>
                    <b id="q">1</b>
                    <button class="chip" data-q="1">+</button>
                    <button class="btn" data-add>Add to bag</button>
                </div>

                <details>
                    <summary>Care</summary>
                    <p>Keep away from perfume and water. Wipe with a soft dry cloth.</p>
                </details>
            </div>
        </div>

        <h2>You may also love</h2>
        <div class="grid">
            ${P.filter(x => x.id !== p.id).slice(0, 4).map(card).join('')}
        </div>
    `);
}

const find = id => P.find(p => p.id === id);

function drawBag() {
    bag = bag.filter(b => find(b.id));

    try {
        localStorage.setItem('hmj-bag', JSON.stringify(bag));
    } catch {}

    $('#bagBtn').textContent =
        'Bag ' + (bag.reduce((n, b) => n + b.q, 0) || '');

    drawer.innerHTML = `
        <div class="row">
            <h2 style="flex:1">Your bag</h2>
            <button data-close aria-label="Close">✕</button>
        </div>

        ${bag.map((b, i) => `
            <div class="item">
                <img src="${art[b.id]?.url || ''}" alt="">
                <div>
                    ${esc(find(b.id).title)}<br>
                    ${esc(b.pack)}<br>
                    <span class="price">${money(find(b.id).price)}</span>
                </div>

                <button class="chip" data-bq="${i},-1" aria-label="Less">−</button>
                ${b.q}
                <button class="chip" data-bq="${i},1" aria-label="More">+</button>
                <button data-rm="${i}">Remove</button>
            </div>
        `).join('') || '<p>Your bag is empty.</p>'}

        <div class="row" style="justify-content:space-between">
            <span>Subtotal</span>
            <h2 class="price">
                ${money(bag.reduce((n, b) => n + b.q * find(b.id).price, 0))}
            </h2>
        </div>

        ${bag.length
            ? '<button class="btn" style="width:100%" data-pay>Checkout</button>'
            : ''}

        <div id="pay"></div>
    `;
}

const orderForm = () => `
    <p style="margin-top:18px">
        No online payment. Send us your order and we will confirm it with you.
    </p>

    <label>Your name
        <input id="on" autocomplete="name">
    </label>

    <label>Phone
        <input id="op" type="tel" autocomplete="tel">
    </label>

    <label>Delivery address
        <textarea id="oa" rows="3" autocomplete="street-address"></textarea>
    </label>

    <div class="row">
        <button class="btn" data-send="wa">Order on WhatsApp</button>
        <button class="ghost" data-send="mail">Order by email</button>
    </div>

    <p class="err" id="oe" role="alert"></p>
`;

function send(how) {
    const [name, phone, address] = ['#on', '#op', '#oa']
        .map(selector => $(selector).value.trim());

    if (!name || !phone || !address) {
        $('#oe').textContent =
            'Enter your name, phone and delivery address.';
        return;
    }

    const lines = bag.map(b => {
        const p = find(b.id);
        return `${b.q} x ${p.title} (${b.pack}) - ${money(p.price * b.q)}`;
    });

    const total = money(
        bag.reduce((t, b) => t + b.q * find(b.id).price, 0)
    );

    const msg = encodeURIComponent(
        `New order - Heaven and Moon Jewels\n\n` +
        `${lines.join('\n')}\n\n` +
        `Total: ${total}\n\n` +
        `Name: ${name}\nPhone: ${phone}\nAddress: ${address}`
    );

    if (how === 'wa') {
        window.open(
            'https://wa.me/917736034056?text=' + msg,
            '_blank',
            'noopener'
        );
    } else {
        const subject = encodeURIComponent('Jewellery order from ' + name);
        const mailto =
            `mailto:ilhanzaitoon@gmail.com?subject=${subject}&body=${msg}`;

        if (/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)) {
            location.href = mailto;
        } else {
            window.open(
                `https://mail.google.com/mail/?view=cm&fs=1&to=ilhanzaitoon@gmail.com&su=${subject}&body=${msg}`,
                '_blank',
                'noopener'
            );

            $('#oe').innerHTML =
                `Your draft opens in Gmail. Press send to place the order. ` +
                `<a href="${mailto}">Use another mail app</a>`;

            return;
        }
    }

    $('#oe').textContent =
        'Press send in ' + (how === 'wa' ? 'WhatsApp' : 'your email app') +
        ' to place the order.';
}

/* ---------------- CUSTOMER AND ADMIN ACCOUNTS ---------------- */

function account(mode = 'login', message = '') {
    show(`
        <div class="box">
            <h2>${mode === 'register' ? 'Create account' : 'Welcome back'}</h2>

            <p>
                ${mode === 'register'
                    ? 'Join Heaven and Moon Jewels.'
                    : 'Sign in to your account.'}
            </p>

            ${message ? `<p class="price">${esc(message)}</p>` : ''}

            <form id="authForm">
                ${mode === 'register' ? `
                    <label>Your name
                        <input name="name" required autocomplete="name">
                    </label>
                ` : ''}

                <label>Email
                    <input name="email" type="email" required autocomplete="email">
                </label>

                <label>Password
                    <input name="password" type="password" minlength="8"
                        required
                        autocomplete="${mode === 'register' ? 'new-password' : 'current-password'}">
                </label>

                <div class="row">
                    <button class="btn" type="submit">
                        ${mode === 'register' ? 'Create account' : 'Sign in'}
                    </button>
                </div>

                <p class="err" role="alert"></p>
            </form>

            <p style="margin-top:18px">
                ${mode === 'register'
                    ? 'Already have an account?'
                    : 'New here?'}

                <button class="chip" data-authmode="${mode === 'register' ? 'login' : 'register'}">
                    ${mode === 'register' ? 'Sign in' : 'Create account'}
                </button>
            </p>

            <button class="ghost" data-go="home">Back to store</button>
        </div>
    `);
}

function admin(message = '') {
    if (!authed) {
        account('login');
        return;
    }

    show(`
        <h1>Manage jewellery</h1>

        <div class="row">
            <button class="btn" data-edit="">Add piece</button>
            <button class="ghost" data-go="home">Back to store</button>
            <button class="ghost" data-out>Log out</button>
        </div>

        ${message ? `<p class="err">${esc(message)}</p>` : ''}

        ${P.map(p => `
            <div class="item">
                <img src="${art[p.id]?.url || ''}" alt="">

                <div>
                    <b>${esc(p.title)}</b><br>
                    ${esc(p.cat)}, ${esc(p.material)}
                </div>

                <span class="price">${money(p.price)}</span>

                <button class="chip" data-edit="${esc(p.id)}">Edit</button>
                <button class="chip" data-del="${esc(p.id)}">Delete</button>
            </div>
        `).join('') || '<p>No pieces yet. Add your first one.</p>'}
    `);
}

function customerAccount() {
    show(`
        <div class="box">
            <h2>Welcome, ${esc(customer?.name || 'Customer')}</h2>
            <p>${esc(customer?.email || '')}</p>
            <p>Your Heaven and Moon Jewels account.</p>

            <div class="row">
                <button class="btn" data-go="home">Explore collection</button>
                <button class="ghost" data-customerout>Sign out</button>
            </div>
        </div>
    `);
}

/* ---------------- ADMIN PRODUCT FORM ---------------- */

function form(id) {
    edit = find(id);

    const value = key => esc(edit?.[key] || '');

    show(`
        <form class="box wide" id="prod">
            <h2>${edit ? 'Edit' : 'Add'} piece</h2>

            <div class="split">
                <div>
                    <label>Image URL
                        <input name="img" type="url"
                            value="${value('img')}"
                            placeholder="https://..."
                            required>
                    </label>

                    <p>Use a publicly accessible image URL.</p>

                    <img id="pv" alt="Photo preview"
                        src="${value('img')}"
                        style="width:100%;max-height:260px;object-fit:cover"
                        ${edit?.img ? '' : 'hidden'}>

                    <b id="lt">${value('title') || 'Product name'}</b><br>
                    <span class="price" id="lp">
                        ${edit ? money(edit.price) : ''}
                    </span>
                </div>

                <div>
                    <label>Name
                        <input name="title" required value="${value('title')}">
                    </label>

                    <label>Category
                        <select name="cat">
                            ${CATS.map(c => `
                                <option ${c === edit?.cat ? 'selected' : ''}>
                                    ${c}
                                </option>
                            `).join('')}
                        </select>
                    </label>

                    <label>Material
                        <input name="material" required
                            value="${value('material')}"
                            placeholder="22K gold">
                    </label>

                    <label>Price (₹)
                        <input name="price" type="number" min="0"
                            required value="${value('price')}">
                    </label>

                    <label>Description
                        <textarea name="desc" rows="3" required>${value('desc')}</textarea>
                    </label>
                </div>
            </div>

            <div class="row">
                <button class="btn" type="submit">Save piece</button>
                <button type="button" class="ghost" data-go="admin">Cancel</button>
            </div>

            <p class="err" role="alert"></p>
        </form>
    `);
}

view.addEventListener('input', e => {
    if (e.target.name === 'title') {
        $('#lt').textContent = e.target.value || 'Product name';
    }

    if (e.target.name === 'price') {
        $('#lp').textContent =
            e.target.value !== '' ? money(+e.target.value) : '';
    }

    if (e.target.name === 'img') {
        const preview = $('#pv');
        preview.src = e.target.value;
        preview.hidden = !e.target.value;
    }
});

/* ---------------- FORM SUBMISSIONS ---------------- */

view.addEventListener('submit', async e => {
    e.preventDefault();

    const f = e.target;
    const data = Object.fromEntries(new FormData(f));
    const err = f.querySelector('.err');

    if (f.id === 'authForm') {
        if (authBusy) return;

        authBusy = true;

        const submit = f.querySelector('button[type="submit"]');
        const originalText = submit.textContent;

        submit.disabled = true;
        submit.textContent = 'Please wait...';

        try {
            const registering = !!data.name;
            const endpoint = registering ? '/auth/register' : '/auth/login';

            const result = await api(endpoint, {
                method: 'POST',
                body: JSON.stringify({
                    name: data.name,
                    email: data.email.trim(),
                    password: data.password
                })
            });

            if (registering) {
                account('login', 'Account created! Please sign in.');
                return;
            }

            if (result.type === 'admin') {
                sessionStorage.setItem('hmj-admin-token', result.token);
                sessionStorage.removeItem('hmj-customer');
                sessionStorage.removeItem('hmj-customer-token');

                customer = null;
                authed = true;

                // Show the dashboard immediately.
                admin();

                // Load products separately. A product error is not a login error.
                loadProducts()
                    .then(() => {
                        if (authed) admin();
                    })
                    .catch(error => {
                        console.error('Admin product loading error:', error);
                        if (authed) {
                            admin('Products could not load. Please refresh and try again.');
                        }
                    });

            } else {
                sessionStorage.removeItem('hmj-admin-token');

                sessionStorage.setItem(
                    'hmj-customer',
                    JSON.stringify(result.user)
                );

                sessionStorage.setItem(
                    'hmj-customer-token',
                    result.token
                );

                customer = result.user;
                authed = false;

                customerAccount();
            }

        } catch (error) {
            if (err.isConnected) {
                err.textContent = error.message || 'Authentication failed';
            }
        } finally {
            authBusy = false;

            if (submit.isConnected) {
                submit.disabled = false;
                submit.textContent = originalText;
            }
        }

        return;
    }

    if (f.id !== 'prod') return;

    const submit = f.querySelector('button[type="submit"]');
    submit.disabled = true;
    submit.textContent = 'Saving...';

    try {
        const body = {
            name: data.title.trim(),
            description: data.desc.trim(),
            price: Number(data.price),
            category: data.cat,
            material: data.material.trim(),
            images: [{
                url: data.img.trim(),
                alt: data.title.trim()
            }],
            stock: 0
        };

        if (edit) {
            await api('/products/' + edit.id, {
                method: 'PUT',
                body: JSON.stringify(body)
            });
        } else {
            await api('/products', {
                method: 'POST',
                body: JSON.stringify(body)
            });
        }

        await loadProducts();
        admin();

    } catch (error) {
        err.textContent = error.message || 'Could not save product';
        submit.disabled = false;
        submit.textContent = 'Save piece';
    }
});

/* ---------------- BUTTON ACTIONS ---------------- */

document.addEventListener('click', e => {
    const button = e.target.closest('button');
    if (!button) return;

    const d = button.dataset;

    const pick = () => {
        button.parentNode.querySelectorAll('.chip').forEach(x => {
            x.classList.toggle('on', x === button);
        });
    };

    if (d.go === 'home') {
        home();
    } else if (d.go === 'list') {
        list();
    } else if (d.go === 'account') {
        if (authed) admin();
        else if (customer) customerAccount();
        else account('login');
    } else if (d.go === 'admin') {
        if (authed) admin();
        else account('login');
    } else if (d.authmode) {
        account(d.authmode);
    } else if ('customerout' in d) {
        sessionStorage.removeItem('hmj-customer');
        sessionStorage.removeItem('hmj-customer-token');

        customer = null;
        home();
    } else if (d.go === 'bag') {
        drawer.classList.add('open');
    } else if (d.step) {
        step(Number(d.step));
    } else if (d.cat) {
        list(d.cat);
    } else if (d.open) {
        const p = find(d.open);
        if (p) product(p);
    } else if (d.pack) {
        pack = d.pack;
        pick();
    } else if (d.q) {
        qty = Math.max(1, Math.min(9, qty + Number(d.q)));
        $('#q').textContent = qty;
    } else if ('add' in d) {
        if (item) addBag(item.id, pack, qty);
    } else if (d.rm !== undefined) {
        bag.splice(Number(d.rm), 1);
        drawBag();
    } else if ('close' in d) {
        drawer.classList.remove('open');
    } else if ('pay' in d) {
        $('#pay').innerHTML = orderForm();
        button.hidden = true;
    } else if (d.send) {
        send(d.send);
    } else if (d.quick) {
        addBag(d.quick, 'Signature box', 1);
    } else if (d.bq) {
        const [i, n] = d.bq.split(',').map(Number);

        if (bag[i]) {
            bag[i].q = Math.max(1, Math.min(9, bag[i].q + n));
        }

        drawBag();
    } else if ('edit' in d) {
        form(d.edit);
    } else if ('out' in d) {
        authed = false;

        sessionStorage.removeItem('hmj-admin-token');

        home();
    } else if (d.del) {
        if (!button.dataset.sure) {
            button.dataset.sure = '1';
            button.textContent = 'Confirm delete';
        } else {
            button.disabled = true;

            api('/products/' + d.del, {
                method: 'DELETE'
            })
                .then(async () => {
                    await loadProducts();
                    admin();
                })
                .catch(error => {
                    button.disabled = false;
                    alert(error.message || 'Could not delete product');
                });
        }
    }
});

/* ---------------- STARTUP ---------------- */

(async () => {
    try {
        await Promise.race([
            Promise.all([
                document.fonts.load('56px "Cormorant Garamond"'),
                document.fonts.load('40px Jost')
            ]),
            new Promise(resolve => setTimeout(resolve, 3000))
        ]);
    } catch {}

    try {
        await loadProducts();
    } catch (error) {
        console.error('Store loading error:', error);

        view.hidden = false;
        view.innerHTML = `
            <div class="box">
                <h2>Welcome to Heaven and Moon Jewels</h2>
                <p>We couldn't load the collection right now.</p>
                <button class="btn" onclick="location.reload()">Try again</button>
            </div>
        `;
    }

    glideTo(walk(target));
    requestAnimationFrame(frame);
})();

})();
