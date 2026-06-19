// 画像 URL からファイル名だけを取り出す純粋関数。
// background.js（service worker）と test の両方から読めるよう ESM export する。
//
// 方針:
//   - クエリ文字列(?...)・ハッシュ(#...)を除去
//   - パス末尾セグメントを採用
//   - パーセントエンコードはデコード(日本語ファイル名等)
//   - data: / blob: / 末尾スラッシュ等の異常系はフォールバック文字列を返す

const FALLBACK = "image";

/**
 * @param {string} srcUrl  contextMenus の info.srcUrl（画像の src）
 * @returns {string}       ファイル名（例: "air-tarp-pro-gray.webp"）
 */
export function extractFilename(srcUrl) {
  if (!srcUrl || typeof srcUrl !== "string") return FALLBACK;

  // data: URL は実体ファイル名を持たない
  if (srcUrl.startsWith("data:")) return FALLBACK;

  let pathname;
  try {
    // blob:https://... も URL() で解釈でき、内側の path 末尾が UUID になる
    pathname = new URL(srcUrl).pathname;
  } catch {
    // 相対 URL 等で URL() が失敗した場合は素朴に分解
    pathname = srcUrl.split(/[?#]/)[0];
  }

  // 末尾スラッシュを落としてから最終セグメントを取る
  const segments = pathname.replace(/\/+$/, "").split("/");
  let name = segments[segments.length - 1] || "";

  // パーセントデコード(壊れたエンコードは原文維持)
  try {
    name = decodeURIComponent(name);
  } catch {
    /* keep raw name */
  }

  name = name.trim();
  return name.length > 0 ? name : FALLBACK;
}
