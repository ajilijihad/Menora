import { LoadingState } from "@/components/states/loading-state";

export function CustomerLoadingFallback() {
  return <LoadingState fullscreen />;
}

/** Loading state that stays inside the customer shell so the bottom nav remains visible. */
export function CustomerPageLoading() {
  return (
    <div className="relative flex min-h-[40vh] flex-1" aria-busy="true">
      <LoadingState fill />
    </div>
  );
}
