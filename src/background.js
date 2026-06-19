// 画像ファイル名をコピー — service worker (Manifest V3)
//
// 画像を右クリックした時だけ「画像ファイル名をコピー」メニューを表示し、
// 画像 URL から取り出したファイル名をクリップボードへ書き込む。

import { extractFilename } from "./filename.js";

const MENU_ID = "copy-image-filename";

// 右クリックメニュー登録(画像のときだけ）。
// onInstalled で 1 度だけ作る（重複登録の例外回避）。
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({
      id: MENU_ID,
      title: "画像ファイル名をコピー",
      contexts: ["image"],
    });
  });
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId !== MENU_ID) return;

  const filename = extractFilename(info.srcUrl);

  if (!tab || tab.id == null) return;

  // service worker からは navigator.clipboard を直接使えないため、
  // メニュークリックで一時付与された activeTab 権限を使ってページ側で書き込む。
  chrome.scripting.executeScript({
    target: { tabId: tab.id },
    func: copyToClipboard,
    args: [filename],
  });
});

// ページ context で実行される関数(closure を持てないので self-contained に書く）。
function copyToClipboard(text) {
  const showToast = (message) => {
    const toast = document.createElement("div");
    toast.textContent = message;
    Object.assign(toast.style, {
      position: "fixed",
      top: "16px",
      right: "16px",
      zIndex: "2147483647",
      maxWidth: "320px",
      padding: "10px 14px",
      background: "rgba(17,17,17,0.92)",
      color: "#fff",
      font: "13px/1.5 -apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif",
      borderRadius: "8px",
      boxShadow: "0 4px 16px rgba(0,0,0,0.3)",
      pointerEvents: "none",
      wordBreak: "break-all",
    });
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 1800);
  };

  const fallbackCopy = (value) => {
    const ta = document.createElement("textarea");
    ta.value = value;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch {
      ok = false;
    }
    ta.remove();
    return ok;
  };

  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(
      () => showToast("コピー: " + text),
      () => showToast(fallbackCopy(text) ? "コピー: " + text : "コピー失敗"),
    );
  } else {
    showToast(fallbackCopy(text) ? "コピー: " + text : "コピー失敗");
  }
}
