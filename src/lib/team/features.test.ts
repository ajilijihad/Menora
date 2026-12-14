import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  editorDefaultPermissions,
  hasPermission,
  isTeamFeature,
  parsePermissionKey,
  permissionKey,
} from "./features";

describe("team features", () => {
  it("validates features and permission keys", () => {
    assert.equal(isTeamFeature("menu"), true);
    assert.equal(isTeamFeature("unknown"), false);
    assert.equal(permissionKey("menu", "edit"), "menu:edit");
    assert.deepEqual(parsePermissionKey("orders:create"), { feature: "orders", action: "create" });
    assert.equal(parsePermissionKey("bad"), null);
  });

  it("checks editor defaults", () => {
    const perms = editorDefaultPermissions();
    assert.equal(hasPermission(perms, "menu", "view"), true);
    assert.equal(hasPermission(perms, "menu", "delete"), true);
    assert.equal(hasPermission(perms, "tables", "create"), true);
    assert.equal(hasPermission(perms, "hr", "view"), false);
    assert.equal(hasPermission(perms, "team", "view"), false);
  });
});
