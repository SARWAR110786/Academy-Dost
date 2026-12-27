import type { Instrumentation } from "next";

/**
 * The hosting does not let the server open its own pages, which Next.js tries after every save to spare one page load.
 * The save itself is finished by then and the browser opens the next page normally, so this one message is not a fault.
 */
const NOT_A_FAULT = "failed to get redirect response";

/** Everything the code writes with console.error and an Error in it also goes to Sentry (lib/report-error.ts). */
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  // The database code reads the clock when it loads. Loaded here, it never happens in the middle of the first page.
  await import("@prisma/client/runtime/client");
  const { reportError } = await import("@/lib/report-error");
  const write = console.error.bind(console);
  console.error = (...args: unknown[]) => {
    if (args[0] === NOT_A_FAULT) return;
    write(...args);
    const error = args.find((a) => a instanceof Error);
    const label = typeof args[0] === "string" ? args[0].slice(0, 60) : "server";
    if (error) void reportError(error, label);
  };
}

export const onRequestError: Instrumentation.onRequestError = async (error, _request, context) => {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const { reportError } = await import("@/lib/report-error");
  await reportError(error, `${context.routeType} ${context.routePath}`);
};
