var ArHudDock = pc.createScript('arHudDock');

ArHudDock.prototype.initialize = function () {
    ArHudDock.ensureDock();
    ArHudDock.sweep();

    var obs = new MutationObserver(function () {
        ArHudDock.sweep();
    });
    obs.observe(document.body, { childList: true, subtree: false });

    var ticks = 0;
    var timer = setInterval(function () {
        ArHudDock.sweep();
        ticks++;
        if (ticks >= 15) clearInterval(timer);
    }, 400);
};

ArHudDock.ensureDock = function () {
    if (!document.getElementById('ar-hud-dock-style')) {
        var style = document.createElement('style');
        style.id = 'ar-hud-dock-style';
        style.textContent = [
            '#ar-hud-root{position:fixed;inset:0;pointer-events:none;z-index:9999;font-family:system-ui,-apple-system,sans-serif;}',
            '.ar-hud-slot{position:fixed;display:flex;flex-direction:column;gap:8px;pointer-events:none;box-sizing:border-box;}',
            '.ar-hud-slot>*{position:relative!important;top:auto!important;right:auto!important;bottom:auto!important;left:auto!important;transform:none!important;margin:0!important;max-width:100%!important;box-sizing:border-box;pointer-events:auto;}',
            '.ar-hud-tl{top:10px;left:10px;width:360px;max-width:calc(100vw - 330px);}',
            '.ar-hud-bl{bottom:76px;left:10px;width:340px;max-width:340px;}',
            '.ar-hud-tr{top:10px;right:10px;width:285px;max-height:calc(100vh - 150px);overflow-y:auto;padding-right:2px;}',
            '.ar-hud-bc{bottom:10px;left:50%;transform:translateX(-50%)!important;flex-direction:row;flex-wrap:wrap;justify-content:center;gap:6px;max-width:calc(100vw - 20px);}',
            '.ar-hud-toggle{pointer-events:auto;padding:4px 9px;border-radius:999px;background:rgba(15,23,42,0.92);color:#38bdf8;border:1px solid rgba(56,189,248,0.55);font-size:11px;font-weight:700;cursor:pointer;}',
            '.ar-hud-collapsed .ar-hud-body{display:none!important;}',
            '@media (max-width:768px){',
            '  .ar-hud-tl{top:8px;left:8px;right:8px;width:auto;max-width:none;}',
            '  .ar-hud-tr{top:auto;bottom:135px;left:8px;right:8px;width:auto;max-height:28vh;font-size:11px;}',
            '  .ar-hud-bl{display:none!important;}',
            '  .ar-hud-bc{bottom:8px;left:8px;right:8px;transform:none!important;gap:5px;}',
            '  .ar-hud-bc>*{flex:1 1 auto;font-size:10.5px!important;padding:6px 7px!important;}',
            '  .ar-hud-slot.ar-hud-mobile-show-bl{display:flex!important;bottom:135px;left:8px;right:8px;width:auto;max-width:none;z-index:10000;}',
            '}'
        ].join('');
        document.head.appendChild(style);
    }

    if (document.getElementById('ar-hud-root')) return;

    var root = document.createElement('div');
    root.id = 'ar-hud-root';

    var tl = document.createElement('div');
    tl.id = 'ar-hud-tl';
    tl.className = 'ar-hud-slot ar-hud-tl';

    var bl = document.createElement('div');
    bl.id = 'ar-hud-bl';
    bl.className = 'ar-hud-slot ar-hud-bl';

    var tr = document.createElement('div');
    tr.id = 'ar-hud-tr';
    tr.className = 'ar-hud-slot ar-hud-tr';

    var bc = document.createElement('div');
    bc.id = 'ar-hud-bc';
    bc.className = 'ar-hud-slot ar-hud-bc';

    var controls = document.createElement('div');
    controls.style.cssText = 'display:flex;gap:6px;justify-content:flex-end;';

    var btnCloud = document.createElement('button');
    btnCloud.type = 'button';
    btnCloud.className = 'ar-hud-toggle';
    btnCloud.textContent = 'Cloud: OFF';
    btnCloud.onclick = function () {
        var open = bl.classList.toggle('ar-hud-mobile-show-bl');
        btnCloud.textContent = open ? 'Cloud: ON' : 'Cloud: OFF';
    };

    var btnHud = document.createElement('button');
    btnHud.type = 'button';
    btnHud.className = 'ar-hud-toggle';
    btnHud.textContent = 'HUD: ON';
    btnHud.onclick = function () {
        var collapsed = tr.classList.toggle('ar-hud-collapsed');
        tl.classList.toggle('ar-hud-collapsed', collapsed);
        btnHud.textContent = collapsed ? 'HUD: OFF' : 'HUD: ON';
    };

    controls.appendChild(btnCloud);
    controls.appendChild(btnHud);
    tr.appendChild(controls);

    root.appendChild(tl);
    root.appendChild(bl);
    root.appendChild(tr);
    root.appendChild(bc);
    document.body.appendChild(root);
};

