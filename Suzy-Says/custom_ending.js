(() => {
  const TARGET_SEQUENCE = ["red", "yellow", "red", "green", "blue", "yellow"];
  let currentIndex = 0;
  let puzzleActive = false;
  let dvdSpawned = false;
  let dvdPickedUp = false;
  let endingTriggered = false;
  let lastPadHitTime = 0;

  function getRuntime() {
    return window.c3_runtimeInterface?._GetLocalRuntime?.() || window.cr_getC3Runtime?.() || null;
  }

  function getAllObjectTypes(rt) {
    if (!rt) return [];
    if (rt.objects && typeof rt.objects === "object") return Object.values(rt.objects).filter(Boolean);
    if (typeof rt.GetAllObjectClasses === "function") return rt.GetAllObjectClasses();
    return [];
  }

  function getInstancesByName(rt, name) {
    const lower = name.toLowerCase();
    for (const objType of getAllObjectTypes(rt)) {
      const tName = (objType?.name || objType?._name || "").toLowerCase();
      if (tName === lower) {
        if (typeof objType.getAllInstances === "function") return objType.getAllInstances();
        if (Array.isArray(objType.instances)) return objType.instances;
        if (Array.isArray(objType._instances)) return objType._instances;
      }
    }
    return [];
  }

  function getText(key, lang = "aze") {
    const dict = window.__SUZY_TEXTS__;
    if (dict && dict[key]) return dict[key][lang] || dict[key].aze || dict[key].eng || "";
    return "";
  }

  function playAudio(name) {
    try { const rt = getRuntime(); rt?.callHook?.("playAudio", name); } catch (_) {}
    const el = new Audio("media/" + name + ".webm");
    el.volume = 0.85;
    el.play().catch(() => {});
  }

  function setTaskText(key) {
    const rt = getRuntime();
    const txt = getText(key, "aze");
    if (!txt) return;
    for (const inst of getInstancesByName(rt, "Task_Text")) { inst.text = txt; inst.isVisible = true; }
  }

  function setSubtitle(key) {
    const rt = getRuntime();
    const txt = getText(key, "aze");
    if (!txt) return;
    for (const inst of getInstancesByName(rt, "SubtitlesText")) { inst.text = txt; inst.isVisible = true; }
  }

  function turnOffTV() {
    const rt = getRuntime();
    for (const name of ["TVScreen", "Light_TV"]) {
      for (const inst of getInstancesByName(rt, name)) { inst.isVisible = false; }
    }
  }

  function spawnDVD() {
    if (dvdSpawned) return;
    dvdSpawned = true;
    puzzleActive = false;
    const rt = getRuntime();
    turnOffTV();
    playAudio("ss_stop");
    setSubtitle("SUZYSTOP");
    setTimeout(() => {
      for (const inst of getInstancesByName(rt, "DVDDisc")) { inst.isVisible = true; inst.collisionEnabled = true; }
      playAudio("dvdpickup");
      setTaskText("TASKDVD");
      setSubtitle("DVD_FOUND");
    }, 1500);
  }

  function snapDVD() {
    if (endingTriggered) return;
    endingTriggered = true;
    const rt = getRuntime();
    playAudio("dvd-snap");
    setSubtitle("ENDING_BROKEN");
    setTimeout(() => {
      playAudio("end_boom");
      for (const inst of getInstancesByName(rt, "DVDDisc")) { inst.isVisible = false; }
      for (const inst of getInstancesByName(rt, "EndDark")) { inst.isVisible = true; inst.opacity = 1; }
      for (const inst of getInstancesByName(rt, "TheEnd_Sprite")) { inst.isVisible = true; }
    }, 1200);
  }

  function detectColorFromInstance(inst) {
    if (!inst) return null;
    const animName = (inst.animationFrame?.animation?.name || inst.animName || "").toLowerCase();
    for (const c of ["red", "yellow", "green", "blue"]) { if (animName.includes(c)) return c; }
    const frameIdx = inst.animationFrameIndex ?? inst.frameIndex ?? inst.curFrame ?? null;
    if (typeof frameIdx === "number") { const mapByFrame = ["red", "yellow", "green", "blue"]; if (mapByFrame[frameIdx]) return mapByFrame[frameIdx]; }
    return null;
  }

  function isFourCandlesTaskActive(rt) {
    for (const inst of getInstancesByName(rt, "Task_Text")) {
      const t = (inst.text || "").toLowerCase();
      if (t.includes("4 sam") || t.includes("4 şam") || t.includes("4 candles") || t.includes("4 mum") || t.includes("4 свеч")) return true;
    }
    return false;
  }

  function checkOverlaps(rt) {
    const players = getInstancesByName(rt, "Player");
    if (!players.length) return;
    const p = players[0];
    const px = p.x ?? p.getX?.() ?? 0;
    const py = p.y ?? p.getY?.() ?? 0;
    if (puzzleActive && !dvdSpawned) {
      const pads = [...getInstancesByName(rt, "ColorPads"), ...getInstancesByName(rt, "SequencePad")];
      for (const pad of pads) {
        const w = (pad.width || 64) * 0.65;
        const h = (pad.height || 64) * 0.65;
        const dx = Math.abs(px - (pad.x || 0));
        const dy = Math.abs(py - (pad.y || 0));
        if (dx <= w && dy <= h) {
          const now = Date.now();
          if (now - lastPadHitTime > 250) {
            lastPadHitTime = now;
            const detected = detectColorFromInstance(pad);
            if (detected) window.SuzyCustomEnding.stepColor(detected);
          }
        }
      }
    }
  }

  function startWatcher() {
    setInterval(() => {
      const rt = getRuntime();
      if (!rt) return;
      if (!puzzleActive && !dvdSpawned && isFourCandlesTaskActive(rt)) { puzzleActive = true; currentIndex = 0; }
      checkOverlaps(rt);
    }, 100);
  }

  window.addEventListener("keydown", (e) => {
    if (!dvdSpawned || endingTriggered) return;
    if (e.key === "e" || e.key === "E" || e.code === "KeyE") {
      const rt = getRuntime();
      const players = getInstancesByName(rt, "Player");
      const discs = getInstancesByName(rt, "DVDDisc");
      if (players.length && discs.length) {
        const p = players[0]; const d = discs[0];
        if (Math.hypot((p.x || 0) - (d.x || 0), (p.y || 0) - (d.y || 0)) < 220) window.SuzyCustomEnding.interactWithDVD();
      }
    }
  });

  fetch("suzysaystext.json").then((r) => r.json()).then((data) => { window.__SUZY_TEXTS__ = data; }).catch(() => {});

  window.SuzyCustomEnding = {
    activatePuzzle(state = true) { puzzleActive = state; currentIndex = 0; },
    stepColor(colorName) {
      if (!puzzleActive || dvdSpawned) return;
      const norm = String(colorName).toLowerCase().trim();
      if (norm === TARGET_SEQUENCE[currentIndex]) {
        currentIndex++;
        if (currentIndex >= TARGET_SEQUENCE.length) { puzzleActive = false; spawnDVD(); }
      } else {
        currentIndex = norm === TARGET_SEQUENCE[0] ? 1 : 0;
      }
    },
    interactWithDVD() {
      if (!dvdSpawned || endingTriggered) return;
      if (!dvdPickedUp) { dvdPickedUp = true; playAudio("dvdpickup"); } else { snapDVD(); }
    },
    status() { return { puzzleActive, currentIndex, dvdSpawned, dvdPickedUp, endingTriggered }; }
  };

  startWatcher();
})();
