export function PlatformLoaderStyle({ imageUrl }: { imageUrl: string | null }) {
  const image = imageUrl ? imageUrl.replace(/\\/g, "\\\\").replace(/"/g, '\\"') : "";
  return <style>{`html{--loader-image:${image ? `url("${image}")` : "none"}}`}</style>;
}
