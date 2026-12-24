import { buildIcs } from "@/lib/ics";

/** iOS opens its "add to calendar" sheet for a served text/calendar file, but not reliably for a blob download. */
export function GET(req: Request) {
  const url = new URL(req.url);
  const time = url.searchParams.get("time") ?? "";
  const start = url.searchParams.get("start") ?? "";
  const minutes = Number(url.searchParams.get("minutes"));
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time) || !/^\d{8}$/.test(start) || !Number.isInteger(minutes) || minutes < 1 || minutes > 240) {
    return new Response("Bad request", { status: 400 });
  }
  const host = req.headers.get("host") ?? url.host;
  const protocol = req.headers.get("x-forwarded-proto") ?? url.protocol.replace(":", "");
  return new Response(buildIcs({ time, minutes, start, url: `${protocol}://${host}/plan` }), {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'inline; filename="english-studio.ics"',
    },
  });
}
