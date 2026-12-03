import { test } from "node:test";
import assert from "node:assert/strict";
import { consentMessage, consentNext } from "./consent";

test("consent: only a recorded acceptance goes to the dashboard", () => {
  assert.equal(consentNext(true, null), "/dashboard");
  assert.equal(consentNext(false, null), "/consent?error=1");
});

test("consent: a database error is never silent (3 Dec 2026 sign-up loop)", () => {
  assert.equal(consentNext(true, { message: "terms not recorded: no workspace membership" }), "/consent?error=2");
  assert.equal(consentNext(true, {}), "/consent?error=2");
  // An unticked box wins over an error: nothing was sent to the database.
  assert.equal(consentNext(false, { message: "x" }), "/consent?error=1");
});

test("consent: each error code has a plain message", () => {
  assert.equal(consentMessage(undefined, "help@example.com"), null);
  assert.equal(consentMessage("1", "help@example.com"), "Please tick the box to continue.");
  const m = consentMessage("2", "help@example.com")!;
  assert.ok(m.includes("couldn't save your agreement") && m.includes("help@example.com"));
  // No database wording reaches the visitor.
  assert.ok(!/tenant|workspace membership|rpc/i.test(m));
});
