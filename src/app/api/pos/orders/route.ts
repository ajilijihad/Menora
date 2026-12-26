import type { OrderMessageCode } from "@/lib/orders/schema";
import { placePosOrder, setPosOrderStatus } from "@/modules/orders/pos-service";

/*
 * Cashier writes use a route handler instead of Server Actions: Next.js runs a
 * client's Server Actions one at a time, so a slow request would hold up the next sale.
 */

type Result = { ok: true } | { ok: false; message: OrderMessageCode };

/** Server Actions check this by default; route handlers must do it themselves. */
function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (!origin || !host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

function statusFor(result: Result): number {
  if (result.ok) return 200;
  if (result.message === "auth_required") return 401;
  if (result.message === "forbidden") return 403;
  return 422;
}

async function handle(request: Request, run: (body: unknown) => Promise<Result>): Promise<Response> {
  if (!isSameOrigin(request) || !request.headers.get("content-type")?.startsWith("application/json")) {
    return Response.json({ ok: false, message: "forbidden" }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, message: "cart_invalid" }, { status: 422 });
  }

  try {
    const result = await run(body);
    return Response.json(result, { status: statusFor(result) });
  } catch (error) {
    // Outcome unknown. The cashier retries with the same order id.
    console.error("POS request failed", error);
    return Response.json({ ok: false, message: "save_failed" }, { status: 503 });
  }
}

export async function POST(request: Request) {
  return handle(request, placePosOrder);
}

export async function PATCH(request: Request) {
  return handle(request, setPosOrderStatus);
}
