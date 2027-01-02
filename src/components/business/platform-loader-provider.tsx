"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

const PlatformLoaderContext = createContext<string | null>(null);

export const PLATFORM_LOADER_EVENT = "menor-platform-loader";

export function PlatformLoaderProvider({
  imageUrl,
  children,
}: {
  imageUrl: string | null;
  children: ReactNode;
}) {
  const [url, setUrl] = useState(imageUrl);

  useEffect(() => {
    setUrl(imageUrl);
  }, [imageUrl]);

  useEffect(() => {
    function onChange(event: Event) {
      const next = (event as CustomEvent<string | null>).detail ?? null;
      setUrl(next);
    }
    window.addEventListener(PLATFORM_LOADER_EVENT, onChange);
    return () => window.removeEventListener(PLATFORM_LOADER_EVENT, onChange);
  }, []);

  return <PlatformLoaderContext.Provider value={url}>{children}</PlatformLoaderContext.Provider>;
}

export function usePlatformLoaderUrl() {
  return useContext(PlatformLoaderContext);
}

export function publishPlatformLoaderUrl(imageUrl: string | null) {
  if (imageUrl) {
    document.documentElement.dataset.loaderSrc = imageUrl;
  } else {
    delete document.documentElement.dataset.loaderSrc;
  }
  window.dispatchEvent(new CustomEvent(PLATFORM_LOADER_EVENT, { detail: imageUrl }));
}
