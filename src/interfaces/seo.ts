import type { Locale } from "../data/i18n";
export interface PageSEOProps {
  locale: Locale;
  title: string;
  description: string;
  canonicalPath: string;
  noindex?: boolean;
}
