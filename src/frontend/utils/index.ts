export const createTab = (url = "") => {
  url = url || "https://www.duckduckgo.com";
  return {
    id: window.crypto.randomUUID(),
    url,
    title: "New Tab",
    webview: null,
  };
};
