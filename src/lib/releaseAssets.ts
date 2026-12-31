export interface ReleaseAsset {
  name: string;
  browser_download_url: string;
}

export type DownloadTarget = "mac-arm64" | "mac-intel" | "deb" | "appimage" | "rpm" | "exe";

export function findReleaseAsset(assets: ReleaseAsset[], target: DownloadTarget): ReleaseAsset | undefined {
  const safe = assets.filter((asset) => {
    try {
      if (!asset || typeof asset.name !== "string" || typeof asset.browser_download_url !== "string") return false;
      const url = new URL(asset.browser_download_url);
      return url.protocol === "https:" && url.hostname === "github.com" && url.pathname.startsWith("/tibatibangoding/notch-desktop/releases/download/");
    } catch {
      return false;
    }
  });
  if (target === "deb" || target === "appimage" || target === "rpm" || target === "exe") {
    const matches = safe.filter((asset) => asset.name.toLowerCase().endsWith(`.${target}`));
    return matches.length === 1 ? matches[0] : undefined;
  }
  const mac = safe.filter((asset) => {
    const name = asset.name.toLowerCase();
    return !/(windows|win32|win64|linux)/.test(name) && (/\.(dmg|pkg)$/.test(name) || (/\.zip$/.test(name) && /(mac|darwin|osx)/.test(name)));
  });
  const arch = target === "mac-arm64" ? /(arm64|aarch64|apple[._ -]?silicon)/i : /(x86[_-]?64|amd64|intel)/i;
  const specific = mac.filter((asset) => arch.test(asset.name) && !/universal/i.test(asset.name));
  if (specific.length === 1) return specific[0];
  if (specific.length > 1) return undefined;
  const universal = mac.filter((asset) => /universal/i.test(asset.name));
  return universal.length === 1 ? universal[0] : undefined;
}
