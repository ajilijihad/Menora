import { LoadingState } from "@/components/states/loading-state";

export default function PublicMenuLoading() {
  return (
    <div data-public-menu aria-busy="true">
      <style>{`body > header { display: none !important; }`}</style>
      <LoadingState fullscreen />
    </div>
  );
}
