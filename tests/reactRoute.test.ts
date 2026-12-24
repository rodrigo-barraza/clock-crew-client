import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/discord/react/route";
import { PUBLIC_CHANNEL_IDS } from "@/constants";

const upstream = vi.fn(async (_url: string, _init: RequestInit) =>
  Response.json({ success: true }),
);

const react = (channelId: string) =>
  POST(
    new Request("http://localhost/api/discord/react", {
      method: "POST",
      body: JSON.stringify({
        channelId,
        messageId: "1526820952019701853",
        emoji: "🔥",
      }),
    }),
  );

describe("POST /api/discord/react", () => {
  beforeEach(() => {
    upstream.mockClear();
    vi.stubGlobal("fetch", upstream);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it.each([
    ["its key", "a-test-key", "a-test-key"],
    ["no key while none is set", "", null],
  ])("sends Lupos %s", async (_title, key, sent) => {
    vi.stubEnv("API_SHARED_SECRET", key);
    expect((await react(PUBLIC_CHANNEL_IDS[0])).status).toBe(200);
    const [, init] = upstream.mock.calls[0];
    expect(new Headers(init.headers).get("x-api-key")).toBe(sent);
  });

  it("asks Lupos nothing about a channel that is not public", async () => {
    expect((await react("210000000000000002")).status).toBe(403);
    expect(upstream).not.toHaveBeenCalled();
  });
});
