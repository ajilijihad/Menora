import { isHomepageImagePath, isHomepageLoaderPath } from "./schema";

export function homepageImageUrl(supabaseUrl: string, path: string): string | null {
  if (!isHomepageImagePath(path)) {
    return null;
  }
  return homepageMediaUrl(supabaseUrl, path);
}

export function homepageLoaderUrl(supabaseUrl: string, path: string): string | null {
  if (!isHomepageLoaderPath(path)) {
    return null;
  }
  return homepageMediaUrl(supabaseUrl, path);
}

function homepageMediaUrl(supabaseUrl: string, path: string): string {
  return `${supabaseUrl.replace(/\/$/, "")}/storage/v1/object/public/platform-media/${path}`;
}
