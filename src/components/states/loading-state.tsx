import { LoadingOverlay } from "@/components/states/loading-overlay";

type LoadingStateProps = {
  label?: string;
  /** Cover the dashboard content area until this screen is ready. */
  fill?: boolean;
  /** Cover the viewport with blur until the page is ready. */
  fullscreen?: boolean;
  tone?: "platform" | "menu";
};

export function LoadingState({
  label = "Loading",
  fill = false,
  fullscreen = false,
  tone = "platform",
}: LoadingStateProps) {
  return <LoadingOverlay label={label} fill={fill} fullscreen={fullscreen} tone={tone} />;
}
