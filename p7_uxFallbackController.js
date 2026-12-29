var P7UxFallbackController = pc.createScript("p7UxFallbackController");

P7UxFallbackController.attributes.add("lockScaleOneToOne", {
  type: "boolean",
  default: true,
  title: "Kunci Skala 1:1 (Furnitur/Lab)",
});

P7UxFallbackController.prototype.initialize = function () {
  this._scaleLocked = this.lockScaleOneToOne !== false;
  this._curScale = 0.25;
  this._isOrbitMode = false;
  this._cube =
    this.app.root.findByName("VirtualCube") || this.app.root.findByName("Box");
  this._plane = this.app.root.findByName("Plane");

  this._buildDockUi();

  var self = this;
  if (this.on) {
    this.on("destroy", function () {
      if (self._uxRow) self._uxRow.remove();
      if (self._btnLock) self._btnLock.remove();
      if (self._btnZoom) self._btnZoom.remove();
      if (self._btnOrbit) self._btnOrbit.remove();
    });
  }
};

P7UxFallbackController.prototype._getOrCreateContainers = function () {
  var tlSlot = window.ArHudDock ? document.getElementById("ar-hud-tl") : null;
  var bcSlot = window.ArHudDock ? document.getElementById("ar-hud-bc") : null;

  var hud = document.getElementById("ar-t2-hud");
  if (!hud) {
    hud = document.createElement("div");
    hud.id = "ar-t2-hud";
    hud.style.cssText =
      "width:100%;background:rgba(15,23,42,0.90);color:#f8fafc;padding:9px 11px;border-radius:10px;" +
      "border:1px solid rgba(56,189,248,0.55);font-family:system-ui,sans-serif;font-size:11.5px;line-height:1.4;";
    if (tlSlot) {
      tlSlot.appendChild(hud);
    } else {
      hud.style.position = "fixed";
      hud.style.top = "8px";
      hud.style.left = "8px";
      hud.style.maxWidth = "440px";
      hud.style.zIndex = "9999";
      document.body.appendChild(hud);
    }
  } else if (tlSlot && hud.parentElement !== tlSlot) {
    tlSlot.appendChild(hud);
  }

  var bar = document.getElementById("ar-t2-btn-bar");
  if (!bar) {
    var p4Bar = document.querySelector("#ar-t2-ui-root > div:nth-child(2)");
    if (p4Bar) {
      bar = p4Bar;
    } else {
      bar = document.createElement("div");
      bar.style.cssText =
        "display:flex;flex-wrap:wrap;gap:6px;justify-content:center;pointer-events:auto;";
      if (bcSlot) {
        bcSlot.appendChild(bar);
      } else {
        bar.style.position = "fixed";
        bar.style.bottom = "10px";
        bar.style.left = "8px";
        bar.style.right = "8px";
        bar.style.maxWidth = "640px";
        bar.style.margin = "0 auto";
        bar.style.zIndex = "9999";
        document.body.appendChild(bar);
      }
    }
    bar.id = "ar-t2-btn-bar";
  } else if (bcSlot && bar.parentElement !== bcSlot) {
    bcSlot.appendChild(bar);
  }

  return { hud: hud, bar: bar };
};

