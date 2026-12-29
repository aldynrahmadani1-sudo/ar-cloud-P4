var P5P7Integration = pc.createScript('p5P7Integration');

P5P7Integration.attributes.add('directionalLight', { type: 'entity', title: 'Directional Light' });
P5P7Integration.attributes.add('cameraEntity', { type: 'entity', title: 'Camera Entity' });

P5P7Integration.prototype.initialize = function () {
    this.iotStates = [
        { label: 'AMAN', suhu: 26.5, kelembapan: 58, color: new pc.Color(0.15, 0.85, 0.35) },
        { label: 'SIAGA', suhu: 33.8, kelembapan: 67, color: new pc.Color(0.95, 0.60, 0.12) },
        { label: 'DARURAT', suhu: 41.2, kelembapan: 74, color: new pc.Color(0.92, 0.22, 0.22) }
    ];
    this.iotIndex = 0;

    this.isBright = true;
    this.fpsMin = 999;
    this.currentFps = 60;
    this.frameCount = 0;
    this.elapsed = 0;

    this.scaleLocked = true;
    this.isOrbitMode = false;
    this.orbitAngle = 0;

    this._createPanel();
    this._applyIotVisual();
    this._applyLight();
    this._applyScale();
};

P5P7Integration.prototype.update = function (dt) {
    this.frameCount++;
    this.elapsed += dt;
    if (this.elapsed >= 0.5) {
        this.currentFps = this.frameCount / this.elapsed;
        if (this.currentFps > 0 && this.currentFps < this.fpsMin) {
            this.fpsMin = this.currentFps;
        }
        this.frameCount = 0;
        this.elapsed = 0;
        this._updateInfoText();
    }

    if (this.isOrbitMode && this.cameraEntity) {
        this.orbitAngle += dt * 0.6;
        var radius = 1.6;
        var target = this.entity.getPosition();
        this.cameraEntity.setPosition(
            target.x + Math.sin(this.orbitAngle) * radius,
            target.y + 0.8,
            target.z + Math.cos(this.orbitAngle) * radius
        );
        this.cameraEntity.lookAt(target);
    }
};

P5P7Integration.prototype._applyIotVisual = function () {
    var st = this.iotStates[this.iotIndex];
    var comp = this.entity.render || this.entity.model;
    if (comp && comp.meshInstances) {
        comp.meshInstances.forEach(function (mi) {
            if (mi.material) {
                var mat = mi.material.clone();
                mat.diffuse.copy(st.color);
                mat.update();
                mi.material = mat;
            }
        });
    }
    this._updateInfoText();
};

P5P7Integration.prototype._applyLight = function () {
    if (this.directionalLight && this.directionalLight.light) {
        this.directionalLight.light.intensity = this.isBright ? 1.30 : 0.35;
    }
    this.fpsMin = 999;
    this._updateInfoText();
};

P5P7Integration.prototype._applyScale = function () {
    var s = this.scaleLocked ? 0.25 : 0.36;
    this.entity.setLocalScale(s, s, s);
    this._updateInfoText();
};

P5P7Integration.prototype._resetPosition = function () {
    if (!this.cameraEntity) return;
    var camPos = this.cameraEntity.getPosition().clone();
    var forward = this.cameraEntity.forward.clone().mulScalar(1.2);
    this.entity.setPosition(camPos.add(forward));
    this._updateInfoText();
};

P5P7Integration.prototype._updateInfoText = function () {
    if (!this.infoEl) return;
    var st = this.iotStates[this.iotIndex];
    var cahayaTxt = this.isBright ? 'TERANG (1.30)' : 'REDUP (0.35)';
    var fpsMinTxt = this.fpsMin < 999 ? this.fpsMin.toFixed(1) : '-';
    var skalaTxt = this.scaleLocked ? 'TERKUNCI 1:1 (0.25 m)' : 'BEBAS (0.36 m)';

    this.infoEl.innerHTML =
        '<b>P5 IoT:</b> ' + st.label + ' | ' + st.suhu + '°C | ' + st.kelembapan + '%<br>' +
        '<b>P6 Cahaya:</b> ' + cahayaTxt + ' | FPS: ' + this.currentFps.toFixed(1) + ' (Min: ' + fpsMinTxt + ')<br>' +
        '<b>P7 Skala:</b> ' + skalaTxt + ' | Orbit: ' + (this.isOrbitMode ? 'ON' : 'OFF');
};

P5P7Integration.prototype._createPanel = function () {
    var old = document.getElementById('p5-p7-panel');
    if (old) old.remove();

    var self = this;
    var panel = document.createElement('div');
    panel.id = 'p5-p7-panel';
    panel.style.cssText =
        'width:100%;background:rgba(15,23,42,0.90);color:#fff;padding:10px 12px;border-radius:10px;' +
        'border:1px solid rgba(96,165,250,0.45);font-family:system-ui,sans-serif;font-size:12px;line-height:1.45;';

    this.infoEl = document.createElement('div');
    this.infoEl.className = 'ar-hud-body';
    this.infoEl.style.marginBottom = '8px';
    panel.appendChild(this.infoEl);

    var btnWrap = document.createElement('div');
    btnWrap.className = 'ar-hud-body';

    function makeBtn(label, onClick) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.textContent = label;
        btn.style.cssText = 'display:block;width:100%;margin:4px 0;padding:6px 8px;border:none;border-radius:6px;background:#2563eb;color:#fff;cursor:pointer;font-size:11.5px;';
        btn.onclick = onClick;
        btnWrap.appendChild(btn);
    }

    makeBtn('P5: Ubah Suhu IoT', function () {
        self.iotIndex = (self.iotIndex + 1) % self.iotStates.length;
        self._applyIotVisual();
    });

    makeBtn('P6: Uji Cahaya Redup', function () {
        self.isBright = !self.isBright;
        self._applyLight();
    });

    makeBtn('P7: Skala TERKUNCI/Uji +Skala', function () {
        self.scaleLocked = !self.scaleLocked;
        self._applyScale();
    });

    makeBtn('P7: Reset Posisi Kubus', function () {
        self._resetPosition();
    });

    makeBtn('P7: Mode 3D Orbit', function () {
        self.isOrbitMode = !self.isOrbitMode;
        self._updateInfoText();
    });

    panel.appendChild(btnWrap);

    if (window.ArHudDock && typeof window.ArHudDock.mount === 'function') {
        window.ArHudDock.mount('ar-hud-tr', panel);
    } else {
        panel.style.position = 'fixed';
        panel.style.right = '12px';
        panel.style.top = '12px';
        panel.style.maxWidth = '260px';
        panel.style.zIndex = '9999';
        document.body.appendChild(panel);
    }
};
