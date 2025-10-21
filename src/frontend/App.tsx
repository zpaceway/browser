import { IoMdArrowBack, IoMdArrowForward } from "react-icons/io";
import { IoReloadOutline } from "react-icons/io5";
import { TbWorld } from "react-icons/tb";
import { GiHamburgerMenu } from "react-icons/gi";
import { FaPlus } from "react-icons/fa";
import { MdClose } from "react-icons/md";
import useTabs from "./hooks/useTabs";
import React, { useRef } from "react";
import WebView from "./components/WebView";
import useToggle from "./hooks/useToggle";

const App = () => {
  const urlInputRef = useRef<HTMLInputElement>(null);
  const [rightMenuOpened, toggleRightMenu] = useToggle(true);
  const { tabs, addTab, refresh, selectedTab, setSelectedTabId, deleteTab } =
    useTabs();

  return (
    <div className="fixed inset-0 flex h-full w-full flex-col bg-zinc-900">
      <div className="flex w-full shrink-0 items-center bg-zinc-900 py-1.5 text-white">
        <div className="flex w-60 shrink-0 gap-4 px-4 text-lg">
          <GiHamburgerMenu onClick={toggleRightMenu} />
          <IoMdArrowBack onClick={() => selectedTab.webview?.goBack()} />
          <IoMdArrowForward onClick={() => selectedTab.webview?.goForward()} />
          <IoReloadOutline onClick={() => selectedTab.webview?.reload()} />
        </div>
        <input
          ref={urlInputRef}
          key={selectedTab.url}
          type="text"
          className="mr-2 h-10 w-full rounded border border-zinc-600/50 bg-zinc-950/50 px-4 py-1 text-xs outline-none"
          defaultValue={selectedTab.url}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              let newUrl = (e.target as HTMLInputElement).value;
              if (
                !newUrl.startsWith("http://") &&
                !newUrl.startsWith("https://")
              ) {
                newUrl = "http://" + newUrl;
              }
              selectedTab.webview?.loadURL(newUrl);
            }
          }}
        />
      </div>
      <div className="flex h-full w-full gap-2 overflow-hidden pl-2 text-xs">
        {rightMenuOpened && (
          <div className="flex h-full w-56 shrink-0 pb-2">
            <div className="flex h-full w-full rounded border border-zinc-600/50 bg-zinc-950/50">
              <div className="flex w-full flex-col py-1">
                <button
                  className="flex w-full cursor-pointer items-center gap-2 px-4 py-2 text-left text-white"
                  onClick={() => addTab()}
                >
                  <FaPlus />
                  New Tab
                </button>
                <div className="flex h-4 w-full flex-col bg-zinc-900"></div>
                <div className="flex flex-col overflow-auto">
                  {tabs.map((tab) => (
                    <button
                      className={`group flex w-full items-center gap-2 border-r-4 pr-3 pl-4 text-white ${
                        tab.id === selectedTab.id
                          ? "border-r-zinc-600 bg-zinc-600/20"
                          : "border-r-transparent hover:bg-zinc-600/10"
                      }`}
                      key={tab.id}
                      onClick={() => setSelectedTabId(tab.id)}
                    >
                      <TbWorld className="shrink-0" />
                      <div
                        className="w-full truncate py-2 text-left"
                        title={tab.title}
                      >
                        {tab.title}
                      </div>
                      <div
                        className="flex h-4 w-4 items-center justify-center rounded-sm bg-zinc-700 p-2 opacity-0 group-hover:opacity-100 hover:bg-zinc-600"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          deleteTab(tab.id);
                        }}
                      >
                        <MdClose className="shrink-0 text-white" />
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
        {tabs.map((tab) => (
          <div
            className={`h-full w-full bg-zinc-800 ${selectedTab.id === tab.id ? "block" : "pointer-events-none hidden"}`}
            key={tab.id}
          >
            <WebView tab={tab} onChange={refresh} />
          </div>
        ))}
      </div>
    </div>
  );
};

export default App;