P7UxFallbackController.prototype._buildDockUi = function () {
  var box = this._getOrCreateContainers();
  var prevRow = document.getElementById("p7-ux-line");
  if (prevRow) prevRow.remove();

  var row = document.createElement("div");
  row.id = "p7-ux-line";
  row.className = "ar-hud-body";
  row.style.cssText =
    "margin-top:4px;padding-top:4px;border-top:1px solid rgba(148,163,184,0.28);color:#a5b4fc;font-weight:600;";
  box.hud.appendChild(row);
  this._uxRow = row;

  var self = this;
  var mk = function (id, txt, bg, fn) {
    var old = document.getElementById(id);
    if (old) old.remove();
    var b = document.createElement("button");
    b.id = id;
    b.type = "button";
    b.textContent = txt;
    b.style.cssText =
      "padding:7px 10px;border:0;border-radius:999px;color:#fff;font-weight:700;font-size:11px;cursor:pointer;background:" +
      bg +
      ";";
    b.addEventListener("click", function (e) {
      e.stopPropagation();
      fn();
    });
    return b;
  };

  var barBtns = box.bar.getElementsByTagName
    ? box.bar.getElementsByTagName("button")
    : [];
  for (var bi = 0; bi < barBtns.length; bi++) {
    if (
      barBtns[bi].textContent &&
      barBtns[bi].textContent === "Mode 3D Orbit"
    ) {
      barBtns[bi].style.display = "none";
    }
  }

  this._btnLock = mk(
    "p7-btn-lock",
    "P7: Skala TERKUNCI",
    "#4f46e5",
    function () {
      self.toggleScaleLock();
    },
  );
  this._btnZoom = mk("p7-btn-zoom", "P7: Uji +Skala", "#0284c7", function () {
    self.testScaleChange();
  });
  this._btnOrbit = mk(
    "p7-btn-orbit",
    "P7: Mode 3D Orbit",
    "#0d9488",
    function () {
      self.toggleOrbit3d();
    },
  );

  box.bar.appendChild(this._btnLock);
  box.bar.appendChild(this._btnZoom);
  box.bar.appendChild(this._btnOrbit);

  this._renderState();
};

P7UxFallbackController.prototype.toggleScaleLock = function () {
  this._scaleLocked = !this._scaleLocked;
  if (this._scaleLocked) {
    this._curScale = 0.25;
    if (this._cube) this._cube.setLocalScale(0.26, 0.26, 0.26);
  }
  this._renderState();
};

P7UxFallbackController.prototype.testScaleChange = function () {
  if (this._scaleLocked) {
    this._renderState("DITOLAK (Skala 1:1 Terkunci)");
    return;
  }
  this._curScale = Math.abs(this._curScale - 0.36) < 0.02 ? 0.25 : 0.36;
  if (this._cube)
    this._cube.setLocalScale(this._curScale, this._curScale, this._curScale);
  this._renderState("Diubah ke " + this._curScale.toFixed(2) + " m");
};

P7UxFallbackController.prototype.toggleOrbit3d = function () {
  this._isOrbitMode = !this._isOrbitMode;
  var vid =
    document.getElementById("ar-t2-cam-video") ||
    document.getElementById("p1-cam-video");
  if (this._isOrbitMode && vid) {
    if (vid.srcObject && vid.srcObject.getTracks) {
      var tracks = vid.srcObject.getTracks();
      for (var i = 0; i < tracks.length; i++) tracks[i].stop();
    }
    vid.remove();
  }
  if (this.entity && this.entity.camera) {
    this.entity.camera.clearColor = this._isOrbitMode
      ? new pc.Color(0.94, 0.97, 1.0, 1.0)
      : new pc.Color(0, 0, 0, 0);
  }
  if (this._plane) {
    this._plane.setLocalScale(0.55, 1, 0.55);
    this._plane.setPosition(0, 0, -1.2);
    this._plane.enabled = this._isOrbitMode;
  }
  if (this._btnOrbit) {
    this._btnOrbit.textContent = this._isOrbitMode
      ? "P7: Mode 3D AKTIF"
      : "P7: Mode 3D Orbit";
    this._btnOrbit.style.background = this._isOrbitMode ? "#16a34a" : "#0d9488";
  }
  this._renderState(
    this._isOrbitMode
      ? "Mode 3D Orbit Aktif (Kamera Mati)"
      : "Siap Mode Kamera AR",
  );
};

P7UxFallbackController.prototype._renderState = function (note) {
  if (!this._uxRow) return;
  var lockText = this._scaleLocked
    ? "TERKUNCI 1:1 (" + this._curScale.toFixed(2) + "m)"
    : "BEBAS (" + this._curScale.toFixed(2) + "m)";
  if (this._btnLock) {
    this._btnLock.textContent = this._scaleLocked
      ? "P7: Skala TERKUNCI"
      : "P7: Skala BEBAS";
  }
  this._uxRow.textContent =
    "P7 UX: " +
    lockText +
    " | " +
    (note || "Privasi kamera lokal & fallback siap");
};
