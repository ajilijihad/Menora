import { connection } from "next/server";
import { Suspense } from "react";

async function ConnectionMarker() {
  await connection();
  return null;
}

/** Marks the route as intentionally dynamic so locale metadata can stream. */
export function DynamicMarker() {
  return (
    <Suspense fallback={null}>
      <ConnectionMarker />
    </Suspense>
  );
}
