import assert from "node:assert/strict";
import test from "node:test";

import {
  isStaffLoginIdentifier,
  isValidStaffUsername,
  normalizeStaffUsername,
  staffAuthEmail,
  staffPasswordError,
} from "./staff-account";

test("normalizes and validates staff usernames", () => {
  assert.equal(normalizeStaffUsername(" Sara.Ahmed "), "sara.ahmed");
  assert.equal(isValidStaffUsername("sara.ahmed"), true);
  assert.equal(isValidStaffUsername("ab"), false);
  assert.equal(isValidStaffUsername("Sara Ahmed"), false);
  assert.equal(isStaffLoginIdentifier("sara.ahmed"), true);
  assert.equal(isStaffLoginIdentifier("sara@example.com"), false);
});

test("builds a deterministic staff auth email", () => {
  assert.equal(staffAuthEmail("Sara.Ahmed"), "staff.sara.ahmed@staff.menora.app");
});

test("rejects weak staff passwords", () => {
  assert.equal(staffPasswordError("short"), "password_short");
  assert.equal(staffPasswordError("password1"), "password_common");
  assert.equal(staffPasswordError("secret12"), null);
});
