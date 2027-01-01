import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { wasPublishedBeforeSuspend } from "./restore-published-menu";

describe("wasPublishedBeforeSuspend", () => {
  it("restores only a menu that was public before suspension", () => {
    assert.equal(wasPublishedBeforeSuspend({ is_published: true, status: "active" }), true);
    assert.equal(wasPublishedBeforeSuspend({ is_published: false, status: "active" }), false);
    assert.equal(wasPublishedBeforeSuspend(null), false);
  });
});
