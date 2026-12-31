import {
  DEFAULT_MASCOT_APPEARANCE,
  MASCOT_PRESETS,
  type MascotAppearance,
} from "@/data/mascotPresets";
import { mountTibaCanvases, type MascotMood } from "@/scripts/tibaMascotEngine";

export function initLanding() {
  let activeAppearance: MascotAppearance = { ...DEFAULT_MASCOT_APPEARANCE };
  let activeMediaAccent = "#1DB954";
  let useMediaAccent = true;

  const bezelGlow = document.querySelector<HTMLElement>("[data-bezel-glow]");
  const studioGlow = document.querySelector<HTMLElement>("[data-studio-glow]");
  const demo = document.querySelector<HTMLElement>("[data-notch-demo]");
  const notchAnchor = document.querySelector<HTMLElement>(".notch-anchor");
  const welcomeBubble = document.querySelector<HTMLElement>(
    "[data-welcome-bubble]",
  );
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const updateGlowElement = (el: HTMLElement | null, hex: string | null) => {
    if (!el) return;
    el.style.setProperty("--glow-color", hex ?? activeAppearance.glowHex);
  };

  const mascotSystem = mountTibaCanvases({
    initialAppearance: activeAppearance,
    onGlow(role, hex) {
      if (role === "hero") {
        updateGlowElement(bezelGlow, hex);
      }
      if (role === "studio") {
        updateGlowElement(studioGlow, hex);
      }
    },

  });

  // Initialize glow colors
  updateGlowElement(bezelGlow, activeAppearance.glowHex);
  updateGlowElement(studioGlow, activeAppearance.glowHex);

  // Coucou-style first-run welcoming choreography in the macOS desktop notch
  const heroInst = mascotSystem.byRole("hero")[0];
  let welcomeTimer: ReturnType<typeof setTimeout> | undefined;
  let welcomeRunning = false;

  let simulationTimer: ReturnType<typeof setTimeout> | undefined;
  let simulationStep = 0;
  let agentsSelected = true;
  let permissionDenied = false;
  const simulationStates = ["running", "permission", "approved", "question", "answered"] as const;
  const simulationDurations = [3000, 7000, 1800, 4500, 2000];

  const stopSimulation = () => {
    clearTimeout(simulationTimer);
    heroInst?.engine.setMood("calm");
  };

  const runSimulation = () => {
    if (!demo || !heroInst || !agentsSelected || document.hidden || !notchAnchor?.classList.contains("is-ready")) return;
    const state = simulationStates[simulationStep];
    demo.querySelectorAll<HTMLElement>("[data-simulation-request]").forEach((request) => {
      const title = request.querySelector("[data-simulation-title]");
      const detail = request.querySelector("[data-simulation-detail]");
      const actions = request.querySelector<HTMLElement>("[data-simulation-actions]");
      if (title) title.textContent = request.dataset[state === "approved" && permissionDenied ? "denied" : state] ?? "";
      if (actions) actions.hidden = state !== "permission";
      if (detail) detail.textContent = state === "question" ? request.dataset.questionDetail ?? "" : state === "answered" ? request.dataset.answerDetail ?? "" : request.dataset.script ?? "";
      request.dataset.state = state === "approved" && permissionDenied ? "denied" : state;
    });
    if (state === "approved") {
      heroInst.engine.setMood(permissionDenied ? "sad" : "dancing", undefined, reducedMotion);
    } else {
      heroInst.engine.setMood(state === "permission" ? "agentPending" : state === "question" ? "question" : "calm", undefined, reducedMotion);
    }
    simulationTimer = setTimeout(() => {
      simulationStep = (simulationStep + 1) % simulationStates.length;
      if (simulationStep === 0) permissionDenied = false;
      runSimulation();
    }, simulationDurations[simulationStep]);
  };

  const setNotchPhase = (phase: "closed" | "welcoming" | "open") => {
    if (!notchAnchor) return;
    stopSimulation();
    notchAnchor.classList.toggle("is-compact", phase === "closed");
    notchAnchor.classList.toggle("is-welcoming", phase === "welcoming");
    notchAnchor.classList.toggle("is-ready", phase === "open");
    const agentDemo = notchAnchor.querySelector<HTMLElement>("[data-hero-agent-demo]");
    if (agentDemo) agentDemo.inert = phase !== "open";
    const menu = notchAnchor.querySelector<HTMLElement>("[data-hero-notch-menu]");
    if (menu) menu.inert = phase !== "open";
    if (phase === "open") {
      simulationStep = 0;
      permissionDenied = false;
      runSimulation();
    }
  };

  const runWelcomeSequence = () => {
    if (!heroInst || !notchAnchor) return;
    if (reducedMotion) {
      setNotchPhase("open");
      return;
    }
    clearTimeout(welcomeTimer);
    welcomeRunning = true;

    welcomeBubble?.classList.remove("is-visible");
    setNotchPhase("closed");

    welcomeTimer = setTimeout(() => {
      setNotchPhase("welcoming");
      heroInst.engine.onWelcomePhase = (phase) => {
        if (phase === "hello") {
          welcomeBubble?.classList.add("is-visible");
        } else if (phase === "done") {
          welcomeBubble?.classList.remove("is-visible");
          setNotchPhase("open");
          if (mediaSelected) renderMedia();
          welcomeRunning = false;
        }
      };
      heroInst.engine.triggerWelcome(performance.now() / 1000);
    }, 320);
  };

  if (heroInst && notchAnchor) {
    setNotchPhase(reducedMotion ? "open" : "closed");
    if (!reducedMotion) {
      // Trigger automatically once page paints
      requestAnimationFrame(() => {
        requestAnimationFrame(() => runWelcomeSequence());
      });
    }
    document
      .querySelectorAll<HTMLButtonElement>("[data-replay-welcome]")
      .forEach((btn) => {
        btn.addEventListener("click", () => {
          if (welcomeRunning) clearTimeout(welcomeTimer);
          runWelcomeSequence();
        });
      });
  }

  demo?.querySelectorAll<HTMLButtonElement>("[data-simulation-decision]").forEach((button) => {
    button.addEventListener("click", () => {
      if (simulationStates[simulationStep] !== "permission") return;
      clearTimeout(simulationTimer);
      permissionDenied = button.dataset.simulationDecision === "deny";
      simulationStep = 2;
      runSimulation();
    });
  });

  demo?.querySelectorAll<HTMLButtonElement>("[data-hero-provider]").forEach((button) => {
    button.addEventListener("click", () => {
      demo.querySelectorAll<HTMLButtonElement>("[data-hero-provider]").forEach((item) => {
        item.setAttribute("aria-pressed", String(item === button));
      });
      demo.querySelectorAll<HTMLElement>("[data-hero-provider-panel]").forEach((panel) => {
        panel.hidden = panel.dataset.heroProviderPanel !== button.dataset.heroProvider;
      });
    });
  });

  let mediaPlaying = true;
  let mediaSelected = false;
  let mediaSeconds = 42;
  let mediaTrack = 0;
  const mediaTitles = ["Morning Light", "Quiet Hours", "Night Drive"];
  const mediaPlay = notchAnchor?.querySelector<HTMLButtonElement>("[data-media-play]");
  const mediaProgress = notchAnchor?.querySelector<HTMLElement>("[data-media-progress]");
  const mediaTime = notchAnchor?.querySelector<HTMLElement>("[data-media-time]");
  const mediaTitle = notchAnchor?.querySelector<HTMLElement>("[data-media-title]");
  const renderMedia = () => {
    if (mediaTitle) mediaTitle.textContent = mediaTitles[mediaTrack];
    if (mediaTime) mediaTime.textContent = `${Math.floor(mediaSeconds / 60)}:${String(mediaSeconds % 60).padStart(2, "0")}`;
    if (mediaProgress) {
      mediaProgress.setAttribute("aria-valuenow", String(mediaSeconds));
      const bar = mediaProgress.querySelector<HTMLElement>("span");
      if (bar) bar.style.width = `${mediaSeconds / 180 * 100}%`;
    }
    if (mediaPlay) {
      mediaPlay.textContent = mediaPlaying ? "Ⅱ" : "▶";
      mediaPlay.setAttribute("aria-label", (mediaPlaying ? mediaPlay.dataset.pauseLabel : mediaPlay.dataset.playLabel) ?? "");
    }
    if (mediaSelected) heroInst?.engine.setMood(mediaPlaying ? "dancing" : "calm", "#fb2853", reducedMotion);
  };
  mediaPlay?.addEventListener("click", () => { mediaPlaying = !mediaPlaying; renderMedia(); });
  notchAnchor?.querySelector<HTMLButtonElement>("[data-media-previous]")?.addEventListener("click", () => {
    mediaTrack = (mediaTrack + mediaTitles.length - 1) % mediaTitles.length;
    mediaSeconds = 0;
    renderMedia();
  });
  notchAnchor?.querySelector<HTMLButtonElement>("[data-media-next]")?.addEventListener("click", () => {
    mediaTrack = (mediaTrack + 1) % mediaTitles.length;
    mediaSeconds = 0;
    renderMedia();
  });
  setInterval(() => {
    if (!mediaSelected || !mediaPlaying || document.hidden || !notchAnchor?.classList.contains("is-ready")) return;
    mediaSeconds += 1;
    if (mediaSeconds >= 180) {
      mediaSeconds = 0;
      mediaTrack = (mediaTrack + 1) % mediaTitles.length;
    }
    renderMedia();
  }, 1000);

  notchAnchor?.querySelectorAll<HTMLButtonElement>("[data-hero-menu]").forEach((button) => {
    button.addEventListener("click", () => {
      stopSimulation();
      agentsSelected = button.dataset.heroMenu === "agents";
      mediaSelected = button.dataset.heroMenu === "media";
      demo?.classList.toggle("is-media", mediaSelected);
      demo?.classList.toggle("is-discord", button.dataset.heroMenu === "discord");
      notchAnchor.querySelectorAll<HTMLButtonElement>("[data-hero-menu]").forEach((item) => {
        item.setAttribute("aria-pressed", String(item === button));
      });
      notchAnchor.querySelectorAll<HTMLElement>("[data-hero-menu-panel]").forEach((panel) => {
        panel.hidden = panel.dataset.heroMenuPanel !== button.dataset.heroMenu;
      });
      if (agentsSelected) runSimulation();
      if (mediaSelected) renderMedia();
    });
  });

  document.querySelectorAll<HTMLElement>("[data-community-preview]").forEach((community) => {
    community.querySelectorAll<HTMLButtonElement>("[data-community-channel]").forEach((button) => {
      button.addEventListener("click", () => {
        community.querySelectorAll<HTMLButtonElement>("[data-community-channel]").forEach((item) => {
          item.setAttribute("aria-pressed", String(item === button));
        });
        community.querySelectorAll<HTMLElement>("[data-community-panel]").forEach((panel) => {
          panel.hidden = panel.dataset.communityPanel !== button.dataset.communityChannel;
        });
        const title = community.querySelector<HTMLElement>("[data-community-title]");
        if (title) title.textContent = `# ${button.dataset.communityChannel}`;
      });
    });
    const mute = community.querySelector<HTMLButtonElement>("[data-community-mute]");
    mute?.addEventListener("click", () => {
      const muted = mute.getAttribute("aria-pressed") !== "true";
      mute.setAttribute("aria-pressed", String(muted));
      mute.textContent = (muted ? mute.dataset.mutedLabel : mute.dataset.unmutedLabel) ?? "";
    });
  });

  document.addEventListener("visibilitychange", () => {
    stopSimulation();
    if (!document.hidden) {
      runSimulation();
      if (mediaSelected && notchAnchor?.classList.contains("is-ready")) renderMedia();
    }
  });

  // Live macOS menu bar clock
  const clockEl = document.querySelector<HTMLElement>("[data-live-clock]");
  if (clockEl) {
    const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const tick = () => {
      const d = new Date();
      clockEl.textContent = `${days[d.getDay()]} ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
    };
    tick();
    setInterval(tick, 30000);
  }

  // Feature section dancing media accents
  document
    .querySelectorAll<HTMLButtonElement>("[data-feature-media-accent]")
    .forEach((btn) => {
      btn.addEventListener("click", () => {
        const hex = btn.dataset.featureMediaAccent ?? "#1DB954";
        activeMediaAccent = hex;
        document
          .querySelectorAll("[data-feature-media-accent]")
          .forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
        mascotSystem
          .byRole("feature-media")
          .forEach((inst) => inst.engine.setMood("dancing", hex));
      });
    });

  // Mascot Studio controls (synced across ALL canvases on the page!)
  const studio = document.querySelector<HTMLElement>("[data-mascot-studio]");
  if (studio) {
    const studioInstances = mascotSystem.byRole("studio");
    const heroInstances = mascotSystem.byRole("hero");

    const setStudioMoodBtns = (mood: MascotMood) => {
      studio
        .querySelectorAll<HTMLButtonElement>("[data-studio-mood]")
        .forEach((btn) =>
          btn.setAttribute(
            "aria-pressed",
            String(btn.dataset.studioMood === mood),
          ),
        );
    };

    studio
      .querySelectorAll<HTMLButtonElement>("[data-studio-mood]")
      .forEach((btn) => {
        btn.addEventListener("click", () => {
          const mood = (btn.dataset.studioMood ?? "calm") as MascotMood;
          setStudioMoodBtns(mood);
          studioInstances.forEach((i) =>
            i.engine.setMood(mood, activeMediaAccent),
          );
          heroInstances.forEach((i) =>
            i.engine.setMood(mood, activeMediaAccent),
          );
        });
      });

    studio
      .querySelectorAll<HTMLButtonElement>("[data-studio-action]")
      .forEach((btn) => {
        btn.addEventListener("click", () => {
          const now = performance.now() / 1000;
          if (btn.dataset.studioAction === "wink") {
            studioInstances.forEach((i) => i.engine.triggerWink(now));
          } else if (btn.dataset.studioAction === "dizzy") {
            studioInstances.forEach((i) => i.engine.triggerDizzy(now));
          }
        });
      });

    studio
      .querySelectorAll<HTMLButtonElement>("[data-preset-id]")
      .forEach((btn) => {
        btn.addEventListener("click", () => {
          const preset = MASCOT_PRESETS.find(
            (p) => p.id === btn.dataset.presetId,
          );
          if (!preset) return;
          activeAppearance = {
            ...preset.appearance,
            useMediaAccentWhenPlaying: useMediaAccent,
          };
          studio
            .querySelectorAll("[data-preset-id]")
            .forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
          mascotSystem.setAppearanceAll(activeAppearance);
        });
      });

    const mediaToggle = studio.querySelector<HTMLInputElement>(
      "[data-studio-media-toggle]",
    );
    mediaToggle?.addEventListener("change", () => {
      useMediaAccent = mediaToggle.checked;
      activeAppearance = {
        ...activeAppearance,
        useMediaAccentWhenPlaying: useMediaAccent,
      };
      mascotSystem.setAppearanceAll(activeAppearance);
    });

    studio
      .querySelectorAll<HTMLButtonElement>("[data-studio-accent]")
      .forEach((btn) => {
        btn.addEventListener("click", () => {
          activeMediaAccent = btn.dataset.studioAccent ?? "#1DB954";
          setStudioMoodBtns("dancing");
          studioInstances.forEach((i) =>
            i.engine.setMood("dancing", activeMediaAccent),
          );
        });
      });
  }

  // Keyboard accessibility for interactive canvases (Enter / Space triggers slap!)
  document
    .querySelectorAll<HTMLCanvasElement>("[data-tiba-canvas].is-interactive")
    .forEach((canvas) => {
      canvas.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          canvas.click();
        }
      });
    });

}
