"use client";

import { useState } from "react";
import { SettingsHeader } from "@/components/features/settings/settings-header";
import { SettingsTabs } from "@/components/features/settings/settings-tabs";
import { StudySettingsTab } from "@/components/features/settings/study-settings-tab";
import { AccountSettingsTab } from "@/components/features/settings/account-settings-tab";
import { SubjectsView } from "@/components/features/subjects/subjects-view";
import type { Tab } from "@/types/settings.types";
import { useRef } from "react";
import { useSettingsAnimations } from "@/hooks/use-settings-animations";

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<Tab>("study");
  const rootRef = useRef<HTMLDivElement>(null);
  
  useSettingsAnimations(rootRef);

  return (
    <main ref={rootRef} className="min-h-screen bg-background-alt px-5 py-10 text-text-strong sm:px-8">
      <div className="mx-auto max-w-5xl space-y-9">
        <div data-settings-header>
          <SettingsHeader />
        </div>

        <div data-settings-tabs>
          <SettingsTabs activeTab={activeTab} onTabChange={setActiveTab} />
        </div>

        <div data-settings-content className="max-w-4xl">
          {activeTab === "study" && <StudySettingsTab />}
          {activeTab === "subjects" && <SubjectsView />}
          {activeTab === "account" && <AccountSettingsTab />}
        </div>

        <footer className="border-t border-border-subtle pt-5 text-center text-xs text-muted-strong">
          StudyFlow · Seu planejamento, no seu ritmo.
        </footer>
      </div>
    </main>
  );
}