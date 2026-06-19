// node --test test/filename.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { extractFilename } from "../src/filename.js";

const cases = [
  ["クエリ除去", "https://example.com/assets/product/air-tarp-pro-gray.webp?width=1600", "air-tarp-pro-gray.webp"],
  ["クエリなし", "https://example.com/img/logo.png", "logo.png"],
  ["ハッシュ除去", "https://example.com/img/logo.png#section", "logo.png"],
  ["クエリ+ハッシュ", "https://example.com/a/b/c.jpg?v=2#x", "c.jpg"],
  ["日本語(エンコード)", "https://example.com/%E7%94%BB%E5%83%8F.png", "画像.png"],
  ["スペース(エンコード)", "https://example.com/my%20file.gif", "my file.gif"],
  ["深いパス", "https://cdn.example.com/2026/06/19/banner-final.jpg?x=1&y=2", "banner-final.jpg"],
  ["末尾スラッシュ", "https://example.com/folder/", "folder"],
  ["拡張子なし", "https://example.com/images/hero", "hero"],
  ["ポート付き", "https://example.com:8080/p/a.svg?z=1", "a.svg"],
];

for (const [label, input, expected] of cases) {
  test(label, () => {
    assert.equal(extractFilename(input), expected);
  });
}

// 異常系: フォールバック "image"
const fallbacks = [
  ["data URL", "data:image/png;base64,iVBORw0KGgo="],
  ["空文字", ""],
  ["null", null],
  ["undefined", undefined],
];
for (const [label, input] of fallbacks) {
  test("fallback: " + label, () => {
    assert.equal(extractFilename(input), "image");
  });
}
