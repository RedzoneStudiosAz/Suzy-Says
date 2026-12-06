(() => {
  const STORAGE_KEY = "SUZY_SAYS_UNLOCKED_CHECKPOINTS_V1";

  const CHECKPOINTS = [
    {
      id: "cp_tv_wake",
      title: "01 // TV Wake-Up",
      desc: "Turn on and watch the TV broadcast begin.",
      hint: "Reach the TV screen in the room."
    },
    {
      id: "cp_commands",
      title: "02 // Suzy's Commands",
      desc: "Survive Suzy's color & action commands.",
      hint: "Follow Suzy Says commands on the floor mat."
    },
    {
      id: "cp_four_candles",
      title: "03 // Four Candles",
      desc: "Reach the four candles objective.",
      hint: "Complete tasks up to the 4 candles stage."
    },
    {
      id: "cp_dvd_ending",
      title: "04 // The DVD Ending",
      desc: "Trigger the TV glitch & DVD sequence.",
      hint: "Complete the secret color sequence & DVD event."
    }
  ];

  function loadUnlocked() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const arr = raw ? JSON.parse(raw) : [];
      return new Set(Array.isArray(arr) ? arr : []);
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

  function unlockCheckpoint(id) {
    const exists = CHECKPOINTS.some((c) => c.id === id);
    if (!exists || unlocked.has(id)) return false;
    unlocked.add(id);
    saveUnlocked(unlocked);
    renderCheckpointsModal();
    showToast(`Checkpoint Unlocked: ${CHECKPOINTS.find((c) => c.id === id)?.title || id}`);
    return true;
  }

  function showToast(msg) {
    let toast = document.getElementById("cp-toast");
    if (!toast) {
      toast = document.createElement("div");
      toast.id = "cp-toast";
      document.body.appendChild(toast);
    }
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(toast._t);
    toast._t = setTimeout(() => toast.classList.remove("show"), 3200);
  }

  function getGameFrameWindow() {
    const iframe = document.querySelector("iframe");
    if (iframe && iframe.contentWindow) return iframe.contentWindow;
    return window;
  }

  function injectStyles() {
    if (document.getElementById("suzy-cp-styles")) return;
    const style = document.createElement("style");
    style.id = "suzy-cp-styles";
    style.textContent = `
      #suzy-cp-btn {
        position: fixed;
        top: 18px;
        right: 18px;
        z-index: 99990;
        background: rgba(16, 10, 14, 0.88);
        color: #f3e8ee;
        border: 1px solid rgba(220, 38, 38, 0.65);
        box-shadow: 0 0 18px rgba(220, 38, 38, 0.25), inset 0 0 10px rgba(255, 255, 255, 0.04);
        padding: 10px 16px;
        font-family: monospace, sans-serif;
        font-size: 13px;
        font-weight: 700;
        letter-spacing: 1.4px;
        text-transform: uppercase;
        cursor: pointer;
        backdrop-filter: blur(6px);
        transition: transform 0.15s ease, box-shadow 0.2s ease, background 0.2s ease;
      }
      #suzy-cp-btn:hover {
        transform: translateY(-1px);
        background: rgba(153, 27, 27, 0.45);
        box-shadow: 0 0 24px rgba(239, 68, 68, 0.5);
      }

      #suzy-cp-modal {
        position: fixed;
        inset: 0;
        z-index: 99995;
        display: none;
        align-items: center;
        justify-content: center;
        background: radial-gradient(circle at center, rgba(35, 8, 14, 0.84) 0%, rgba(5, 5, 8, 0.96) 100%);
        backdrop-filter: blur(5px);
        font-family: monospace, sans-serif;
        color: #f4ecee;
      }
      #suzy-cp-modal.open {
        display: flex;
      }

      .cp-panel {
        width: min(680px, 92vw);
        max-height: 84vh;
        overflow-y: auto;
        background: rgba(14, 12, 16, 0.95);
        border: 1px solid rgba(239, 68, 68, 0.45);
        box-shadow: 0 0 40px rgba(0, 0, 0, 0.85), 0 0 22px rgba(220, 38, 38, 0.18);
        padding: 24px;
        position: relative;
      }

      .cp-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        border-bottom: 1px solid rgba(255, 255, 255, 0.12);
        padding-bottom: 14px;
        margin-bottom: 18px;
      }
      .cp-title {
        margin: 0;
        font-size: 18px;
        letter-spacing: 2px;
        color: #fca5a5;
        text-transform: uppercase;
      }
      .cp-sub {
        margin: 4px 0 0;
        font-size: 12px;
        color: #a1a1aa;
      }
      .cp-close {
        background: transparent;
        color: #fca5a5;
        border: 1px solid rgba(248, 113, 113, 0.4);
        padding: 6px 12px;
        cursor: pointer;
        font-family: inherit;
        font-size: 12px;
      }
      .cp-close:hover {
        background: rgba(220, 38, 38, 0.25);
      }

      .cp-list {
        display: grid;
        gap: 12px;
      }
      .cp-card {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 16px;
        padding: 14px 16px;
        border: 1px solid rgba(255, 255, 255, 0.1);
        background: rgba(24, 20, 28, 0.75);
      }
      .cp-card.unlocked {
        border-color: rgba(239, 68, 68, 0.5);
        background: rgba(45, 14, 20, 0.55);
      }
      .cp-card.locked {
        opacity: 0.62;
      }
      .cp-card-title {
        font-size: 14px;
        font-weight: 700;
        margin-bottom: 4px;
      }
      .cp-card-desc {
        font-size: 12px;
        color: #d4d4d8;
      }
      .cp-card-hint {
        font-size: 11px;
        color: #9ca3af;
        margin-top: 4px;
      }

      .cp-btn-enter {
        background: #991b1b;
        color: #fff;
        border: 1px solid #ef4444;
        padding: 8px 14px;
        font-family: inherit;
        font-size: 12px;
        font-weight: 700;
        cursor: pointer;
        white-space: nowrap;
      }
      .cp-btn-enter:hover {
        background: #b91c1c;
      }
      .cp-badge-locked {
        font-size: 11px;
        color: #9ca3af;
        border: 1px dashed rgba(156, 163, 175, 0.35);
        padding: 6px 10px;
        white-space: nowrap;
      }

      #cp-toast {
        position: fixed;
        bottom: 22px;
        right: 22px;
        z-index: 100000;
        background: rgba(20, 12, 16, 0.94);
        border: 1px solid rgba(239, 68, 68, 0.75);
        color: #fecaca;
        padding: 12px 16px;
        font-family: monospace, sans-serif;
        font-size: 12px;
        opacity: 0;
        transform: translateY(10px);
        transition: opacity 0.25s ease, transform 0.25s ease;
        pointer-events: none;
      }
      #cp-toast.show {
        opacity: 1;
        transform: translateY(0);
      }
    `;
    document.head.appendChild(style);
  }

  function enterCheckpoint(cpId) {
    if (!unlocked.has(cpId)) {
      showToast("This checkpoint is locked. Play the game to unlock it!");
      return;
    }

    const modal = document.getElementById("suzy-cp-modal");
    if (modal) modal.classList.remove("open");

    const gw = getGameFrameWindow();
    const ce = gw?.SuzyCustomEnding;

    if (cpId === "cp_tv_wake") {
      ce?.setTV?.("Static", 0);
      showToast("Entered: TV Wake-Up");
    } else if (cpId === "cp_commands") {
      ce?.setTV?.("Command", 0);
      showToast("Entered: Suzy's Commands");
    } else if (cpId === "cp_four_candles") {
      ce?.activatePuzzle?.(true);
      showToast("Entered: Four Candles");
    } else if (cpId === "cp_dvd_ending") {
      ce?.activatePuzzle?.(true);
      showToast("Entered: The DVD Ending");
    }
  }

  function renderCheckpointsModal() {
    let modal = document.getElementById("suzy-cp-modal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "suzy-cp-modal";
      modal.innerHTML = `
        <div class="cp-panel">
          <div class="cp-header">
            <div>
              <h2 class="cp-title">Checkpoints</h2>
              <p class="cp-sub">Unlock checkpoints naturally by playing and progressing through the game.</p>
            </div>
            <button class="cp-close" id="cp-close-btn">CLOSE [X]</button>
          </div>
          <div class="cp-list" id="cp-list-container"></div>
        </div>
      `;
      document.body.appendChild(modal);

      modal.querySelector("#cp-close-btn").addEventListener("click", () => {
        modal.classList.remove("open");
      });
      modal.addEventListener("click", (e) => {
        if (e.target === modal) modal.classList.remove("open");
      });
    }

    const listEl = modal.querySelector("#cp-list-container");
    listEl.innerHTML = "";

    for (const cp of CHECKPOINTS) {
      const isUnlocked = unlocked.has(cp.id);
      const card = document.createElement("div");
      card.className = `cp-card ${isUnlocked ? "unlocked" : "locked"}`;

      const info = document.createElement("div");
      info.innerHTML = `
        <div class="cp-card-title">${cp.title}</div>
        <div class="cp-card-desc">${cp.desc}</div>
        <div class="cp-card-hint">${isUnlocked ? "Status: Unlocked" : `Requirement: ${cp.hint}`}</div>
      `;

      const action = document.createElement("div");
      if (isUnlocked) {
        const btn = document.createElement("button");
        btn.className = "cp-btn-enter";
        btn.textContent = "ENTER";
        btn.addEventListener("click", () => enterCheckpoint(cp.id));
        action.appendChild(btn);
      } else {
        const badge = document.createElement("span");
        badge.className = "cp-badge-locked";
        badge.textContent = "LOCKED";
        action.appendChild(badge);
      }

      card.appendChild(info);
      card.appendChild(action);
      listEl.appendChild(card);
    }
  }

  function createMainScreenButton() {
    if (document.getElementById("suzy-cp-btn")) return;
    const btn = document.createElement("button");
    btn.id = "suzy-cp-btn";
    btn.type = "button";
    btn.textContent = "Checkpoints";
    btn.addEventListener("click", () => {
      renderCheckpointsModal();
      document.getElementById("suzy-cp-modal")?.classList.add("open");
    });
    document.body.appendChild(btn);
  }

  function watchGameProgress() {
    setInterval(() => {
      try {
        const gw = getGameFrameWindow();
        const ce = gw?.SuzyCustomEnding;
        const st = ce?.status?.();

        const rt = gw?.c3_runtimeInterface?._GetLocalRuntime?.() || gw?.c3_runtimeInterface?._localRuntime;
        const classes = rt?.GetAllObjectClasses?.() || [];

        const hasTV = classes.some((c) => (c._name || c.name) === "TVScreen");
        if (hasTV) {
          unlockCheckpoint("cp_tv_wake");
        }

        const hasSSEvents = classes.some((c) => (c._name || c.name) === "SS_Events");
        if (hasSSEvents) {
          unlockCheckpoint("cp_commands");
        }

        if (st?.puzzleActive) {
          unlockCheckpoint("cp_four_candles");
        }

        if (st?.dvdSpawned || st?.screamTriggered) {
          unlockCheckpoint("cp_dvd_ending");
        }
      } catch (_) {}
    }, 1000);
  }

  window.SuzyCheckpoints = {
    unlock: unlockCheckpoint,
    list() {
      return CHECKPOINTS.map((c) => ({ ...c, unlocked: unlocked.has(c.id) }));
    },
    resetProgress() {
      unlocked = new Set();
      saveUnlocked(unlocked);
      renderCheckpointsModal();
    }
  };

  function init() {
    injectStyles();
    createMainScreenButton();
    renderCheckpointsModal();
    watchGameProgress();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();