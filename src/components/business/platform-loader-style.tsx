export function PlatformLoaderStyle({ imageUrl }: { imageUrl: string | null }) {
  if (!imageUrl) return null;
  return <link rel="preload" as="image" href={imageUrl} />;
}
