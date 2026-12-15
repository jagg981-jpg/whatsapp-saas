import assert from "node:assert/strict";
import { test } from "node:test";
import { rankKapsoNumbers, sendText, type KapsoDiscoveredNumber } from "./kapso-client.ts";

let lastBody: Record<string, unknown> | null = null;
globalThis.fetch = (async (_url: unknown, init?: RequestInit) => {
  lastBody = init?.body ? JSON.parse(init.body as string) : null;
  return new Response(JSON.stringify({ messages: [{ id: "wamid.1" }] }), { status: 200 });
}) as typeof fetch;

test("a phone-number recipient is addressed with `to`, not `recipient`", async () => {
  await sendText({ apiKey: "k", phoneNumberId: "pn_1", to: "+15550001111", body: "hola" });
  assert.equal(lastBody?.to, "+15550001111");
  assert.equal("recipient" in (lastBody ?? {}), false);
});

test("a business-scoped user id (no leading +) is addressed with `recipient`, not `to` — `to` routes it as a phone number and Meta answers 131026", async () => {
  await sendText({ apiKey: "k", phoneNumberId: "pn_1", to: "CO.1859220088600226", body: "hola" });
  assert.equal(lastBody?.recipient, "CO.1859220088600226");
  assert.equal("to" in (lastBody ?? {}), false);
});

const number = (id: string, kind: string, status: string | null): KapsoDiscoveredNumber => ({
  phone_number_id: id,
  waba_id: "waba",
  display_phone_number: null,
  verified_name: null,
  status,
  kind,
});

test("connected production numbers come before sandbox and pending ones", () => {
  const ranked = rankKapsoNumbers([
    number("sandbox", "sandbox", null),
    number("pending", "production", "PENDING"),
    number("live", "production", "CONNECTED"),
  ]);
  assert.deepEqual(ranked.map((n) => n.phone_number_id), ["live", "sandbox", "pending"]);
});
