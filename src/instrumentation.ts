import type { Instrumentation } from "next";

/** Everything the code writes with console.error and an Error in it also goes to Sentry (lib/report-error.ts). */
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const { reportError } = await import("@/lib/report-error");
  const write = console.error.bind(console);
  console.error = (...args: unknown[]) => {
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
