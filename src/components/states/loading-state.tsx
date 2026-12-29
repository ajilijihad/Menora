import { LoadingOverlay } from "@/components/states/loading-overlay";
import { loadPlatformLoaderUrl } from "@/modules/homepage/queries";

type LoadingStateProps = {
  label?: string;
  /** Cover the whole page until this screen is ready. */
  fill?: boolean;
  /** Cover the viewport with blur until the page is ready. */
  fullscreen?: boolean;
};

export async function LoadingState({
  label = "Loading",
  fill = false,
}: LoadingStateProps) {
  const imageUrl = await loadPlatformLoaderUrl();
  return <LoadingOverlay label={label} fill={fill} imageUrl={imageUrl} />;
}
