import { siteMetadata } from "../data/siteMetadata";
export function withBase(path = ""): string {
  return `${import.meta.env.BASE_URL.replace(/\/+$/, "")}/${path.replace(/^\/+/, "")}`;
}
export function absoluteUrl(path = ""): string {
  return `${siteMetadata.siteUrl.replace(/\/+$/, "")}/${path.replace(/^\/+/, "")}`;
}
