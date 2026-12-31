export interface MascotAppearance {
  bodyTopHex: string;
  bodyBottomHex: string;
  rimHex: string;
  glowHex: string;
  leftEyeHex: string;
  rightEyeHex: string;
  winkEyeHex: string;
  mouthHex: string;
  sparkHex: string;
  dizzyAccentHex: string;
  pendingBadgeHex: string;
  useMediaAccentWhenPlaying: boolean;
}

export interface MascotColorPreset {
  id: string;
  displayName: string;
  appearance: MascotAppearance;
}

export const DEFAULT_MASCOT_APPEARANCE: MascotAppearance = {
  bodyTopHex: "#2A2E38",
  bodyBottomHex: "#15171D",
  rimHex: "#0A84FF",
  glowHex: "#0A84FF",
  leftEyeHex: "#0A84FF",
  rightEyeHex: "#0A84FF",
  winkEyeHex: "#FFFFFF",
  mouthHex: "#FFFFFF",
  sparkHex: "#FFB81C",
  dizzyAccentHex: "#F472B6",
  pendingBadgeHex: "#FFB81C",
  useMediaAccentWhenPlaying: true,
};

/** Exact 10 presets mirrored from desktop/macos/Sources/TibaTibaNotch/Core/Models/SettingsModels.swift */
export const MASCOT_PRESETS: MascotColorPreset[] = [
  {
    id: "tibaClassic",
    displayName: "Tiba Classic",
    appearance: { ...DEFAULT_MASCOT_APPEARANCE },
  },
  {
    id: "cyberNeon",
    displayName: "Cyber Neon",
    appearance: {
      bodyTopHex: "#191B2E",
      bodyBottomHex: "#0B0C16",
      rimHex: "#00E5FF",
      glowHex: "#00E5FF",
      leftEyeHex: "#00E5FF",
      rightEyeHex: "#FF2E93",
      winkEyeHex: "#FFF176",
      mouthHex: "#E2F1FF",
      sparkHex: "#FFEA00",
      dizzyAccentHex: "#FF2E93",
      pendingBadgeHex: "#00E5FF",
      useMediaAccentWhenPlaying: true,
    },
  },
  {
    id: "emeraldMint",
    displayName: "Emerald Mint",
    appearance: {
      bodyTopHex: "#172A26",
      bodyBottomHex: "#0B1513",
      rimHex: "#2DD4BF",
      glowHex: "#2DD4BF",
      leftEyeHex: "#34D399",
      rightEyeHex: "#34D399",
      winkEyeHex: "#ECFDF5",
      mouthHex: "#ECFDF5",
      sparkHex: "#FDE047",
      dizzyAccentHex: "#A78BFA",
      pendingBadgeHex: "#F59E0B",
      useMediaAccentWhenPlaying: true,
    },
  },
  {
    id: "sakuraNight",
    displayName: "Sakura Night",
    appearance: {
      bodyTopHex: "#2F1D2C",
      bodyBottomHex: "#170E16",
      rimHex: "#F472B6",
      glowHex: "#F472B6",
      leftEyeHex: "#F9A8D4",
      rightEyeHex: "#F9A8D4",
      winkEyeHex: "#FFFFFF",
      mouthHex: "#FFF1F2",
      sparkHex: "#FBBF24",
      dizzyAccentHex: "#C084FC",
      pendingBadgeHex: "#FBBF24",
      useMediaAccentWhenPlaying: true,
    },
  },
  {
    id: "solarAmber",
    displayName: "Solar Amber",
    appearance: {
      bodyTopHex: "#2D2315",
      bodyBottomHex: "#16110A",
      rimHex: "#F59E0B",
      glowHex: "#F59E0B",
      leftEyeHex: "#FBBF24",
      rightEyeHex: "#FBBF24",
      winkEyeHex: "#FFFBEB",
      mouthHex: "#FFFBEB",
      sparkHex: "#FF6B00",
      dizzyAccentHex: "#FB7185",
      pendingBadgeHex: "#F59E0B",
      useMediaAccentWhenPlaying: true,
    },
  },
  {
    id: "violetPulse",
    displayName: "Violet Pulse",
    appearance: {
      bodyTopHex: "#241B36",
      bodyBottomHex: "#110C1B",
      rimHex: "#A855F7",
      glowHex: "#A855F7",
      leftEyeHex: "#C084FC",
      rightEyeHex: "#C084FC",
      winkEyeHex: "#F5F3FF",
      mouthHex: "#F5F3FF",
      sparkHex: "#38BDF8",
      dizzyAccentHex: "#F472B6",
      pendingBadgeHex: "#FBBF24",
      useMediaAccentWhenPlaying: true,
    },
  },
  {
    id: "crimsonRuby",
    displayName: "Crimson Ruby",
    appearance: {
      bodyTopHex: "#30181D",
      bodyBottomHex: "#170B0E",
      rimHex: "#FF453A",
      glowHex: "#FF453A",
      leftEyeHex: "#FB7185",
      rightEyeHex: "#FB7185",
      winkEyeHex: "#FFFFFF",
      mouthHex: "#FFE4E6",
      sparkHex: "#FBBF24",
      dizzyAccentHex: "#F472B6",
      pendingBadgeHex: "#FFB81C",
      useMediaAccentWhenPlaying: true,
    },
  },
  {
    id: "arcticFrost",
    displayName: "Arctic Frost",
    appearance: {
      bodyTopHex: "#E5EAF2",
      bodyBottomHex: "#BAC4D4",
      rimHex: "#FFFFFF",
      glowHex: "#60A5FA",
      leftEyeHex: "#141821",
      rightEyeHex: "#141821",
      winkEyeHex: "#0A84FF",
      mouthHex: "#141821",
      sparkHex: "#F59E0B",
      dizzyAccentHex: "#EC4899",
      pendingBadgeHex: "#F59E0B",
      useMediaAccentWhenPlaying: true,
    },
  },
  {
    id: "matchaZen",
    displayName: "Matcha Zen",
    appearance: {
      bodyTopHex: "#232C1E",
      bodyBottomHex: "#11160E",
      rimHex: "#84CC16",
      glowHex: "#84CC16",
      leftEyeHex: "#A3E635",
      rightEyeHex: "#A3E635",
      winkEyeHex: "#F7FEE7",
      mouthHex: "#F7FEE7",
      sparkHex: "#FACC15",
      dizzyAccentHex: "#FB7185",
      pendingBadgeHex: "#FACC15",
      useMediaAccentWhenPlaying: true,
    },
  },
  {
    id: "stealthMono",
    displayName: "Stealth Mono",
    appearance: {
      bodyTopHex: "#202226",
      bodyBottomHex: "#0E0F12",
      rimHex: "#E5E7EB",
      glowHex: "#9CA3AF",
      leftEyeHex: "#F3F4F6",
      rightEyeHex: "#F3F4F6",
      winkEyeHex: "#FFFFFF",
      mouthHex: "#D1D5DB",
      sparkHex: "#FFFFFF",
      dizzyAccentHex: "#D1D5DB",
      pendingBadgeHex: "#F3F4F6",
      useMediaAccentWhenPlaying: true,
    },
  },
];

export const MEDIA_ACCENT_SOURCES = [
  {
    id: "apple-music",
    label: "Apple Music",
    hex: "#FA243C",
    logo: "apple-music",
  },
  { id: "spotify", label: "Spotify", hex: "#1DB954", logo: "spotify" },
  {
    id: "youtube-music",
    label: "YouTube Music",
    hex: "#FF0000",
    logo: "youtube-music",
  },
] as const;
