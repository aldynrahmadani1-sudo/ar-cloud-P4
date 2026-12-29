var P6CvTracking = pc.createScript('p6CvTracking');

P6CvTracking.attributes.add('targetLight', {
    type: 'entity',
    title: 'Directional Light'
});

P6CvTracking.attributes.add('targetObject', {
    type: 'entity',
    title: 'VirtualCube'
});

P6CvTracking.prototype.initialize = function () {
    this.isBright = true;
    this.isPatterned = true;
    this.fpsMin = 60.0;
    this.fpsSamples = [];
    this.basePos = this.targetObject ? this.targetObject.getLocalPosition().clone() : new pc.Vec3(0, 0, 0);
    this.driftTime = 0;

    this._createPanel();
    this._applyLighting();
};

P6CvTracking.prototype._applyLighting = function () {
    if (this.targetLight && this.targetLight.light) {
        this.targetLight.light.intensity = this.isBright ? 1.30 : 0.35;
    }
};

P6CvTracking.prototype._createPanel = function () {
    var old = document.getElementById('p6-cv-panel');
    if (old) old.remove();

    var panel = document.createElement('div');
    panel.id = 'p6-cv-panel';
    panel.style.cssText =
        'width:100%;background:rgba(15,23,42,0.90);color:#f8fafc;font-family:monospace;' +
        'font-size:11.5px;padding:10px 12px;border-radius:10px;border:1px solid #38bdf8;line-height:1.45;';

    this.infoEl = document.createElement('div');
    this.infoEl.className = 'ar-hud-body';
    panel.appendChild(this.infoEl);

    var btnWrap = document.createElement('div');
    btnWrap.className = 'ar-hud-body';

    var btnLight = this._makeBtn('Uji Cahaya: REDUP (0.35)', () => {
        this.isBright = !this.isBright;
        this._applyLighting();
        btnLight.textContent = this.isBright
            ? 'Uji Cahaya: REDUP (0.35)'
            : 'Uji Cahaya: TERANG (1.30)';
    });

    var btnSurface = this._makeBtn('Uji Alas: POLOS (Simulasi Jitter)', () => {
        this.isPatterned = !this.isPatterned;
        btnSurface.textContent = this.isPatterned
            ? 'Uji Alas: POLOS (Simulasi Jitter)'
            : 'Uji Alas: BERMOTIF (Stabil)';
    });

    var btnReset = this._makeBtn('Reset Posisi (Mitigasi Drift)', () => {
        if (this.targetObject) {
            this.targetObject.setLocalPosition(this.basePos);
        }
        this.driftTime = 0;
        this.fpsMin = 60.0;
    });

    btnWrap.appendChild(btnLight);
    btnWrap.appendChild(btnSurface);
    btnWrap.appendChild(btnReset);
    panel.appendChild(btnWrap);

    if (window.ArHudDock && typeof window.ArHudDock.mount === 'function') {
        window.ArHudDock.mount('ar-hud-tr', panel);
    } else {
        panel.style.position = 'fixed';
        panel.style.top = '16px';
        panel.style.right = '16px';
        panel.style.width = '270px';
        panel.style.zIndex = '9999';
        document.body.appendChild(panel);
    }
};

P6CvTracking.prototype._makeBtn = function (label, onClick) {
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = label;
    btn.style.cssText =
        'width:100%;margin-top:6px;padding:6px 8px;background:#0284c7;color:#fff;' +
        'border:none;border-radius:6px;cursor:pointer;font-size:11px;';
    btn.onclick = onClick;
    return btn;
};

P6CvTracking.prototype.update = function (dt) {
    var fps = dt > 0 ? Math.min(60, 1 / dt) : 60;
    this.fpsSamples.push(fps);
    if (this.fpsSamples.length > 30) this.fpsSamples.shift();

    var avgFps = this.fpsSamples.reduce((a, b) => a + b, 0) / this.fpsSamples.length;
    if (avgFps < this.fpsMin) this.fpsMin = avgFps;

    if (this.targetObject) {
        var jitter = 0;
        if (!this.isBright || !this.isPatterned) {
            jitter = (!this.isBright && !this.isPatterned) ? 0.015 : 0.006;
            this.driftTime += dt;
        } else {
            this.driftTime = Math.max(0, this.driftTime - dt * 2);
        }

        var dx = (Math.random() - 0.5) * jitter;
        var dz = (Math.random() - 0.5) * jitter;
        var driftOffset = Math.min(0.18, this.driftTime * 0.008);

        this.targetObject.setLocalPosition(
            this.basePos.x + dx + driftOffset,
            this.basePos.y,
            this.basePos.z + dz
        );
    }

    var statusCahaya = this.isBright ? 'TERANG (1.30)' : 'REDUP (0.35)';
    var statusAlas = this.isPatterned ? 'BERMOTIF (Kontras)' : 'POLOS (Minim Fitur)';
    var gejala = 'STABIL';
    if (avgFps < 30) {
        gejala = 'PATAH-PATAH (FPS < 30)';
    } else if (!this.isBright && !this.isPatterned) {
        gejala = 'JITTER + DRIFT TINGGI';
    } else if (!this.isPatterned) {
        gejala = 'RAWAN DRIFT/JITTER';
    } else if (!this.isBright) {
        gejala = 'NOISE CAHAYA REDUP';
    }

    if (this.infoEl) {
        this.infoEl.innerHTML =
            '<b>=== P6 CV & TRACKING HUD ===</b><br>' +
            'Cahaya : ' + statusCahaya + '<br>' +
            'Alas   : ' + statusAlas + '<br>' +
            'FPS    : ' + avgFps.toFixed(1) + ' (Min: ' + this.fpsMin.toFixed(1) + ')<br>' +
            'Status : <b>' + gejala + '</b>';
    }
};
