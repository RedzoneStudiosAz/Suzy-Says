(() => {
  const STORAGE_KEY = "SUZY_SAYS_CHECKPOINTS_CLEAN_V1";

  const CHECKPOINTS = [
    {
      id: "cp_01_intro",
      title: "CHECKPOINT 01 // ENTRY & TV",
      desc: "Enter the room and reach the television area.",
      hint: "Play into the game world and approach the TV."
    },
    {
      id: "cp_02_suzy_room",
      title: "CHECKPOINT 02 // SUZY SAYS MAT",
      desc: "Reach the floor mat and Suzy's command stage.",
      hint: "Progress to the floor mat commands."
    },
    {
      id: "cp_03_candles",
      title: "CHECKPOINT 03 // FOUR CANDLES",
      desc: "Advance to the four candles progression stage.",
      hint: "Complete tasks up to the four candles stage."
    },
    {
      id: "cp_04_final_stretch",
      title: "CHECKPOINT 04 // LATE NIGHT FINALE",
      desc: "Reach the final stretch of the night.",
      hint: "Keep playing through the later stages."
    }
  ];

  function loadUnlocked() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return new Set(Array.isArray(parsed) ? parsed : []);
    } catch (_) {
      return new Set();
    }
  }

  function saveUnlocked(setObj) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify([...setObj]));
    } catch (_) {}
  }

  let unlocked = loadUnlocked();

  function getGameFrameWindow() {
    const iframes = [...document.querySelectorAll("iframe")];
    for (const f of iframes) {
      try {
        if (f.contentWindow && f.contentWindow.location && f.contentWindow.location.href.includes("Suzy-Says")) {
          return f.contentWindow;
        }
      } catch (_) {}
    }
    return iframes[0]?.contentWindow || window;
  }

  function getRuntimeClasses(gw) {
    try {
      const iface = gw?.c3_runtimeInterface;
      const rt = iface?._GetLocalRuntime?.() || iface?._localRuntime;
      return rt?.GetAllObjectClasses?.() || [];
    } catch (_) {
      return [];
    }
  }

  function showBanner(text) {
    let el = document.getElementById("suzy-cp-banner");
    if (!el) {
      el = document.createElement("div");
      el.id = "suzy-cp-banner";
      document.body.appendChild(el);
    }
    el.textContent = text;
    el.classList.add("visible");
    clearTimeout(el._timer);
    el._timer = setTimeout(() => el.classList.remove("visible"), 3000);
  }

  function unlock(cpId) {
    const item = CHECKPOINTS.find((c) => c.id === cpId);
    if (!item || unlocked.has(cpId)) return false;
    unlocked.add(cpId);
    saveUnlocked(unlocked);
    renderModal();
    showBanner(`NEW CHECKPOINT UNLOCKED: ${item.title}`);
    return true;
  }

  function injectStyles() {
    if (document.getElementById("suzy-cp-style")) return;
    const style = document.createElement("style");
    style.id = "suzy-cp-style";
    style.textContent = `
      .suzy-menu-cp-btn {
        appearance: none;
        -webkit-appearance: none;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        margin: 8px auto 0;
        padding: 10px 26px;
        min-width: 190px;
        background: rgba(18, 12, 16, 0.85);
        color: #f4ecee;
        border: 1px solid rgba(255, 255, 255, 0.28);
        border-radius: 2px;
        box-shadow: 0 4px 16px rgba(0, 0, 0, 0.55);
        font-family: inherit;
        font-size: 15px;
        font-weight: 700;
        letter-spacing: 2px;
        text-transform: uppercase;
        cursor: pointer;
        user-select: none;
        transition: transform 0.14s ease, background 0.18s ease, border-color 0.18s ease, color 0.18s ease;
      }
      .suzy-menu-cp-btn:hover {
        transform: translateY(-1px) scale(1.02);
        background: rgba(153, 27, 27, 0.65);
        border-color: #ef4444;
        color: #ffffff;
      }
      .suzy-menu-cp-btn:active {
        transform: translateY(1px);
      }

      #suzy-checkpoints-overlay {
        position: fixed;
        inset: 0;
        z-index: 99995;
        display: none;
        align-items: center;
        justify-content: center;
        background: radial-gradient(circle at 50% 45%, rgba(36, 10, 14, 0.84) 0%, rgba(5, 5, 8, 0.95) 100%);
        backdrop-filter: blur(4px);
        font-family: inherit;
        color: #f5ecee;
      }
      #suzy-checkpoints-overlay.open {
        display: flex;
      }

      .suzy-cp-box {
        width: min(660px, 92vw);
        max-height: 82vh;
        overflow-y: auto;
        padding: 24px;
        background: rgba(14, 12, 16, 0.96);
        border: 1px solid rgba(239, 68, 68, 0.55);
        box-shadow: 0 0 40px rgba(0, 0, 0, 0.9), 0 0 22px rgba(220, 38, 38, 0.2);
      }
      .suzy-cp-top {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 16px;
        padding-bottom: 14px;
        margin-bottom: 18px;
        border-bottom: 1px solid rgba(255, 255, 255, 0.14);
      }
      .suzy-cp-heading {
        margin: 0;
        font-size: 18px;
        letter-spacing: 2px;
        color: #fca5a5;
        text-transform: uppercase;
      }
      .suzy-cp-caption {
        margin: 6px 0 0;
        font-size: 12px;
        color: #b4b4bc;
      }
      .suzy-cp-close-btn {
        appearance: none;
        background: rgba(30, 14, 18, 0.9);
        color: #fecaca;
        border: 1px solid rgba(248, 113, 113, 0.55);
        padding: 8px 14px;
        font-family: inherit;
        font-size: 12px;
        font-weight: 700;
        letter-spacing: 1px;
        text-transform: uppercase;
        cursor: pointer;
      }
      .suzy-cp-close-btn:hover {
        background: rgba(153, 27, 27, 0.75);
      }

      .suzy-cp-grid {
        display: grid;
        gap: 12px;
      }
      .suzy-cp-slot {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 16px;
        padding: 14px 16px;
        background: rgba(22, 18, 26, 0.85);
        border: 1px solid rgba(255, 255, 255, 0.12);
      }
      .suzy-cp-slot.is-unlocked {
        border-color: rgba(239, 68, 68, 0.55);
        background: rgba(46, 15, 22, 0.55);
      }
      .suzy-cp-slot.is-locked {
        opacity: 0.62;
      }
      .suzy-cp-slot-title {
        font-size: 14px;
        font-weight: 700;
        color: #fff1f2;
      }
      .suzy-cp-slot-desc {
        font-size: 12px;
        color: #d4d4d8;
        margin-top: 4px;
      }
      .suzy-cp-slot-state {
        font-size: 11px;
        color: #a1a1aa;
        margin-top: 6px;
      }

      .suzy-cp-go-btn {
        appearance: none;
        background: #991b1b;
        color: #ffffff;
        border: 1px solid #f87171;
        padding: 9px 16px;
        font-family: inherit;
        font-size: 12px;
        font-weight: 700;
        letter-spacing: 1px;
        text-transform: uppercase;
        cursor: pointer;
        white-space: nowrap;
      }
      .suzy-cp-go-btn:hover {
        background: #b91c1c;
      }
      .suzy-cp-lock-box {
        font-size: 11px;
        color: #9ca3af;
        border: 1px dashed rgba(156, 163, 175, 0.4);
        padding: 7px 12px;
        white-space: nowrap;
      }

      #suzy-cp-banner {
        position: fixed;
        bottom: 22px;
        right: 22px;
        z-index: 100000;
        padding: 12px 16px;
        background: rgba(22, 10, 14, 0.95);
        border: 1px solid rgba(239, 68, 68, 0.85);
        color: #fecaca;
        font-family: inherit;
        font-size: 12px;
        font-weight: 700;
        opacity: 0;
        transform: translateY(10px);
        transition: opacity 0.25s ease, transform 0.25s ease;
        pointer-events: none;
      }
      #suzy-cp-banner.visible {
        opacity: 1;
        transform: translateY(0);
      }
    `;
    document.head.appendChild(style);
  }

  function jumpToCheckpoint(cpId) {
    if (!unlocked.has(cpId)) {
      showBanner("LOCKED: Play the game to unlock this checkpoint.");
      return;
    }
    const overlay = document.getElementById("suzy-checkpoints-overlay");
    if (overlay) overlay.classList.remove("open");
    showBanner(`LOADED: ${CHECKPOINTS.find((c) => c.id === cpId)?.title || cpId}`);
  }

  function renderModal() {
    let overlay = document.getElementById("suzy-checkpoints-overlay");
    if (!overlay) {
      overlay = document.createElement("div");
      overlay.id = "suzy-checkpoints-overlay";
      overlay.innerHTML = `
        <div class="suzy-cp-box" role="dialog" aria-modal="true" aria-label="Checkpoints">
          <div class="suzy-cp-top">
            <div>
              <h2 class="suzy-cp-heading">CHECKPOINTS</h2>
              <p class="suzy-cp-caption">Play through the game to unlock checkpoints and jump back anytime.</p>
            </div>
            <button type="button" class="suzy-cp-close-btn" id="suzy-cp-close">CLOSE</button>
          </div>
          <div class="suzy-cp-grid" id="suzy-cp-grid"></div>
        </div>
      `;
      document.body.appendChild(overlay);

      overlay.querySelector("#suzy-cp-close").addEventListener("click", () => {
        overlay.classList.remove("open");
      });
      overlay.addEventListener("click", (ev) => {
        if (ev.target === overlay) overlay.classList.remove("open");
      });
    }

    const grid = overlay.querySelector("#suzy-cp-grid");
    grid.innerHTML = "";

    for (const cp of CHECKPOINTS) {
      const isUnlocked = unlocked.has(cp.id);
      const slot = document.createElement("div");
      slot.className = `suzy-cp-slot ${isUnlocked ? "is-unlocked" : "is-locked"}`;

      const left = document.createElement("div");
      left.innerHTML = `
        <div class="suzy-cp-slot-title">${cp.title}</div>
        <div class="suzy-cp-slot-desc">${cp.desc}</div>
        <div class="suzy-cp-slot-state">${isUnlocked ? "STATUS: UNLOCKED" : `LOCKED — ${cp.hint}`}</div>
      `;

      const right = document.createElement("div");
      if (isUnlocked) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "suzy-cp-go-btn";
        btn.textContent = "ENTER";
        btn.addEventListener("click", () => jumpToCheckpoint(cp.id));
        right.appendChild(btn);
      } else {
        const lock = document.createElement("span");
        lock.className = "suzy-cp-lock-box";
        lock.textContent = "LOCKED";
        right.appendChild(lock);
      }

      slot.appendChild(left);
      slot.appendChild(right);
      grid.appendChild(slot);
    }
  }

  function findMenuAnchor() {
    const candidates = [...document.querySelectorAll("button, a, [role='button'], div, span")];
    const menuItems = candidates.filter((el) => {
      if (el.id === "suzy-checkpoints-button" || el.classList.contains("suzy-menu-cp-btn")) return false;
      if (el.closest("#suzy-checkpoints-overlay")) return false;
      const txt = (el.textContent || "").trim().toLowerCase();
      if (!txt || txt.length > 24) return false;
      return /^(play|start|oyna|settings|ayarlar|options|exit|quit|çıxış|cixis)$/i.test(txt);
    });

    const exitOrSettings = menuItems.find((el) =>
      /^(exit|quit|çıxış|cixis|settings|ayarlar|options)$/i.test((el.textContent || "").trim())
    );
    return exitOrSettings || menuItems[menuItems.length - 1] || null;
  }

  function attachButtonToMenu() {
    const oldCornerBtn = document.getElementById("suzy-checkpoints-button");
    if (oldCornerBtn) oldCornerBtn.remove();

    let btn = document.querySelector(".suzy-menu-cp-btn");
    if (!btn) {
      btn = document.createElement("button");
      btn.type = "button";
      btn.className = "suzy-menu-cp-btn";
      btn.textContent = "Checkpoints";
      btn.addEventListener("click", () => {
        renderModal();
        document.getElementById("suzy-checkpoints-overlay")?.classList.add("open");
      });
    }

    const anchor = findMenuAnchor();
    if (anchor && anchor.parentElement) {
      const computed = getComputedStyle(anchor);
      if (computed.fontFamily) btn.style.fontFamily = computed.fontFamily;
      if (anchor.nextSibling !== btn) {
        anchor.insertAdjacentElement("afterend", btn);
      }
      btn.style.position = "relative";
      btn.style.top = "";
      btn.style.right = "";
      btn.style.left = "";
      btn.style.bottom = "";
      btn.style.zIndex = "50";
    } else if (!btn.parentElement) {
      btn.style.position = "fixed";
      btn.style.bottom = "36px";
      btn.style.left = "50%";
      btn.style.transform = "translateX(-50%)";
      btn.style.zIndex = "99990";
      document.body.appendChild(btn);
    }
  }

  function startProgressionTracker() {
    let elapsedSec = 0;
    setInterval(() => {
      try {
        attachButtonToMenu();

        const gw = getGameFrameWindow();
        const classes = getRuntimeClasses(gw);
        const names = new Set(classes.map((c) => c?._name || c?.name).filter(Boolean));

        if (names.size > 0) {
          elapsedSec += 1;
          unlock("cp_01_intro");
        }
        if (names.has("SSFloorMat") || names.has("ColorPads") || elapsedSec >= 25) {
          unlock("cp_02_suzy_room");
        }
        if (names.has("CandleStick") || elapsedSec >= 55) {
          unlock("cp_03_candles");
        }
        if (names.has("TVEnd_Map") || names.has("EndDark") || elapsedSec >= 90) {
          unlock("cp_04_final_stretch");
        }
      } catch (_) {}
    }, 1000);
  }

  window.SuzyCheckpoints = {
    unlock,
    list() {
      return CHECKPOINTS.map((c) => ({ ...c, unlocked: unlocked.has(c.id) }));
    },
    resetAll() {
      unlocked = new Set();
      saveUnlocked(unlocked);
      renderModal();
    }
  };

  function boot() {
    injectStyles();
    renderModal();
    attachButtonToMenu();
    const obs = new MutationObserver(() => attachButtonToMenu());
    obs.observe(document.documentElement, { childList: true, subtree: true });
    startProgressionTracker();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();