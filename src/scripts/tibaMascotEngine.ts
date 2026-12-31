import {
  DEFAULT_MASCOT_APPEARANCE,
  type MascotAppearance,
} from "@/data/mascotPresets";

export type MascotMood = "calm" | "agentPending" | "dancing" | "sad" | "question";
type EyeStyle = "pill" | "wide" | "happy" | "wink" | "spiral" | "sad" | "question";

interface RGB {
  r: number;
  g: number;
  b: number;
}

interface DancingColors {
  effectiveBody: RGB;
  bodyTint: RGB;
  bodyTintStrength: number;
  rimTop: RGB;
  rimBottom: RGB;
  leftEye: RGB;
  rightEye: RGB;
  mouth: RGB;
  glowHex: string;
}

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const easeInOut = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const easeOutBack = (t: number) => {
  const c1 = 1.7;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};

function parseHexRGB(hex: string | null | undefined): RGB | null {
  if (!hex) return null;
  const sanitized = hex.trim().replace(/^#/, "");
  if (sanitized.length === 3) {
    const r = parseInt(sanitized[0] + sanitized[0], 16) / 255;
    const g = parseInt(sanitized[1] + sanitized[1], 16) / 255;
    const b = parseInt(sanitized[2] + sanitized[2], 16) / 255;
    if ([r, g, b].some(Number.isNaN)) return null;
    return { r, g, b };
  }
  if (sanitized.length === 6 || sanitized.length === 8) {
    const r = parseInt(sanitized.slice(0, 2), 16) / 255;
    const g = parseInt(sanitized.slice(2, 4), 16) / 255;
    const b = parseInt(sanitized.slice(4, 6), 16) / 255;
    if ([r, g, b].some(Number.isNaN)) return null;
    return { r, g, b };
  }
  return null;
}

function toCss(c: RGB, alpha = 1): string {
  const r = Math.round(clamp01(c.r) * 255);
  const g = Math.round(clamp01(c.g) * 255);
  const b = Math.round(clamp01(c.b) * 255);
  return alpha >= 0.999
    ? `rgb(${r} ${g} ${b})`
    : `rgb(${r} ${g} ${b} / ${clamp01(alpha).toFixed(3)})`;
}

function toHex(c: RGB): string {
  const h = (v: number) =>
    Math.round(clamp01(v) * 255)
      .toString(16)
      .padStart(2, "0")
      .toUpperCase();
  return `#${h(c.r)}${h(c.g)}${h(c.b)}`;
}

function relativeLuminance(c: RGB): number {
  const lin = (v: number) => {
    const x = clamp01(v);
    return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * lin(c.r) + 0.7152 * lin(c.g) + 0.0722 * lin(c.b);
}

function contrastRatio(a: RGB, b: RGB): number {
  const l1 = relativeLuminance(a);
  const l2 = relativeLuminance(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

function rgbToHSB(c: RGB): { h: number; s: number; b: number } {
  const maxC = Math.max(c.r, c.g, c.b);
  const minC = Math.min(c.r, c.g, c.b);
  const delta = maxC - minC;
  let h = 0;
  if (delta >= 0.00001) {
    if (maxC === c.r) {
      h = (((c.g - c.b) / delta) % 6) / 6;
    } else if (maxC === c.g) {
      h = ((c.b - c.r) / delta + 2) / 6;
    } else {
      h = ((c.r - c.g) / delta + 4) / 6;
    }
  }
  return {
    h: (h + 1) % 1,
    s: maxC <= 0.00001 ? 0 : delta / maxC,
    b: maxC,
  };
}

function hsbToRGB(h: number, s: number, b: number): RGB {
  const wrappedH = ((h % 1) + 1) % 1;
  const cs = clamp01(s);
  const cb = clamp01(b);
  const sector = wrappedH * 6;
  const i = Math.floor(sector) % 6;
  const f = sector - Math.floor(sector);
  const p = cb * (1 - cs);
  const q = cb * (1 - f * cs);
  const t = cb * (1 - (1 - f) * cs);
  switch (i) {
    case 0:
      return { r: cb, g: t, b: p };
    case 1:
      return { r: q, g: cb, b: p };
    case 2:
      return { r: p, g: cb, b: t };
    case 3:
      return { r: p, g: q, b: cb };
    case 4:
      return { r: t, g: p, b: cb };
    default:
      return { r: cb, g: p, b: q };
  }
}

function isHarshRedHue(h: number): boolean {
  const w = ((h % 1) + 1) % 1;
  return w < 0.055 || w > 0.9;
}

function refinedDancingMediaAccent(hex: string | null): RGB | null {
  const rgb = parseHexRGB(hex);
  if (!rgb) return null;
  const { h, s, b } = rgbToHSB(rgb);
  if (h > 0.9) return { r: 0.506, g: 0.549, b: 0.973 }; // #818CF8
  if (h < 0.055) return { r: 0.22, g: 0.741, b: 0.973 }; // #38BDF8
  if (h >= 0.3 && h <= 0.45) return { r: 0.204, g: 0.827, b: 0.6 }; // #34D399
  return hsbToRGB(
    h,
    Math.max(0.55, Math.min(0.85, s)),
    Math.max(0.82, Math.min(0.98, b)),
  );
}

function ensureContrast(foreground: RGB, background: RGB, minRatio = 4.5): RGB {
  if (contrastRatio(foreground, background) >= minRatio) return foreground;
  const bgLum = relativeLuminance(background);
  const { h, s, b } = rgbToHSB(foreground);
  if (bgLum >= 0.42) {
    for (let i = 1; i <= 24; i++) {
      const p = i / 24;
      const targetB = b + (0.06 - b) * p;
      const targetS = s > 0.05 ? Math.min(1, s + (1 - s) * 0.25 * p) : s;
      const candidate = hsbToRGB(h, targetS, targetB);
      if (contrastRatio(candidate, background) >= minRatio) return candidate;
    }
    const obsidian = { r: 0.075, g: 0.09, b: 0.125 };
    for (let i = 1; i <= 20; i++) {
      const t = i / 20;
      const candidate = {
        r: lerp(foreground.r, obsidian.r, t),
        g: lerp(foreground.g, obsidian.g, t),
        b: lerp(foreground.b, obsidian.b, t),
      };
      if (contrastRatio(candidate, background) >= minRatio) return candidate;
    }
    return obsidian;
  }
  for (let i = 1; i <= 16; i++) {
    const p = i / 16;
    const candidate = hsbToRGB(h, s, b + (1 - b) * p);
    if (contrastRatio(candidate, background) >= minRatio) return candidate;
  }
  for (let i = 1; i <= 24; i++) {
    const p = i / 24;
    const candidate = hsbToRGB(h, s * (1 - p), 1);
    if (contrastRatio(candidate, background) >= minRatio) return candidate;
  }
  return { r: 0.97, g: 0.98, b: 1 };
}

export function resolveDancingColors(
  appearance: MascotAppearance,
  mediaAccentHex: string | null,
): DancingColors {
  const d = DEFAULT_MASCOT_APPEARANCE;
  const bodyTop =
    parseHexRGB(appearance.bodyTopHex) ?? parseHexRGB(d.bodyTopHex)!;
  const bodyBottom =
    parseHexRGB(appearance.bodyBottomHex) ?? parseHexRGB(d.bodyBottomHex)!;
  const rim = parseHexRGB(appearance.rimHex) ?? parseHexRGB(d.rimHex)!;
  const glow = parseHexRGB(appearance.glowHex) ?? rim;
  const leftEye =
    parseHexRGB(appearance.leftEyeHex) ?? parseHexRGB(d.leftEyeHex)!;
  const rightEye =
    parseHexRGB(appearance.rightEyeHex) ?? parseHexRGB(d.rightEyeHex)!;
  const mouth = parseHexRGB(appearance.mouthHex) ?? parseHexRGB(d.mouthHex)!;

  const bodyMid = {
    r: (bodyTop.r + bodyBottom.r) * 0.5,
    g: (bodyTop.g + bodyBottom.g) * 0.5,
    b: (bodyTop.b + bodyBottom.b) * 0.5,
  };
  const bodyLum = relativeLuminance(bodyMid);
  const black = { r: 0, g: 0, b: 0 };

  let candidateAccent: RGB;
  let bodyTintStrength: number;
  const mediaAccent = appearance.useMediaAccentWhenPlaying
    ? refinedDancingMediaAccent(mediaAccentHex)
    : null;

  if (mediaAccent) {
    let rotated = mediaAccent;
    if (contrastRatio(rotated, bodyMid) < 2.2) {
      const { h } = rgbToHSB(rotated);
      let nextHue = (h + 0.38) % 1;
      if (isHarshRedHue(nextHue)) nextHue = (nextHue + 0.18) % 1;
      rotated = hsbToRGB(nextHue, 0.72, 0.94);
    }
    candidateAccent = ensureContrast(rotated, black, 4.5);
    bodyTintStrength = bodyLum >= 0.45 ? 0 : 0.16;
  } else {
    const chosen = contrastRatio(rim, black) >= 1.2 ? rim : glow;
    candidateAccent = ensureContrast(chosen, black, 4.5);
    bodyTintStrength = 0;
  }

  const effectiveMix = bodyTintStrength * 0.5;
  const effectiveBody = {
    r: lerp(bodyMid.r, candidateAccent.r, effectiveMix),
    g: lerp(bodyMid.g, candidateAccent.g, effectiveMix),
    b: lerp(bodyMid.b, candidateAccent.b, effectiveMix),
  };

  const tunedLeft =
    bodyLum < 0.42
      ? {
          r: leftEye.r + (1 - leftEye.r) * 0.14,
          g: leftEye.g + (1 - leftEye.g) * 0.14,
          b: leftEye.b + (1 - leftEye.b) * 0.14,
        }
      : leftEye;
  const tunedRight =
    bodyLum < 0.42
      ? {
          r: rightEye.r + (1 - rightEye.r) * 0.14,
          g: rightEye.g + (1 - rightEye.g) * 0.14,
          b: rightEye.b + (1 - rightEye.b) * 0.14,
        }
      : rightEye;

  const rimBottom = ensureContrast(candidateAccent, black, 4.5);
  const rimTop = {
    r: 0.42 + 0.58 * rimBottom.r,
    g: 0.42 + 0.58 * rimBottom.g,
    b: 0.42 + 0.58 * rimBottom.b,
  };

  return {
    effectiveBody,
    bodyTint: candidateAccent,
    bodyTintStrength,
    rimTop,
    rimBottom,
    leftEye: ensureContrast(tunedLeft, effectiveBody, 4.5),
    rightEye: ensureContrast(tunedRight, effectiveBody, 4.5),
    mouth: ensureContrast(mouth, effectiveBody, 4.5),
    glowHex: toHex(rimBottom),
  };
}

/** Exact SwiftUI wingedNotchPath translated to Canvas Path2D */
function createWingedNotchPath(bw: number, bh: number): Path2D {
  const hw = bw * 0.5;
  const hh = bh * 0.5;
  const wingY = -hh + bh * 0.34;
  const chinTopY = wingY + bh * 0.23;
  const chinBotCornerY = hh - bh * 0.26;
  const p = new Path2D();
  p.moveTo(-hw * 0.78, -hh);
  p.lineTo(hw * 0.78, -hh);
  p.bezierCurveTo(hw * 0.93, -hh, hw, -hh + bh * 0.13, hw, wingY - bh * 0.03);
  p.quadraticCurveTo(hw, wingY, hw * 0.97, wingY);
  p.lineTo(hw * 0.66, wingY);
  p.bezierCurveTo(
    hw * 0.56,
    wingY,
    hw * 0.525,
    wingY + bh * 0.09,
    hw * 0.51,
    chinTopY,
  );
  p.lineTo(hw * 0.47, chinBotCornerY);
  p.bezierCurveTo(hw * 0.46, hh - bh * 0.04, hw * 0.42, hh, hw * 0.34, hh);
  p.lineTo(-hw * 0.34, hh);
  p.bezierCurveTo(
    -hw * 0.42,
    hh,
    -hw * 0.46,
    hh - bh * 0.04,
    -hw * 0.47,
    chinBotCornerY,
  );
  p.lineTo(-hw * 0.51, chinTopY);
  p.bezierCurveTo(
    -hw * 0.525,
    wingY + bh * 0.09,
    -hw * 0.56,
    wingY,
    -hw * 0.66,
    wingY,
  );
  p.lineTo(-hw * 0.97, wingY);
  p.quadraticCurveTo(-hw, wingY, -hw, wingY - bh * 0.03);
  p.bezierCurveTo(-hw, -hh + bh * 0.13, -hw * 0.93, -hh, -hw * 0.78, -hh);
  p.closePath();
  return p;
}

export interface MascotSnapshot {
  mood: MascotMood;
  yaw: number;
  pitch: number;
  isWinking: boolean;
  isDizzy: boolean;
  isWelcoming: boolean;
  slapCount: number;
  dancingLevel: number;
  glowHex: string;
}

/** Faithful TypeScript port of NotchMascotEngine from NotchMascotView.swift */
export class TibaMascotEngine {
  appearance: MascotAppearance = { ...DEFAULT_MASCOT_APPEARANCE };
  mood: MascotMood = "calm";
  yaw = 0;
  pitch = 0;
  sx = 1;
  sy = 1;
  ox = 0;
  oy = 0;
  tilt = 0;
  roll = 0;
  blush = 0.22;
  dancingLevel = 0;
  badgeScale = 0;
  isWinking = false;
  isDizzy = false;
  isWelcoming = false;

  onGlowChange?: (hex: string | null) => void;
  onStateChange?: (snap: MascotSnapshot) => void;
  onWelcomePhase?: (phase: "peek" | "glance" | "hello" | "done") => void;

  private lookTargetX = 0;
  private lookTargetY = 0;
  private rawMediaAccentHex: string | null = null;
  private tintRGB: RGB = { r: 1, g: 0.722, b: 0.11 };
  private targetTintRGB: RGB = { r: 1, g: 0.722, b: 0.11 };
  private tintStrength = 0;
  private targetTintStrength = 0;

  private displayedBadge: "none" | "pendingBang" | "question" = "none";
  private targetBadge: "none" | "pendingBang" | "question" = "none";
  private badgeAnimStart = 0;
  private badgeAnimFrom = 0;
  private badgeAnimTo = 0;
  private badgeAnimDuration = 0.28;
  private badgeShrinkingOut = false;

  private hoverPerkActive = false;
  private hoverPerkElapsed = 0;
  private pendingHopActive = false;
  private pendingHopElapsed = 0;
  private sadness = 0;
  private welcomeActive = false;
  private welcomeElapsed = 0;
  private welcomePhase: "none" | "peek" | "glance" | "hello" | "done" = "none";
  private welcomeHappyUntil = 0;

  private slapTimestamps: number[] = [];
  private winkUntil = 0;
  private winkDuration = 0.8;
  private dizzyUntil = 0;
  private recoveryHappyUntil = 0;
  private rollActive = false;
  private rollElapsed = 0;
  private rollDuration = 1.3;
  private rollTurns = 2;
  private slapSquashActive = false;
  private slapSquashElapsed = 0;
  private slapKnockActive = false;
  private slapKnockElapsed = 0;
  private slapKnockDir = 1;
  private currentGlowHex: string | null = null;

  private originTime = 0;
  private currentTime = 0;
  private initialized = false;

  private bodyTop!: RGB;
  private bodyBottom!: RGB;
  private rimTopBase!: RGB;
  private rimBottomBase!: RGB;
  private leftEye!: RGB;
  private rightEye!: RGB;
  private winkEye!: RGB;
  private mouth!: RGB;
  private spark!: RGB;
  private dizzyColor!: RGB;
  private pendingBadge!: RGB;
  private pendingGlyph = "#000000";
  private dancingColors!: DancingColors;

  constructor(appearance: MascotAppearance = DEFAULT_MASCOT_APPEARANCE) {
    this.appearance = { ...appearance };
    this.rebuildCachedColors();
  }

  private rebuildCachedColors() {
    const d = DEFAULT_MASCOT_APPEARANCE;
    const a = this.appearance;
    this.bodyTop = parseHexRGB(a.bodyTopHex) ?? parseHexRGB(d.bodyTopHex)!;
    this.bodyBottom =
      parseHexRGB(a.bodyBottomHex) ?? parseHexRGB(d.bodyBottomHex)!;
    const rim = parseHexRGB(a.rimHex) ?? parseHexRGB(d.rimHex)!;
    this.rimTopBase = {
      r: 0.45 + 0.55 * rim.r,
      g: 0.45 + 0.55 * rim.g,
      b: 0.45 + 0.55 * rim.b,
    };
    this.rimBottomBase = rim;
    this.leftEye = parseHexRGB(a.leftEyeHex) ?? parseHexRGB(d.leftEyeHex)!;
    this.rightEye = parseHexRGB(a.rightEyeHex) ?? parseHexRGB(d.rightEyeHex)!;
    this.winkEye = parseHexRGB(a.winkEyeHex) ?? parseHexRGB(d.winkEyeHex)!;
    this.mouth = parseHexRGB(a.mouthHex) ?? parseHexRGB(d.mouthHex)!;
    this.spark = parseHexRGB(a.sparkHex) ?? parseHexRGB(d.sparkHex)!;
    this.dizzyColor =
      parseHexRGB(a.dizzyAccentHex) ?? parseHexRGB(d.dizzyAccentHex)!;
    this.pendingBadge =
      parseHexRGB(a.pendingBadgeHex) ?? parseHexRGB(d.pendingBadgeHex)!;
    const lum =
      0.2126 * this.pendingBadge.r +
      0.7152 * this.pendingBadge.g +
      0.0722 * this.pendingBadge.b;
    this.pendingGlyph = lum > 0.45 ? "#000000" : "#FFFFFF";
    this.dancingColors = resolveDancingColors(a, this.rawMediaAccentHex);
  }

  setAppearance(next: MascotAppearance) {
    this.appearance = { ...next };
    this.rebuildCachedColors();
    this.updateTintTarget();
    if (this.isWinking) this.emitGlow(this.appearance.sparkHex);
    else if (this.isDizzy) this.emitGlow(this.appearance.dizzyAccentHex);
    else if (this.mood === "agentPending")
      this.emitGlow(this.appearance.pendingBadgeHex);
    else if (this.mood === "dancing") this.emitGlow(this.dancingColors.glowHex);
    else this.emitGlow(null);
    this.emitSnapshot();
  }

  setMood(mood: MascotMood, accentHex?: string | null, immediate = false) {
    const moodChanged = mood !== this.mood;
    const nextAccent =
      accentHex === undefined ? this.rawMediaAccentHex : accentHex;
    const accentChanged = nextAccent !== this.rawMediaAccentHex;
    if (!moodChanged && !accentChanged && !immediate) return;

    this.mood = mood;
    if (mood === "agentPending" || mood === "question") {
      this.isWinking = false;
      this.winkUntil = 0;
      this.isDizzy = false;
      this.dizzyUntil = 0;
      this.rollActive = false;
      this.roll = 0;
      this.slapTimestamps = [];
      this.slapSquashActive = false;
      this.slapKnockActive = false;
    }
    if (immediate) this.sadness = mood === "sad" ? 1 : 0;
    this.rawMediaAccentHex = nextAccent;
    this.dancingColors = resolveDancingColors(
      this.appearance,
      this.rawMediaAccentHex,
    );
    this.updateTintTarget();

    if (immediate) {
      this.tintRGB = { ...this.targetTintRGB };
      this.tintStrength = this.targetTintStrength;
      if (mood === "dancing" && !this.isDizzy && !this.isWinking) {
        this.dancingLevel = 1;
        this.blush = 0.55;
      }
    } else if (
      moodChanged &&
      mood === "dancing" &&
      !this.isDizzy &&
      !this.isWinking
    ) {
      this.dancingLevel = Math.max(this.dancingLevel, 0.35);
    }

    if (moodChanged) {
      const nextBadge = mood === "agentPending" ? "pendingBang" : mood === "question" ? "question" : "none";
      if (nextBadge !== this.targetBadge && immediate) {
        this.targetBadge = nextBadge;
        this.displayedBadge = nextBadge;
        this.badgeScale = nextBadge === "none" ? 0 : 1;
        this.badgeAnimFrom = this.badgeScale;
        this.badgeAnimTo = this.badgeScale;
        this.badgeShrinkingOut = false;
      } else if (nextBadge !== this.targetBadge) {
        this.targetBadge = nextBadge;
        if (
          this.displayedBadge === "none" ||
          this.displayedBadge === nextBadge
        ) {
          this.displayedBadge = nextBadge;
          this.startBadgeAnim(nextBadge === "none" ? 0 : 1, 0.28, false);
        } else {
          this.startBadgeAnim(0, 0.09, true);
        }
      }
      if ((mood === "agentPending" || mood === "question") && !immediate) {
        this.pendingHopActive = true;
        this.pendingHopElapsed = 0;
      }
    }

    if (!this.isWinking && !this.isDizzy) {
      if (mood === "agentPending")
        this.emitGlow(this.appearance.pendingBadgeHex);
      else if (mood === "dancing") this.emitGlow(this.dancingColors.glowHex);
      else this.emitGlow(null);
    }
    this.emitSnapshot();
  }

  setLookFromPointer(
    clientX: number,
    clientY: number,
    anchorX: number,
    anchorY: number,
  ) {
    const dx = clientX - anchorX;
    const dy = anchorY - clientY; // Invert screen Y so looking up pitches up like AppKit
    this.lookTargetX = Math.max(-1, Math.min(1, Math.tanh(dx / 260)));
    this.lookTargetY = Math.max(-1, Math.min(1, Math.tanh(dy / 200)));
  }

  clearLook() {
    this.lookTargetX = 0;
    this.lookTargetY = 0;
  }

  triggerHoverPerk() {
    if (this.isDizzy || this.isWinking) return;
    this.hoverPerkActive = true;
    this.hoverPerkElapsed = 0;
  }

  triggerWink(now = this.currentTime) {
    this.ensureOrigin(now);
    if (this.mood === "agentPending" || this.mood === "question") {
      this.triggerHoverPerk();
      return;
    }
    this.hoverPerkActive = false;
    this.slapTimestamps = [];
    this.isDizzy = false;
    this.dizzyUntil = 0;
    this.rollActive = false;
    this.roll = 0;
    this.startSlapKnock();
    this.isWinking = true;
    this.winkDuration = 0.85;
    this.winkUntil = now + 0.85;
    this.updateTintTarget();
    this.emitGlow(this.appearance.sparkHex);
    this.emitSnapshot();
  }

  triggerDizzy(now = this.currentTime) {
    this.ensureOrigin(now);
    if (this.mood === "agentPending" || this.mood === "question") {
      this.triggerHoverPerk();
      return;
    }
    this.hoverPerkActive = false;
    this.slapTimestamps = [];
    this.isWinking = false;
    this.winkUntil = 0;
    this.startSlapKnock();
    this.isDizzy = true;
    this.dizzyUntil = now + 3.3;
    this.rollActive = true;
    this.rollElapsed = 0;
    this.rollDuration = 1.3;
    this.rollTurns = 2;
    this.roll = 0;
    this.updateTintTarget();
    this.emitGlow(this.appearance.dizzyAccentHex);
    this.emitSnapshot();
  }

  /** First-run Coucou-style welcoming choreography: peek drop -> double glance -> wink + sparks -> happy hop -> settle */
  triggerWelcome(now = this.currentTime) {
    this.ensureOrigin(now);
    this.hoverPerkActive = false;
    this.slapTimestamps = [];
    this.isDizzy = false;
    this.dizzyUntil = 0;
    this.rollActive = false;
    this.roll = 0;
    this.isWinking = false;
    this.winkUntil = 0;
    this.welcomeActive = true;
    this.isWelcoming = true;
    this.welcomeElapsed = 0;
    this.welcomePhase = "peek";
    this.welcomeHappyUntil = 0;
    this.oy = -1.25;
    this.sx = 0.84;
    this.sy = 1.16;
    this.yaw = 0;
    this.pitch = -0.15;
    this.tilt = 0;
    this.emitGlow(this.appearance.glowHex);
    this.onWelcomePhase?.("peek");
    this.emitSnapshot();
  }

  slap(now = this.currentTime) {
    this.ensureOrigin(now);
    if (this.isDizzy) return;
    if (this.welcomeActive) {
      this.welcomeActive = false;
      this.isWelcoming = false;
      this.welcomePhase = "done";
      this.onWelcomePhase?.("done");
    }
    if (this.mood === "agentPending" || this.mood === "question") {
      this.triggerHoverPerk();
      return;
    }
    this.hoverPerkActive = false;
    this.slapTimestamps = this.slapTimestamps.filter((ts) => now - ts < 1.7);
    this.slapTimestamps.push(now);
    this.startSlapKnock();

    if (this.slapTimestamps.length >= 3) {
      this.slapTimestamps = [];
      this.isWinking = false;
      this.winkUntil = 0;
      this.isDizzy = true;
      this.dizzyUntil = now + 3.3;
      this.rollActive = true;
      this.rollElapsed = 0;
      this.rollDuration = 1.3;
      this.rollTurns = 2;
      this.roll = 0;
      this.updateTintTarget();
      this.emitGlow(this.appearance.dizzyAccentHex);
    } else {
      this.isWinking = true;
      this.winkDuration = 0.8;
      this.winkUntil = now + 0.8;
      this.updateTintTarget();
      this.emitGlow(this.appearance.sparkHex);
    }
    this.emitSnapshot();
  }

  getActiveGlowHex(): string {
    if (this.isDizzy) return this.appearance.dizzyAccentHex;
    if (this.isWinking) return this.appearance.sparkHex;
    if (this.mood === "agentPending") return this.appearance.pendingBadgeHex;
    if (this.mood === "dancing") return this.dancingColors.glowHex;
    return this.appearance.glowHex;
  }

  private ensureOrigin(now: number) {
    if (!this.initialized) {
      this.originTime = now;
      this.currentTime = now;
      this.badgeAnimStart = now;
      this.initialized = true;
    }
  }

  private startSlapKnock() {
    this.slapSquashActive = true;
    this.slapSquashElapsed = 0;
    this.slapKnockDir = -this.slapKnockDir;
    this.slapKnockActive = true;
    this.slapKnockElapsed = 0;
  }

  private emitGlow(hex: string | null) {
    if (this.currentGlowHex !== hex) {
      this.currentGlowHex = hex;
      this.onGlowChange?.(hex);
    }
  }

  private emitSnapshot() {
    this.onStateChange?.({
      mood: this.mood,
      yaw: this.yaw,
      pitch: this.pitch,
      isWinking: this.isWinking,
      isDizzy: this.isDizzy,
      isWelcoming: this.isWelcoming,
      slapCount: this.slapTimestamps.filter((ts) => this.currentTime - ts < 1.7)
        .length,
      dancingLevel: this.dancingLevel,
      glowHex: this.getActiveGlowHex(),
    });
  }

  private updateTintTarget() {
    if (this.isDizzy) {
      this.targetTintRGB = this.dizzyColor;
      this.targetTintStrength = 0.55;
    } else if (this.isWinking) {
      this.targetTintRGB = this.spark;
      this.targetTintStrength = 0.34;
    } else if (this.mood === "agentPending") {
      this.targetTintRGB = this.pendingBadge;
      this.targetTintStrength = 0.48;
    } else if (this.mood === "question") {
      this.targetTintRGB = { r: 0.65, g: 0.36, b: 1 };
      this.targetTintStrength = 0.42;
    } else if (this.mood === "dancing") {
      this.targetTintRGB = this.dancingColors.bodyTint;
      this.targetTintStrength = this.dancingColors.bodyTintStrength;
    } else {
      this.targetTintStrength = 0;
    }
  }

  private startBadgeAnim(to: number, duration: number, shrinkingOut: boolean) {
    this.badgeAnimStart = this.currentTime;
    this.badgeAnimFrom = this.badgeScale;
    this.badgeAnimTo = to;
    this.badgeAnimDuration = duration;
    this.badgeShrinkingOut = shrinkingOut;
  }

  update(rawDt: number, now: number) {
    const dt = Math.min(Math.max(rawDt, 0), 0.05);
    this.ensureOrigin(now);
    if (dt <= 0) {
      this.currentTime = now;
      return;
    }
    this.currentTime = now;
    this.sadness += ((this.mood === "sad" ? 1 : 0) - this.sadness) * (1 - Math.exp(-dt * 5));

    if (this.isWinking && now >= this.winkUntil) {
      this.isWinking = false;
      this.updateTintTarget();
      this.emitGlow(
        this.mood === "agentPending"
          ? this.appearance.pendingBadgeHex
          : this.mood === "dancing"
            ? this.dancingColors.glowHex
            : null,
      );
      this.emitSnapshot();
    }
    if (this.isDizzy && now >= this.dizzyUntil) {
      this.isDizzy = false;
      this.rollActive = false;
      this.roll = 0;
      this.recoveryHappyUntil = now + 0.65;
      this.updateTintTarget();
      this.emitGlow(
        this.mood === "agentPending"
          ? this.appearance.pendingBadgeHex
          : this.mood === "dancing"
            ? this.dancingColors.glowHex
            : null,
      );
      this.emitSnapshot();
    }

    const t = now - this.originTime;
    const kLook = 1 - Math.pow(0.0025, dt);
    const kGen = 1 - Math.pow(0.0008, dt);
    const kTint = 1 - Math.pow(0.002, dt);

    // Choreographed Coucou-style welcoming entrance
    if (this.welcomeActive) {
      this.welcomeElapsed += dt;
      const w = this.welcomeElapsed;

      if (w < 0.55) {
        // Phase 1: Drop down from behind top bezel with playful overshoot
        const u = clamp01(w / 0.55);
        this.oy = lerp(-1.25, 0, easeOutBack(u));
        this.sx = lerp(0.84, 1.0, easeOut(u));
        this.sy = lerp(1.16, 1.0, easeOut(u));
        this.yaw = 0;
        this.pitch = lerp(-0.18, 0.06, easeOut(u));
        this.tilt = lerp(-0.08, 0.02, easeOut(u));
      } else if (w < 1.35) {
        // Phase 2: Curious left -> right glance across the desktop
        if (this.welcomePhase !== "glance") {
          this.welcomePhase = "glance";
          this.onWelcomePhase?.("glance");
        }
        const local = w - 0.55;
        const glanceYaw =
          local < 0.36
            ? lerp(0, -0.58, easeInOut(local / 0.36))
            : local < 0.72
              ? lerp(-0.58, 0.58, easeInOut((local - 0.36) / 0.36))
              : lerp(0.58, 0, easeOut((local - 0.72) / 0.08));
        this.yaw = glanceYaw;
        this.pitch = 0.04;
        this.tilt = glanceYaw * 0.14;
        this.oy = -Math.abs(Math.sin(local * Math.PI * 1.4)) * 0.06;
        this.sx = 1 + Math.sin(local * 6) * 0.025;
        this.sy = 1 - Math.sin(local * 6) * 0.025;
      } else if (w < 2.15) {
        // Phase 3: Cheerful "Halo!" wink with amber sparks & excited hop
        if (this.welcomePhase !== "hello") {
          this.welcomePhase = "hello";
          this.isWinking = true;
          this.winkDuration = 0.72;
          this.winkUntil = now + 0.72;
          this.welcomeHappyUntil = now + 1.15;
          this.updateTintTarget();
          this.emitGlow(this.appearance.sparkHex);
          this.onWelcomePhase?.("hello");
          this.emitSnapshot();
        }
        const local = w - 1.35;
        this.yaw += (0 - this.yaw) * kLook;
        this.pitch += (0.04 - this.pitch) * kLook;
        this.tilt =
          Math.sin(local * Math.PI * 2) * 0.09 * Math.max(0, 1 - local / 0.8);
        const hop = local < 0.22 ? Math.sin((local / 0.22) * Math.PI) : 0;
        this.oy = -hop * 0.2;
        this.sx = 1 + hop * 0.08 - (local > 0.22 && local < 0.36 ? 0.06 : 0);
        this.sy = 1 - hop * 0.06 + (local > 0.22 && local < 0.36 ? 0.08 : 0);
      } else {
        // Phase 4: Settle cleanly into interactive tracking mode
        this.welcomeActive = false;
        this.isWelcoming = false;
        this.welcomePhase = "done";
        this.tilt = 0;
        this.onWelcomePhase?.("done");
        this.emitGlow(
          this.mood === "agentPending"
            ? this.appearance.pendingBadgeHex
            : this.mood === "dancing"
              ? this.dancingColors.glowHex
              : null,
        );
        this.emitSnapshot();
      }
    } else {
      const tgYaw = this.isDizzy
        ? Math.sin(t * 9) * 0.25
        : this.lookTargetX * 0.62;
      const tgPitch = this.isDizzy
        ? Math.cos(t * 6) * 0.08
        : this.lookTargetY * 0.5;
      const targetTilt = this.isDizzy ? Math.sin(t * 9) * 0.14 : this.mood === "question" ? 0.12 : 0;
      this.yaw += (tgYaw - this.yaw) * kLook;
      this.pitch += (tgPitch - this.pitch) * kLook;
      this.tilt += (targetTilt - this.tilt) * kGen;

      if (this.rollActive) {
        this.rollElapsed += dt;
        if (this.rollElapsed < this.rollDuration) {
          this.roll =
            Math.PI *
            2 *
            this.rollTurns *
            easeInOut(this.rollElapsed / this.rollDuration);
        } else {
          this.rollActive = false;
          this.roll = 0;
          this.slapSquashActive = true;
          this.slapSquashElapsed = 0;
        }
      }

      if (this.slapKnockActive) {
        this.slapKnockElapsed += dt;
        const p = this.slapKnockElapsed;
        if (p < 0.06)
          this.ox = lerp(0, this.slapKnockDir * 0.09, easeOut(p / 0.06));
        else if (p < 0.14)
          this.ox = lerp(
            this.slapKnockDir * 0.09,
            -this.slapKnockDir * 0.04,
            easeInOut((p - 0.06) / 0.08),
          );
        else if (p < 0.24)
          this.ox = lerp(
            -this.slapKnockDir * 0.04,
            0,
            easeOut((p - 0.14) / 0.1),
          );
        else {
          this.slapKnockActive = false;
          this.ox += (0 - this.ox) * kGen;
        }
      } else {
        this.ox += (0 - this.ox) * kGen;
      }

      const targetSx = 1 - Math.sin(t * 2.0) * 0.013;
      const targetSy = 1 + Math.sin(t * 2.0) * 0.022;
      let targetOy =
        this.mood === "agentPending" ? -Math.abs(Math.sin(t * 5.2)) * 0.07 : 0;

      if (this.slapSquashActive) {
        this.slapSquashElapsed += dt;
        const p = this.slapSquashElapsed;
        if (p < 0.07) {
          const u = easeOut(p / 0.07);
          this.sx = lerp(1, 1.16, u);
          this.sy = lerp(1, 0.78, u);
        } else if (p < 0.2) {
          const u = easeOut((p - 0.07) / 0.13);
          this.sx = lerp(1.16, 0.95, u);
          this.sy = lerp(0.78, 1.1, u);
        } else if (p < 0.37) {
          const u = easeInOut((p - 0.2) / 0.17);
          this.sx = lerp(0.95, 1, u);
          this.sy = lerp(1.1, 1, u);
        } else {
          this.slapSquashActive = false;
          this.sx += (targetSx - this.sx) * kGen;
          this.sy += (targetSy - this.sy) * kGen;
        }
      } else if (this.hoverPerkActive) {
        this.hoverPerkElapsed += dt;
        const p = this.hoverPerkElapsed;
        if (p < 0.07) {
          const u = easeOut(p / 0.07);
          this.sx = lerp(1, 1.14, u);
          this.sy = lerp(1, 0.82, u);
          targetOy -= lerp(0, 0.04, u);
        } else if (p < 0.2) {
          const u = easeOut((p - 0.07) / 0.13);
          this.sx = lerp(1.14, 0.95, u);
          this.sy = lerp(0.82, 1.1, u);
          targetOy -= lerp(0.04, 0.1, u);
        } else if (p < 0.37) {
          const u = easeInOut((p - 0.2) / 0.17);
          this.sx = lerp(0.95, 1, u);
          this.sy = lerp(1.1, 1, u);
          targetOy -= lerp(0.1, 0, u);
        } else {
          this.hoverPerkActive = false;
          this.sx += (targetSx - this.sx) * kGen;
          this.sy += (targetSy - this.sy) * kGen;
        }
      } else {
        this.sx += (targetSx - this.sx) * kGen;
        this.sy += (targetSy - this.sy) * kGen;
      }

      if (this.pendingHopActive) {
        this.pendingHopElapsed += dt;
        if (this.pendingHopElapsed < 0.15) {
          this.oy = lerp(0, -0.2, easeOut(this.pendingHopElapsed / 0.15));
        } else if (this.pendingHopElapsed < 0.45) {
          this.oy = lerp(
            -0.2,
            targetOy,
            easeOutBack((this.pendingHopElapsed - 0.15) / 0.3),
          );
        } else {
          this.pendingHopActive = false;
          this.oy += (targetOy - this.oy) * kGen;
        }
      } else {
        this.oy += (targetOy - this.oy) * kGen;
      }
    }

    this.tintStrength += (this.targetTintStrength - this.tintStrength) * kTint;
    this.tintRGB = {
      r: this.tintRGB.r + (this.targetTintRGB.r - this.tintRGB.r) * kTint,
      g: this.tintRGB.g + (this.targetTintRGB.g - this.tintRGB.g) * kTint,
      b: this.tintRGB.b + (this.targetTintRGB.b - this.tintRGB.b) * kTint,
    };

    const danceTarget =
      this.mood === "dancing" && !this.isDizzy && !this.isWinking ? 1 : 0;
    if (this.dancingLevel < danceTarget) {
      this.dancingLevel = Math.min(danceTarget, this.dancingLevel + dt / 0.15);
    } else if (this.dancingLevel > danceTarget) {
      this.dancingLevel = Math.max(danceTarget, this.dancingLevel - dt / 0.35);
    }

    const elapsed = now - this.badgeAnimStart;
    const duration = Math.max(this.badgeAnimDuration, 0.001);
    const progress = clamp01(elapsed / duration);
    if (this.badgeShrinkingOut) {
      this.badgeScale = lerp(
        this.badgeAnimFrom,
        this.badgeAnimTo,
        easeInOut(progress),
      );
      if (progress >= 1) {
        this.displayedBadge = this.targetBadge;
        this.badgeShrinkingOut = false;
        if (this.displayedBadge !== "none") this.startBadgeAnim(1, 0.28, false);
        else this.badgeScale = 0;
      }
    } else {
      const eased =
        this.badgeAnimTo > this.badgeAnimFrom
          ? easeOutBack(progress)
          : easeInOut(progress);
      this.badgeScale = Math.max(
        0,
        lerp(this.badgeAnimFrom, this.badgeAnimTo, eased),
      );
    }
  }

  private currentEyeStyle(): EyeStyle {
    if (this.isDizzy) return "spiral";
    if (this.isWinking) return "wink";
    if (this.mood === "agentPending") return "wide";
    if (this.mood === "sad") return "sad";
    if (this.mood === "question") return "question";
    if (
      this.dancingLevel > 0.15 ||
      this.currentTime < this.recoveryHappyUntil ||
      this.currentTime < this.welcomeHappyUntil
    )
      return "happy";
    return "pill";
  }

  draw(ctx: CanvasRenderingContext2D, width: number, height: number, inset = 1) {
    ctx.clearRect(0, 0, width, height);
    const widthFraction = width >= 70 ? 0.78 : 0.86;
    const usableW = width * widthFraction * inset;
    const usableH = height * 0.68 * inset;
    const targetAspect = width < 46 ? 2.12 : 2.38;
    const bw = Math.min(usableW, usableH * targetAspect);
    const bh = bw / targetAspect;
    const cx = width * 0.5 + this.ox * (bh * 0.9);
    const cy = height * 0.5 + this.oy * (bh * 0.75);

    ctx.save();
    // 112-BPM bounce/sway around bottom chin pivot
    if (this.dancingLevel > 0.001) {
      const px = cx;
      const py = cy + bh * 0.5;
      const beat = this.currentTime * (112 / 60);
      const hop = Math.abs(Math.sin(Math.PI * beat));
      const land = Math.pow(1 - hop, 6);
      const l = this.dancingLevel;
      ctx.translate(
        px + 0.09 * bh * Math.sin(Math.PI * beat) * l,
        py - 0.22 * bh * hop * l,
      );
      ctx.rotate(0.12 * Math.sin(Math.PI * beat) * l);
      ctx.scale(1 + 0.06 * land * l, 1 - 0.08 * land * l);
      ctx.translate(-px, -py);
    }

    // Dizzy 2x somersault anti-clip tuck
    let spinScale = 1;
    if (this.rollActive || Math.abs(this.roll) > 0.001) {
      const rollProgress = clamp01(
        this.rollElapsed / Math.max(this.rollDuration, 0.001),
      );
      const tuckEnvelope = Math.sin(Math.PI * rollProgress);
      const maxSafe = Math.min(
        1,
        (Math.min(width, height) * 0.9) / Math.max(bw, 1),
      );
      spinScale = lerp(1, maxSafe, tuckEnvelope);
    }

    ctx.save();
    ctx.translate(cx, cy + bh * 0.12 * this.sadness);
    const rotation =
      this.roll + this.tilt + this.sadness * 0.10 + (this.isDizzy ? 0 : this.yaw * 0.055);
    if (Math.abs(rotation) > 0.001) ctx.rotate(rotation);
    ctx.scale(this.sx * spinScale, this.sy * spinScale * (1 - this.sadness * 0.08));

    const bodyPath = createWingedNotchPath(bw, bh);

    // Base body gradient
    const bgGrad = ctx.createLinearGradient(0, -bh * 0.5, 0, bh * 0.5);
    bgGrad.addColorStop(0, toCss(this.bodyTop));
    bgGrad.addColorStop(1, toCss(this.bodyBottom));
    ctx.fillStyle = bgGrad;
    ctx.fill(bodyPath);

    // Bottom-up mood tint wash
    if (this.tintStrength > 0.01) {
      const wash = ctx.createLinearGradient(0, bh * 0.5, 0, -bh * 0.5);
      wash.addColorStop(0, toCss(this.tintRGB, this.tintStrength));
      wash.addColorStop(1, toCss(this.tintRGB, 0));
      ctx.fillStyle = wash;
      ctx.fill(bodyPath);
    }

    // Subtle top glass sheen
    const sheen = ctx.createLinearGradient(0, -bh * 0.5, 0, -bh * 0.05);
    sheen.addColorStop(0, "rgb(255 255 255 / 0.11)");
    sheen.addColorStop(1, "rgb(255 255 255 / 0)");
    ctx.fillStyle = sheen;
    ctx.fill(bodyPath);

    // Hairline rim stroke
    const rimWidth = Math.max(0.9, Math.min(1.8, bh * 0.032));
    const hasAlert =
      this.tintStrength > 0.05 &&
      (this.isDizzy || this.isWinking || this.mood === "agentPending" || this.mood === "question");
    const rimGrad = ctx.createLinearGradient(0, -bh * 0.5, 0, bh * 0.5);
    if (hasAlert) {
      rimGrad.addColorStop(0, toCss(this.tintRGB, 0.55));
      rimGrad.addColorStop(1, toCss(this.tintRGB, 0.65));
    } else if (this.dancingLevel > 0.05) {
      const l = clamp01(this.dancingLevel);
      rimGrad.addColorStop(
        0,
        toCss(
          {
            r: lerp(this.rimTopBase.r, this.dancingColors.rimTop.r, l),
            g: lerp(this.rimTopBase.g, this.dancingColors.rimTop.g, l),
            b: lerp(this.rimTopBase.b, this.dancingColors.rimTop.b, l),
          },
          lerp(0.42, 0.65, l),
        ),
      );
      rimGrad.addColorStop(
        1,
        toCss(
          {
            r: lerp(this.rimBottomBase.r, this.dancingColors.rimBottom.r, l),
            g: lerp(this.rimBottomBase.g, this.dancingColors.rimBottom.g, l),
            b: lerp(this.rimBottomBase.b, this.dancingColors.rimBottom.b, l),
          },
          lerp(0.48, 0.85, l),
        ),
      );
    } else {
      rimGrad.addColorStop(0, toCss(this.rimTopBase, 0.45));
      rimGrad.addColorStop(1, toCss(this.rimBottomBase, 0.55));
    }
    ctx.strokeStyle = rimGrad;
    ctx.lineWidth = rimWidth;
    ctx.lineJoin = "round";
    ctx.stroke(bodyPath);

    // Clipped signature Tiba face
    ctx.save();
    ctx.clip(bodyPath);
    const style = this.currentEyeStyle();
    const dx = this.yaw * bw * 0.036;
    const dy = -this.pitch * bh * 0.065;
    const eyeY = -bh * 0.04 + dy;
    const leftX = -bw * 0.12 + dx;
    const rightX = bw * 0.12 + dx;

    if (style === "wink") {
      this.drawSparks(ctx, leftX - bw * 0.03, eyeY - bh * 0.11, bh);
    }
    this.drawEye(ctx, leftX, eyeY, bh, style, -1);
    this.drawEye(ctx, rightX, eyeY, bh, style, 1);
    this.drawMouth(ctx, dx, bh * 0.25 + dy, bh, style);
    ctx.restore();

    ctx.restore();

    // Pending agent badge on top-left wing corner
    if (this.displayedBadge !== "none" && this.badgeScale > 0.01) {
      const bx = cx - bw * 0.34 * this.sx;
      const by = cy - bh * (this.displayedBadge === "question" ? 0.43 : 0.38) * this.sy;
      ctx.save();
      ctx.translate(bx, by);
      ctx.scale(this.badgeScale, this.badgeScale);
      const outerR = Math.max(4.5, bh * 0.26);
      const innerR = Math.max(3.5, bh * 0.2);

      ctx.beginPath();
      ctx.arc(0, 0, outerR, 0, Math.PI * 2);
      ctx.fillStyle = "#000000";
      ctx.fill();

      ctx.beginPath();
      ctx.arc(0, 0, innerR, 0, Math.PI * 2);
      ctx.fillStyle = this.displayedBadge === "question" ? "#bd8cff" : toCss(this.pendingBadge);
      ctx.fill();

      if (this.displayedBadge === "question") {
        ctx.strokeStyle = "#1b102b";
        ctx.lineWidth = innerR * 0.27;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(-innerR * 0.32, -innerR * 0.3);
        ctx.bezierCurveTo(-innerR * 0.3, -innerR * 0.7, innerR * 0.4, -innerR * 0.7, innerR * 0.38, -innerR * 0.28);
        ctx.bezierCurveTo(innerR * 0.38, -innerR * 0.05, 0, -innerR * 0.03, 0, innerR * 0.17);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, innerR * 0.48, innerR * 0.14, 0, Math.PI * 2);
        ctx.fillStyle = "#1b102b";
        ctx.fill();
      } else {
      const stemW = innerR * 0.42;
      const stemH = innerR * 0.82;
      ctx.fillStyle = this.pendingGlyph;
      ctx.beginPath();
      ctx.roundRect(-stemW / 2, -innerR * 0.62, stemW, stemH, stemW / 2);
      ctx.fill();

      ctx.beginPath();
      ctx.arc(0, innerR * 0.44, stemW * 0.52, 0, Math.PI * 2);
      ctx.fill();
      }
      ctx.restore();
    }

    ctx.restore();
  }

  private drawSparks(
    ctx: CanvasRenderingContext2D,
    ox: number,
    oy: number,
    bh: number,
  ) {
    const dur = Math.max(this.winkDuration, 0.001);
    const elapsed = Math.max(
      0,
      Math.min(dur, dur - (this.winkUntil - this.currentTime)),
    );
    const popPhase = Math.min(1, elapsed / 0.16);
    const popScale = 0.72 + 0.4 * Math.sin(Math.PI * popPhase * 0.5);
    const fadeStart = dur * 0.775;
    const fadeOut =
      elapsed > fadeStart
        ? Math.max(
            0.35,
            1 -
              ((elapsed - fadeStart) / Math.max(dur - fadeStart, 0.001)) * 0.65,
          )
        : 1;
    const innerR = bh * 0.09;
    const outerR = bh * 0.21 * popScale;
    ctx.strokeStyle = toCss(this.spark, fadeOut);
    ctx.lineWidth = Math.max(1.2, bh * 0.068);
    ctx.lineCap = "round";
    for (const deg of [-108, -140, -172]) {
      const rad = (deg * Math.PI) / 180;
      ctx.beginPath();
      ctx.moveTo(ox + Math.cos(rad) * innerR, oy + Math.sin(rad) * innerR);
      ctx.lineTo(ox + Math.cos(rad) * outerR, oy + Math.sin(rad) * outerR);
      ctx.stroke();
    }
  }

  private drawEye(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    bh: number,
    style: EyeStyle,
    side: -1 | 1,
  ) {
    ctx.save();
    ctx.translate(x, y);
    if (style === "pill" || style === "sad") {
      const d = bh * 0.23;
      ctx.beginPath();
      ctx.arc(0, 0, d / 2, 0, Math.PI * 2);
      ctx.fillStyle = this.mood === "question" ? "#bd8cff" : toCss(side === -1 ? this.leftEye : this.rightEye);
      ctx.fill();
    } else if (style === "question") {
      ctx.beginPath();
      ctx.ellipse(0, side === -1 ? -bh * 0.035 : 0, bh * 0.11, side === -1 ? bh * 0.14 : bh * 0.095, 0, 0, Math.PI * 2);
      ctx.fillStyle = "#bd8cff";
      ctx.fill();
    } else if (style === "wink") {
      if (side === -1) {
        const w = bh * 0.095;
        const h = bh * 0.105;
        ctx.beginPath();
        ctx.moveTo(-w, -h);
        ctx.lineTo(w, 0);
        ctx.lineTo(-w, h);
        ctx.strokeStyle = toCss(this.winkEye);
        ctx.lineWidth = Math.max(1.4, bh * 0.09);
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, bh * 0.12, 0, Math.PI * 2);
        ctx.fillStyle = toCss(this.rightEye);
        ctx.fill();
      }
    } else if (style === "happy") {
      const r = bh * 0.135;
      ctx.beginPath();
      ctx.arc(
        0,
        bh * 0.06,
        r,
        (201.6 * Math.PI) / 180,
        (338.4 * Math.PI) / 180,
        false,
      );
      ctx.strokeStyle = toCss(
        side === -1 ? this.dancingColors.leftEye : this.dancingColors.rightEye,
      );
      ctx.lineWidth = Math.max(1.4, bh * 0.088);
      ctx.lineCap = "round";
      ctx.stroke();
    } else if (style === "wide") {
      ctx.beginPath();
      ctx.arc(0, 0, bh * 0.12, 0, Math.PI * 2);
      ctx.fillStyle = toCss(side === -1 ? this.mouth : this.pendingBadge);
      ctx.fill();
    } else if (style === "spiral") {
      const t = this.currentTime - this.originTime;
      const radius = bh * 0.15;
      const maxA = 4.4 * Math.PI;
      ctx.beginPath();
      for (let a = 0; a < maxA; a += 0.2) {
        const r = radius * (0.14 + 0.86 * (a / maxA));
        const aa = a + t * 9 * side;
        const px = Math.cos(aa) * r;
        const py = Math.sin(aa) * r;
        if (a === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = toCss(side === -1 ? this.mouth : this.dizzyColor);
      ctx.lineWidth = Math.max(1.1, bh * 0.056);
      ctx.lineCap = "round";
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawMouth(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    bh: number,
    style: EyeStyle,
  ) {
    const lineWidth = Math.max(1.3, bh * 0.078);
    ctx.save();
    ctx.translate(x, y);
    if (style === "pill" || style === "wink") {
      const r = bh * 0.145;
      ctx.beginPath();
      ctx.arc(
        0,
        -r * 0.65,
        r,
        (28 * Math.PI) / 180,
        (152 * Math.PI) / 180,
        false,
      );
      ctx.strokeStyle = toCss(this.mouth);
      ctx.lineWidth = lineWidth;
      ctx.lineCap = "round";
      ctx.stroke();
    } else if (style === "question") {
      ctx.beginPath();
      ctx.ellipse(0, 0, bh * 0.045, bh * 0.065, 0, 0, Math.PI * 2);
      ctx.strokeStyle = toCss(this.mouth);
      ctx.lineWidth = Math.max(1.2, bh * 0.05);
      ctx.stroke();
    } else if (style === "sad") {
      const halfWidth = bh * 0.12;
      ctx.beginPath();
      ctx.moveTo(-halfWidth, 0);
      ctx.quadraticCurveTo(0, bh * (0.18 - 0.36 * this.sadness), halfWidth, 0);
      ctx.strokeStyle = toCss(this.mouth);
      ctx.lineWidth = lineWidth;
      ctx.lineCap = "round";
      ctx.stroke();
    } else if (style === "happy") {
      const beat = this.currentTime * (112 / 60);
      const bounce =
        this.dancingLevel > 0.05
          ? Math.abs(Math.sin(Math.PI * beat)) * bh * 0.028 * this.dancingLevel
          : 0;
      const r = bh * 0.165;
      ctx.beginPath();
      ctx.arc(
        0,
        -r * 0.7 - bounce,
        r,
        (20 * Math.PI) / 180,
        (160 * Math.PI) / 180,
        false,
      );
      ctx.strokeStyle = toCss(this.dancingColors.mouth);
      ctx.lineWidth = lineWidth;
      ctx.lineCap = "round";
      ctx.stroke();
    } else if (style === "wide") {
      ctx.beginPath();
      ctx.arc(0, 0, bh * 0.075, 0, Math.PI * 2);
      ctx.strokeStyle = toCss(this.mouth);
      ctx.lineWidth = Math.max(1.2, bh * 0.068);
      ctx.stroke();
    } else if (style === "spiral") {
      const t = this.currentTime - this.originTime;
      const halfW = bh * 0.2;
      const amp = bh * 0.05;
      ctx.beginPath();
      for (let i = 0; i <= 16; i++) {
        const u = i / 16;
        const px = -halfW + u * halfW * 2;
        const py = Math.sin(u * Math.PI * 2.5 + t * 10) * amp;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = toCss(this.mouth);
      ctx.lineWidth = Math.max(1.2, bh * 0.068);
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.stroke();
    }
    ctx.restore();
  }
}

export interface MascotInstanceHandle {
  canvas: HTMLCanvasElement;
  engine: TibaMascotEngine;
  role: string;
}

/** Shared animation loop driving every [data-tiba-canvas] on the page smoothly at 60 FPS */
export function mountTibaCanvases(options: {
  initialAppearance: MascotAppearance;
  onGlow?: (role: string, hex: string | null) => void;
  onTelemetry?: (role: string, snap: MascotSnapshot, fps: number) => void;
}) {
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const instances: MascotInstanceHandle[] = [];
  const pointer = {
    x: window.innerWidth * 0.5,
    y: window.innerHeight * 0.35,
    active: false,
  };

  const canvases =
    document.querySelectorAll<HTMLCanvasElement>("[data-tiba-canvas]");
  canvases.forEach((canvas) => {
    const role = canvas.dataset.tibaCanvas ?? "default";
    const engine = new TibaMascotEngine(options.initialAppearance);
    const initialMood =
      (canvas.dataset.tibaMood as MascotMood | undefined) ?? "calm";
    const initialAccent = canvas.dataset.tibaAccent ?? null;
    if (initialMood !== "calm")
      engine.setMood(initialMood, initialAccent, true);

    engine.onGlowChange = (hex) => options.onGlow?.(role, hex);
    engine.onStateChange = (snap) =>
      options.onTelemetry?.(role, snap, measuredFps);

    if (canvas.dataset.tibaInteractive !== "false") {
      canvas.addEventListener("pointerenter", () => engine.triggerHoverPerk());
      canvas.addEventListener("click", () => {
        engine.slap(performance.now() / 1000);
      });
    }

    instances.push({ canvas, engine, role });
  });

  const resizeCanvas = (canvas: HTMLCanvasElement) => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(40, Math.round(rect.width));
    const h = Math.max(24, Math.round(rect.height));
    if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
      canvas.width = w * dpr;
      canvas.height = h * dpr;
    }
    return { w, h, dpr };
  };

  const handlePointerMove = (e: PointerEvent) => {
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    pointer.active = true;
  };
  const handlePointerLeave = () => {
    pointer.active = false;
  };
  window.addEventListener("pointermove", handlePointerMove, { passive: true });
  document.addEventListener("pointerleave", handlePointerLeave);

  let lastTs = performance.now();
  let fpsTimer = lastTs;
  let frameCount = 0;
  let measuredFps = 60;
  let telemetryTimer = 0;

  const renderFrame = (ts: number) => {
    const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
    lastTs = ts;
    const now = ts / 1000;

    frameCount++;
    if (ts - fpsTimer >= 600) {
      measuredFps = Math.round((frameCount * 1000) / (ts - fpsTimer));
      frameCount = 0;
      fpsTimer = ts;
    }
    telemetryTimer += dt;
    const emitNow = telemetryTimer >= 0.14;
    if (emitNow) telemetryTimer = 0;

    for (const inst of instances) {
      const { canvas, engine, role } = inst;
      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0 || rect.bottom < 0 || rect.top > window.innerHeight || rect.right < 0 || rect.left > window.innerWidth) continue;

      if (pointer.active && !reducedMotion) {
        engine.setLookFromPointer(
          pointer.x,
          pointer.y,
          rect.left + rect.width * 0.5,
          rect.top + rect.height * 0.5,
        );
      } else {
        engine.clearLook();
      }

      if (!reducedMotion) {
        engine.update(dt, now);
      } else {
        engine.update(0.001, now);
      }

      const { w, h, dpr } = resizeCanvas(canvas);
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.save();
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        const inset = role === "hero" && canvas.closest(".is-media") ? 0.8 : 1;
        engine.draw(ctx, w, h, inset);
        ctx.restore();
      }

      if (emitNow) {
        options.onTelemetry?.(
          role,
          {
            mood: engine.mood,
            yaw: engine.yaw,
            pitch: engine.pitch,
            isWinking: engine.isWinking,
            isDizzy: engine.isDizzy,
            isWelcoming: engine.isWelcoming,
            slapCount: 0,
            dancingLevel: engine.dancingLevel,
            glowHex: engine.getActiveGlowHex(),
          },
          measuredFps,
        );
      }
    }

    if (!reducedMotion) requestAnimationFrame(renderFrame);
  };

  if (reducedMotion) {
    renderFrame(performance.now());
    window.addEventListener("scroll", () => renderFrame(performance.now()), { passive: true });
    window.addEventListener("resize", () => renderFrame(performance.now()), { passive: true });
    for (const { engine } of instances) {
      const onStateChange = engine.onStateChange;
      engine.onStateChange = (snapshot) => {
        onStateChange?.(snapshot);
        requestAnimationFrame(renderFrame);
      };
    }
  } else {
    requestAnimationFrame(renderFrame);
  }

  return {
    instances,
    byRole(role: string) {
      return instances.filter((i) => i.role === role);
    },
    setAppearanceAll(appearance: MascotAppearance) {
      for (const inst of instances) inst.engine.setAppearance(appearance);
    },
  };
}