ArHudDock.mount = function (slotId, el) {
    ArHudDock.ensureDock();
    var slot = document.getElementById(slotId);
    if (!slot || !el) return;
    el.style.position = 'relative';
    el.style.top = 'auto';
    el.style.right = 'auto';
    el.style.bottom = 'auto';
    el.style.left = 'auto';
    el.style.transform = 'none';
    el.style.width = '100%';
    el.style.maxWidth = '100%';
    slot.appendChild(el);
};

ArHudDock.sweep = function () {
    var tl = document.getElementById('ar-hud-tl');
    var bl = document.getElementById('ar-hud-bl');
    var tr = document.getElementById('ar-hud-tr');
    var bc = document.getElementById('ar-hud-bc');
    if (!tl || !bl || !tr || !bc) return;

    var moveTo = function (slot, el) {
        if (!el || el.parentElement === slot) return;
        el.style.setProperty('position', 'relative', 'important');
        el.style.setProperty('top', 'auto', 'important');
        el.style.setProperty('right', 'auto', 'important');
        el.style.setProperty('bottom', 'auto', 'important');
        el.style.setProperty('left', 'auto', 'important');
        el.style.setProperty('transform', 'none', 'important');
        el.style.setProperty('margin', '0', 'important');
        el.style.setProperty('max-width', '100%', 'important');
        slot.appendChild(el);
    };

    // Kiri atas: P2 + P7 UX
    moveTo(tl, document.getElementById('p2-pipeline-hud'));
    moveTo(tl, document.getElementById('ar-t2-hud'));

    // Kiri bawah: P4 Cloud
    moveTo(bl, document.getElementById('p4-cloud-hud'));

    // Tengah bawah: Mulai AR + bar tombol P7
    moveTo(bc, document.getElementById('p1-start-ar-btn'));
    moveTo(bc, document.getElementById('ar-t2-btn-bar'));

    // Kanan atas: panel P5-P7 & P6 yang masih nyangkut di body
    Array.from(document.body.children).forEach(function (el) {
        if (el.id === 'ar-hud-root' || el.tagName === 'CANVAS' || el.tagName === 'SCRIPT' || el.tagName === 'STYLE') {
            return;
        }
        var cs = getComputedStyle(el);
        if (cs.position !== 'fixed' && cs.position !== 'absolute') return;
        var txt = (el.innerText || '').toUpperCase();
        if (txt.includes('P6 CV & TRACKING HUD') || txt.includes('P5 IOT') || txt.includes('UBAH SUHU IOT')) {
            moveTo(tr, el);
        } else if (txt.includes('CLOUD-AR SYNC')) {
            moveTo(bl, el);
        } else if (txt.includes('AR PIPELINE') || txt.includes('P7 UX:')) {
            moveTo(tl, el);
        } else if (txt.includes('MULAI AR') || txt.includes('MODE 3D ORBIT')) {
            moveTo(bc, el);
        }
    });
};
