(() => {
  const TARGET_SEQUENCE = ["red", "yellow", "red", "green", "blue", "yellow"];
  let currentIndex = 0;
  let puzzleActive = false;
  let dvdSpawned = false;
  let dvdPickedUp = false;
  let endingTriggered = false;

  function getRuntime() {
    return (
      window.c3_runtimeInterface?._GetLocalRuntime?.() ||
      window.cr_getC3Runtime?.() ||
      null
    );
  }

  function getText(key, lang = "aze") {
    const dict = window.__SUZY_TEXTS__;
    if (dict && dict[key]) {
      return dict[key][lang] || dict[key].aze || dict[key].eng || "";
    }
    return "";
  }

  function playAudio(name) {
    const rt = getRuntime();
    try {
      if (rt) {
        rt.callHook?.("playAudio", name);
      }
    } catch (_) {}

    const el = new Audio(`media/${name}.webm`);
    el.volume = 0.85;
    el.play().catch(() => {});
  }

  function setTaskText(key) {
    const rt = getRuntime();
    const taskObj = rt?.objects?.Task_Text;
    if (!taskObj) return;
    const txt = getText(key, "aze");
    if (!txt) return;
    for (const inst of taskObj.getAllInstances()) {
      inst.text = txt;
      inst.isVisible = true;
    }
  }

  function setSubtitle(key) {
    const rt = getRuntime();
    const subObj = rt?.objects?.SubtitlesText;
    if (!subObj) return;
    const txt = getText(key, "aze");
    if (!txt) return;
    for (const inst of subObj.getAllInstances()) {
      inst.text = txt;
      inst.isVisible = true;
    }
  }

  function turnOffTV() {
    const rt = getRuntime();
    if (!rt) return;

    if (rt.objects?.TVScreen) {
      for (const inst of rt.objects.TVScreen.getAllInstances()) {
        inst.isVisible = false;
      }
    }
    if (rt.objects?.Light_TV) {
      for (const inst of rt.objects.Light_TV.getAllInstances()) {
        inst.isVisible = false;
      }
    }
  }

  function spawnDVD() {
    if (dvdSpawned) return;
    dvdSpawned = true;

    const rt = getRuntime();
    turnOffTV();
    playAudio("ss_stop");
    setSubtitle("SUZYSTOP");

    setTimeout(() => {
      if (rt?.objects?.DVDDisc) {
        for (const inst of rt.objects.DVDDisc.getAllInstances()) {
          inst.isVisible = true;
          inst.collisionEnabled = true;
        }
      }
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
      if (rt?.objects?.DVDDisc) {
        for (const inst of rt.objects.DVDDisc.getAllInstances()) {
          inst.isVisible = false;
        }
      }
      if (rt?.objects?.EndDark) {
        for (const inst of rt.objects.EndDark.getAllInstances()) {
          inst.isVisible = true;
          inst.opacity = 1;
        }
      }
      if (rt?.objects?.TheEnd_Sprite) {
        for (const inst of rt.objects.TheEnd_Sprite.getAllInstances()) {
          inst.isVisible = true;
        }
      }
    }, 1200);
  }

  fetch("suzysaystext.json")
    .then((r) => r.json())
    .then((data) => {
      window.__SUZY_TEXTS__ = data;
    })
    .catch(() => {});

  window.SuzyCustomEnding = {
    activatePuzzle(state = true) {
      puzzleActive = state;
      currentIndex = 0;
    },
    stepColor(colorName) {
      if (!puzzleActive || dvdSpawned) return;
      const norm = String(colorName).toLowerCase().trim();
      if (norm === TARGET_SEQUENCE[currentIndex]) {
        currentIndex++;
        if (currentIndex >= TARGET_SEQUENCE.length) {
          puzzleActive = false;
          spawnDVD();
        }
      } else {
        currentIndex = norm === TARGET_SEQUENCE[0] ? 1 : 0;
      }
    },
    interactWithDVD() {
      if (!dvdSpawned || endingTriggered) return;
      if (!dvdPickedUp) {
        dvdPickedUp = true;
        playAudio("dvdpickup");
      } else {
        snapDVD();
      }
    }
  };
})();