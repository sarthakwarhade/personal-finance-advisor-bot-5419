import React from 'react';
import { 
  Bot, 
  RotateCcw, 
  Plus, 
  Wallet, 
  ArrowLeftRight, 
  PieChart, 
  MessageSquare, 
  FileText,
  ChevronDown
} from 'lucide-react';
import { SCENARIO_PRESETS, ScenarioPreset } from '../data/scenarios';
import { UserProfile } from '../types/finance';

export type ActiveTab = 'dashboard' | 'transactions' | 'budget' | 'chat' | 'reports';

interface NavbarProps {
  currentScenario: ScenarioPreset;
  onSelectScenario: (scenario: ScenarioPreset) => void;
  onResetScenario: () => void;
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  currency: string;
  onCurrencyChange: (c: string) => void;
  onOpenAddModal: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentScenario,
  onSelectScenario,
  onResetScenario,
  activeTab,
  onTabChange,
  currency,
  onCurrencyChange,
  onOpenAddModal,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Header Bar */}
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Logo & App Brand */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-600 to-indigo-800 text-white flex items-center justify-center shadow-sm shadow-indigo-200">
              <Bot className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-base font-bold text-slate-900 tracking-tight">
                  Personal Finance Advisor
                </span>
                <span className="text-[11px] font-medium text-indigo-700 bg-indigo-50 border border-indigo-100 rounded px-1.5 py-0.5">
                  AI Planning Bot
                </span>
              </div>
              <p className="text-xs text-slate-500 hidden sm:block">
                Intelligent budget generation & automated cash-flow insights
              </p>
            </div>
          </div>

          {/* Persona Quick-Switcher & Controls */}
          <div className="flex items-center gap-2.5">
            {/* Scenario Dropdown */}
            <div className="relative group">
              <div className="flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200/80 px-3 py-1.5 rounded-xl border border-slate-200/70 transition-colors cursor-pointer">
                <span className="text-[11px] font-medium text-slate-500 uppercase tracking-wider hidden md:inline">
                  Scenario:
                </span>
                <select
                  value={currentScenario.id}
                  onChange={(e) => {
                    const found = SCENARIO_PRESETS.find((s) => s.id === e.target.value);
                    if (found) onSelectScenario(found);
                  }}
                  className="bg-transparent text-xs font-semibold text-slate-800 focus:outline-none cursor-pointer pr-1"
                >
                  {SCENARIO_PRESETS.map((preset) => (
                    <option key={preset.id} value={preset.id}>
                      {preset.title} ({preset.profile.name})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Currency Selector */}
            <select
              value={currency}
              onChange={(e) => onCurrencyChange(e.target.value)}
              className="bg-slate-100 border border-slate-200/70 rounded-xl px-2.5 py-1.5 text-xs font-semibold text-slate-800 focus:outline-none cursor-pointer"
              title="Select Currency"
            >
              <option value="$">USD ($)</option>
              <option value="€">EUR (€)</option>
              <option value="£">GBP (£)</option>
              <option value="C$">CAD ($)</option>
              <option value="A$">AUD ($)</option>
              <option value="₹">INR (₹)</option>
            </select>

            {/* Reset to Scenario Defaults */}
            <button
              onClick={onResetScenario}
              title="Reset current scenario data to default template"
              className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-xl border border-slate-200/70 transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
            </button>

            {/* Quick Add Transaction Button */}
            <button
              onClick={onOpenAddModal}
              className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 active:scale-98 rounded-xl shadow-sm transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Record / Log</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs (Zero-pill, clean segmented bar) */}
        <div className="flex items-center space-x-1 overflow-x-auto py-2 border-t border-slate-100 scrollbar-none">
          <button
            onClick={() => onTabChange('dashboard')}
            className={`flex items-center gap-2 px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors shrink-0 ${
              activeTab === 'dashboard'
                ? 'bg-slate-900 text-white'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Wallet className="w-4 h-4" />
            Overview
          </button>

          <button
            onClick={() => onTabChange('transactions')}
            className={`flex items-center gap-2 px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors shrink-0 ${
              activeTab === 'transactions'
                ? 'bg-slate-900 text-white'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <ArrowLeftRight className="w-4 h-4" />
            Incomes & Expenses
          </button>

          <button
            onClick={() => onTabChange('budget')}
            className={`flex items-center gap-2 px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors shrink-0 ${
              activeTab === 'budget'
                ? 'bg-slate-900 text-white'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <PieChart className="w-4 h-4" />
            AI Budget Plan
          </button>

          <button
            onClick={() => onTabChange('chat')}
            className={`flex items-center gap-2 px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors shrink-0 ${
              activeTab === 'chat'
                ? 'bg-slate-900 text-white'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <MessageSquare className="w-4 h-4" />
            Advisor Bot Chat
          </button>

          <button
            onClick={() => onTabChange('reports')}
            className={`flex items-center gap-2 px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors shrink-0 ${
              activeTab === 'reports'
                ? 'bg-slate-900 text-white'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <FileText className="w-4 h-4" />
            Monthly Report & Goals
          </button>
        </div>
      </div>
    </header>
  );
};
