import { contextBridge, ipcRenderer } from "electron";

contextBridge.exposeInMainWorld("manager", {
  getTask: () => ipcRenderer.invoke("manager:getTask"),
  postTaskResult: (id: string, result: unknown) =>
    ipcRenderer.invoke("manager:postTaskResult", id, result),
});

contextBridge.exposeInMainWorld("contextMenu", {
  show: (params: {
    x: number;
    y: number;
    linkURL?: string;
    srcURL?: string;
    pageURL?: string;
    isEditable?: boolean;
    selectionText?: string;
  }) => ipcRenderer.invoke("show-context-menu", params),
});

contextBridge.exposeInMainWorld("webview", {
  setup: (webviewId: number) =>
    ipcRenderer.invoke("setup-webview", webviewId),
});
