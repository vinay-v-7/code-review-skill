import { slugify } from "./slugify";
import assert from "node:assert/strict";
assert.equal(slugify("Hello World"), "hello-world");
assert.equal(slugify("  --Trim me--  "), "trim-me");
assert.equal(slugify("Crème brûlée"), "creme-brulee");
