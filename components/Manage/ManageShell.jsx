"use client";

import { useEffect, useRef, useState } from "react";
import apiClient from "@/lib/AxiosClient";
import { useSearchParams } from "next/navigation";
import PageHeader from "../Layout/PageHeader";
import AccountMenu from "./AccountMenu";
import BlogsTab from "./BlogsTab";
import InboxTab from "./InboxTab";
import ResourceList from "./ResourceList";
import RefreshSiteMenu from "./RefreshSiteMenu";
import ResumeTab from "./ResumeTab";
import SettingsTab from "./SettingsTab";

const TABS = [
  { id: "projects", label: "Projects" },
  { id: "experience", label: "Experience" },
  { id: "education", label: "Education" },
  { id: "skills", label: "Skills" },
  { id: "blogs", label: "Blogs" },
  { id: "resume", label: "Résumé" },
  { id: "inbox", label: "Inbox" },
  { id: "settings", label: "Settings" },
];

// One page with a tab per content type. The active tab lives in ?tab=, so a
// reload, a deep link and the back button all land on the same tab.
const ManageShell = ({ user, content }) => {
  const searchParams = useSearchParams();
  const tabRefs = useRef({});

  // Unread messages, for the Inbox tab's badge. null until known; a failed
  // count just leaves the tab without one.
  const [unread, setUnread] = useState(null);
  useEffect(() => {
    let current = true;
    apiClient
      .get("/manage/inbox/unread")
      .then(({ data }) => current && setUnread(data.unread))
      .catch((error) =>
        console.error("Error counting unread messages:", error),
      );
    return () => {
      current = false;
    };
  }, []);

  // The Stack tab merged into Skills; old links still land there.
  const requested =
    searchParams.get("tab") === "stack" ? "skills" : searchParams.get("tab");
  const activeTab = TABS.some((tab) => tab.id === requested)
    ? requested
    : TABS[0].id;

  const selectTab = (id) => {
    if (id === activeTab) return;
    // Next keeps useSearchParams in step with pushState, without a server
    // round trip for what is only a change of panel.
    const params = new URLSearchParams(searchParams.toString());
    params.set("tab", id);
    window.history.pushState(null, "", `?${params.toString()}`);
  };

  const moveTo = (id) => {
    selectTab(id);
    const tab = tabRefs.current[id];
    tab?.focus();
    tab?.scrollIntoView({ block: "nearest", inline: "nearest" });
  };

  const handleKeyDown = (event) => {
    const index = TABS.findIndex((tab) => tab.id === activeTab);
    const targets = {
      ArrowRight: TABS[(index + 1) % TABS.length],
      ArrowLeft: TABS[(index - 1 + TABS.length) % TABS.length],
      Home: TABS[0],
      End: TABS[TABS.length - 1],
    };
    const target = targets[event.key];
    if (!target) return;
    event.preventDefault();
    moveTo(target.id);
  };

  return (
    <div className="container-page py-section">
      <div className="relative">
        {/* The padding keeps the title clear of the account menu. */}
        <PageHeader
          title="Manage portfolio"
          subtitle="Everything visitors see, in one place"
          className="mb-0! pr-20"
        />
        <div className="absolute top-0 right-0">
          <AccountMenu user={user} />
        </div>
      </div>

      {/* The tabs scroll on their own; the refresh control stays put. */}
      <div className="rule-full mb-8 flex items-center gap-3 py-3">
        <div
          role="tablist"
          aria-label="Content types"
          onKeyDown={handleKeyDown}
          className="flex min-w-0 flex-1 gap-1 overflow-x-auto [scrollbar-width:none]"
        >
          {TABS.map((tab) => {
            const selected = tab.id === activeTab;
            return (
              <button
                key={tab.id}
                ref={(node) => {
                  tabRefs.current[tab.id] = node;
                }}
                type="button"
                role="tab"
                id={`manage-tab-${tab.id}`}
                aria-selected={selected}
                aria-controls="manage-panel"
                aria-label={
                  tab.id === "inbox" && unread > 0
                    ? `Inbox, ${unread} unread`
                    : undefined
                }
                tabIndex={selected ? 0 : -1}
                onClick={() => selectTab(tab.id)}
                className={`rounded-control focus-visible:outline-accent shrink-0 cursor-pointer px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-2 ${
                  selected
                    ? "bg-surface-raised text-text-primary"
                    : "text-text-muted hover:text-text-primary"
                }`}
              >
                {tab.label}
                {tab.id === "inbox" && unread > 0 && (
                  <span className="bg-accent text-surface ml-2 inline-flex min-w-5 items-center justify-center rounded-full px-1.5 font-mono text-xs tabular-nums">
                    {unread}
                  </span>
                )}
              </button>
            );
          })}
        </div>
        <RefreshSiteMenu />
      </div>

      <div
        role="tabpanel"
        id="manage-panel"
        aria-labelledby={`manage-tab-${activeTab}`}
        tabIndex={0}
        className="focus-visible:outline-none"
      >
        {activeTab === "projects" && (
          <ResourceList resource="projects" rows={content.projects} />
        )}
        {activeTab === "experience" && (
          <ResourceList resource="experience" rows={content.experience} />
        )}
        {activeTab === "education" && (
          <ResourceList resource="education" rows={content.education} />
        )}
        {activeTab === "skills" && (
          <div className="space-y-10">
            <ResourceList
              resource="skills"
              rows={content.skills}
              heading="Skills"
              note="Grouped as on the homepage. A skill with a logo gets its own row; the rest are listed after the rows."
            />
            <ResourceList
              resource="soft-skills"
              rows={content["soft-skills"]}
              heading="How I work"
              note="Short phrases, shown on one line under the skills."
            />
          </div>
        )}
        {activeTab === "blogs" && (
          <BlogsTab rows={content.blogs} author={user.name} />
        )}
        {activeTab === "resume" && (
          <ResumeTab
            resume={content.resume.latest ?? null}
            html={content.resume.html ?? null}
            failed={Boolean(content.resume.failed)}
          />
        )}
        {activeTab === "inbox" && <InboxTab onUnreadChange={setUnread} />}
        {activeTab === "settings" && (
          <SettingsTab festivity={content.festivity} />
        )}
      </div>
    </div>
  );
};

export default ManageShell;
