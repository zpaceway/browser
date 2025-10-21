import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Tab } from "../types";
import { createTab } from "../utils";

const useTabs = () => {
  const initialTabRef = useRef(createTab());
  const [tabs, setTabs] = useState<Tab[]>([initialTabRef.current]);
  const [selectedTabId, setSelectedTabId] = useState<string>(
    initialTabRef.current.id,
  );
  const refresh = useCallback(() => {
    setTabs((tabs) => [...tabs]);
  }, []);

  const addTab = useCallback((url = "") => {
    const newTab = createTab(url);
    setTabs((prevTabs) => [...prevTabs, newTab]);
    setSelectedTabId(newTab.id);
  }, []);

  const deleteTab = useCallback((tabId: string) => {
    setTabs((tabs) => {
      if (tabs.length === 1) {
        const newTab = createTab();
        setSelectedTabId(newTab.id);
        return [newTab];
      }

      const filteredTabs = tabs.filter((t) => t.id !== tabId);
      if (!filteredTabs[0]) return tabs;

      setSelectedTabId(filteredTabs[0].id);
      return filteredTabs;
    });
  }, []);

  const selectedTab: Tab = useMemo(() => {
    const tab = tabs.find((tab) => tab.id === selectedTabId);

    if (!tab) {
      throw new Error("Selected tab not found");
    }

    return tab;
  }, [tabs, selectedTabId]);

  useEffect(() => {
    const {
      manager: { getTask, postTaskResult },
    } = window as unknown as {
      manager: {
        getTask: () => Promise<{
          id: string;
          action: string;
          args: Record<string, unknown>;
        } | null>;
        postTaskResult: (id: string, result: unknown) => Promise<void>;
      };
    };

    const interval = setInterval(async () => {
      const task = await getTask();
      if (!task) return;
      console.log("Received task:", task);
      if (task) {
        if (task.action === "navigate") {
          const { tabId, url } = task.args as { tabId: string; url: string };
          if (!tabId || !url) return;

          const tabToUpdate = tabs.find((t) => t.id === tabId);
          if (tabToUpdate) {
            tabToUpdate.url = url;
            setTabs([...tabs]);
            setSelectedTabId(tabToUpdate.id);
            return postTaskResult(task.id, { success: true });
          }
          const newTab = createTab(tabId);
          newTab.url = url;
          setTabs((prevTabs) => [...prevTabs, newTab]);
          setSelectedTabId(newTab.id);
          postTaskResult(task.id, { success: true });
        }

        if (task.action === "tabs") {
          postTaskResult(
            task.id,
            tabs.map((tab) => ({
              id: tab.id,
              title: tab.title,
              url: tab.url,
            })),
          );
        }

        if (task.action === "javascript") {
          const { tabId, code } = task.args as { tabId: string; code: string };
          if (!tabId || !code) return;
          const tabToUpdate = tabs.find((t) => t.id === tabId);
          if (tabToUpdate && tabToUpdate.webview) {
            const result = await tabToUpdate.webview.executeJavaScript(code);
            postTaskResult(task.id, { success: true, result });
          }
        }
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [tabs]);

  return {
    tabs,
    setTabs,
    selectedTab,
    setSelectedTabId,
    refresh,
    addTab,
    deleteTab,
  };
};

export default useTabs;
