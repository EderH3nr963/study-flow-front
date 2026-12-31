import { CalendarDays, Layers3, UserRound } from "lucide-react";
import { Tab, TabOption } from "@/types/settings.types";

export const SETTINGS_TABS: TabOption[] = [
  { id: "study", label: "Plano de estudos", icon: CalendarDays },
  { id: "subjects", label: "Matérias e tópicos", icon: Layers3 },
  { id: "account", label: "Conta", icon: UserRound },
];

interface SettingsTabsProps {
  activeTab: Tab;
  onTabChange: (tab: Tab) => void;
  tabs?: TabOption[];
}

export function SettingsTabs({
  activeTab,
  onTabChange,
  tabs = SETTINGS_TABS,
}: SettingsTabsProps) {
  return (
    <nav
      className="flex gap-1 overflow-x-auto border-b border-border-subtle scrollbar-none"
      aria-label="Categorias de configurações"
    >
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const active = activeTab === tab.id;

        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onTabChange(tab.id)}
            aria-current={active ? "page" : undefined}
            className={`relative flex shrink-0 items-center gap-2 rounded-sm px-4 py-2 text-sm font-medium transition-colors duration-200 ${
              active
                ? "text-accent-orange bg-accent-orange/10"
                : "text-text-muted hover:text-text-strong"
            }`}
          >
            <Icon size={16} />
            <span className="hidden sm:inline">{tab.label}</span>

            {active && (
              <span className="absolute bottom-0 left-1/2 right-1/2 -translate-x-1/2 h-0.5 rounded-full bg-accent-orange" />
            )}
          </button>
        );
      })}
    </nav>
  );
}