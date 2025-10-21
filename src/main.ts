import {
  app,
  BrowserWindow,
  ipcMain,
  Menu,
  clipboard,
  webContents,
} from "electron";
import path from "node:path";
import started from "electron-squirrel-startup";
import server from "./server";
import { manager } from "./tasks";

server.listen(3000, () => {
  console.log("Server is running on http://localhost:3000");
});

// Set up webview with anti-detection and ad blocking
ipcMain.handle("setup-webview", (event, webviewId: number) => {
  try {
    const webview = webContents.fromId(webviewId);
    if (!webview) {
      console.error("Webview not found:", webviewId);
      return;
    }

    const session = webview.session;

    const userAgent =
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36";
    webview.setUserAgent(userAgent);

    session.webRequest.onBeforeSendHeaders((details, callback) => {
      details.requestHeaders["Accept-Language"] = "en-US,en;q=0.9";
      details.requestHeaders["Accept"] =
        "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8,application/signed-exchange;v=b3;q=0.7";
      details.requestHeaders["Sec-Fetch-Site"] = "none";
      details.requestHeaders["Sec-Fetch-Mode"] = "navigate";
      details.requestHeaders["Sec-Fetch-User"] = "?1";
      details.requestHeaders["Sec-Fetch-Dest"] = "document";
      details.requestHeaders["Sec-Ch-Ua"] =
        '"Chromium";v="130", "Google Chrome";v="130", "Not?A_Brand";v="99"';
      details.requestHeaders["Sec-Ch-Ua-Mobile"] = "?0";
      details.requestHeaders["Sec-Ch-Ua-Platform"] = '"Windows"';
      details.requestHeaders["Upgrade-Insecure-Requests"] = "1";

      callback({ requestHeaders: details.requestHeaders });
    });

    console.log("Webview setup complete for:", webviewId);
  } catch (error) {
    console.error("Error setting up webview:", error);
  }
});

// Set up IPC handlers for task manager
ipcMain.handle("manager:getTask", () => {
  return manager.getTask();
});

ipcMain.handle(
  "manager:postTaskResult",
  (event, id: string, result: unknown) => {
    manager.postTaskResult(id, result);
  },
);

// Handle context menu for webviews
ipcMain.handle(
  "show-context-menu",
  (
    event,
    params: {
      x: number;
      y: number;
      linkURL?: string;
      srcURL?: string;
      pageURL?: string;
      isEditable?: boolean;
      selectionText?: string;
      webContentsId?: number;
    },
  ) => {
    const template: Electron.MenuItemConstructorOptions[] = [];
    // Use the webview's webContents if provided, otherwise fall back to event.sender
    const targetWebContents = params.webContentsId
      ? webContents.fromId(params.webContentsId)
      : event.sender;

    if (!targetWebContents) {
      console.error("WebContents not found for id:", params.webContentsId);
      return;
    }

    // Back and Forward
    template.push({
      label: "Back",
      enabled: targetWebContents.navigationHistory.canGoBack(),
      click: () => {
        targetWebContents.navigationHistory.goBack();
      },
    });
    template.push({
      label: "Forward",
      enabled: targetWebContents.navigationHistory.canGoForward(),
      click: () => {
        targetWebContents.navigationHistory.goForward();
      },
    });
    template.push({
      label: "Reload",
      click: () => {
        targetWebContents.reload();
      },
    });
    template.push({ type: "separator" });

    // If there's selected text
    if (params.selectionText) {
      template.push({
        label: "Copy",
        role: "copy",
      });
      template.push({ type: "separator" });
    }

    // If it's an editable field
    if (params.isEditable) {
      template.push({ label: "Cut", role: "cut" });
      template.push({ label: "Copy", role: "copy" });
      template.push({ label: "Paste", role: "paste" });
      template.push({ type: "separator" });
    }

    // If it's a link
    if (params.linkURL) {
      template.push({
        label: "Open Link in New Tab",
        click: () => {
          // You can emit an event here to open in new tab
          targetWebContents.send("open-link-in-new-tab", params.linkURL);
        },
      });
      template.push({
        label: "Copy Link Address",
        click: () => {
          if (params.linkURL) {
            clipboard.writeText(params.linkURL);
          }
        },
      });
      template.push({ type: "separator" });
    }

    // If it's an image
    if (params.srcURL) {
      template.push({
        label: "Open Image in New Tab",
        click: () => {
          targetWebContents.send("open-link-in-new-tab", params.srcURL);
        },
      });
      template.push({
        label: "Copy Image Address",
        click: () => {
          if (params.srcURL) {
            clipboard.writeText(params.srcURL);
          }
        },
      });
      template.push({ type: "separator" });
    }

    // Inspect Element (for webview)
    template.push({
      label: "Inspect Element",
      click: () => {
        targetWebContents.inspectElement(params.x, params.y);
      },
    });

    // Inspect Browser (for main window)
    template.push({
      label: "Inspect Browser",
      click: () => {
        event.sender.inspectElement(params.x, params.y);
      },
    });

    const menu = Menu.buildFromTemplate(template);
    menu.popup();
  },
);

if (started) {
  app.quit();
}

const createWindow = () => {
  const mainWindow = new BrowserWindow({
    width: 800,
    height: 600,
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      webviewTag: true,
      nodeIntegration: false,
      contextIsolation: true,
      webSecurity: true,
    },
  });

  mainWindow.maximize();

  Menu.setApplicationMenu(null);

  if (MAIN_WINDOW_VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(MAIN_WINDOW_VITE_DEV_SERVER_URL);
  } else {
    mainWindow.loadFile(
      path.join(__dirname, `../renderer/${MAIN_WINDOW_VITE_NAME}/index.html`),
    );
  }

  // Handle webview permissions
  mainWindow.webContents.session.setPermissionRequestHandler(
    (webContents, permission, callback) => {
      const allowedPermissions = ["media", "geolocation", "notifications"];
      callback(allowedPermissions.includes(permission));
    },
  );
};

app.on("ready", createWindow);

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});

app.on("activate", () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});
