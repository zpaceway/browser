import React, { memo } from "react";
import { Tab } from "../types";

const WebView = memo(
  ({ tab, onChange }: { tab: Tab; onChange: () => void }) => {
    console.log("Rendering WebView for tab:", tab.id, tab.url);

    return (
      <webview
        ref={(webview: Electron.WebviewTag) => {
          if (!webview || tab.webview) return;

          tab.webview = webview;

          let webviewSetupDone = false;
          webview.addEventListener("dom-ready", () => {
            if (webviewSetupDone) return;
            webviewSetupDone = true;

            const { webview: webviewAPI } = window as unknown as {
              webview: {
                setup: (webviewId: number) => void;
              };
            };
            const webviewId = webview.getWebContentsId();
            webviewAPI.setup(webviewId);
            webview.loadURL(tab.url);
          });

          webview.addEventListener("did-navigate", () => {
            webview.executeJavaScript("window.location.href").then((url) => {
              tab.url = url;
              onChange();
            });
          });

          webview.addEventListener("did-finish-load", () => {
            webview.executeJavaScript("document.title").then((title) => {
              tab.title = title || tab.url;
              onChange();
            });
          });

          webview.addEventListener("context-menu", (e) => {
            const { contextMenu } = window as unknown as {
              contextMenu: {
                show: (params: Record<string, unknown>) => Promise<void>;
              };
            };

            contextMenu.show({
              x: e.params.x,
              y: e.params.y,
              linkURL: e.params.linkURL,
              srcURL: e.params.srcURL,
              pageURL: e.params.pageURL,
              isEditable: e.params.isEditable,
              selectionText: e.params.selectionText,
              webContentsId: webview.getWebContentsId(),
            });
          });
        }}
        src="https://www.webpagetest.org/blank.html"
        className="h-full w-full"
        useragent="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36"
      ></webview>
    );
  },
  (prevProps, nextProps) => {
    return prevProps.tab.id === nextProps.tab.id;
  },
);

export default WebView;
