export type Tab = {
  id: string;
  url: string;
  title: string;
  webview: Electron.WebviewTag | null;
};
