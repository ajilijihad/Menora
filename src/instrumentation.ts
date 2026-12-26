/**
 * Node drops an idle connection after 4 seconds, so the first click after a short pause had to
 * reconnect to the database. Keeping connections for a minute removes that wait.
 */
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const { Agent, setGlobalDispatcher } = await import("undici");
  setGlobalDispatcher(new Agent({
    connectTimeout: 20_000,
    keepAliveTimeout: 60_000,
    keepAliveMaxTimeout: 300_000,
  }));
}
