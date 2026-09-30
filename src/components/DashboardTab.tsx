import React, { useState } from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  PiggyBank, 
  ShieldCheck, 
  AlertTriangle, 
  CheckCircle2, 
  ArrowUpRight, 
  ArrowDownLeft, 
  Sparkles, 
  Sliders, 
  ChevronRight,
  Flame,
  Plus
} from 'lucide-react';
import { UserProfile, IncomeEntry, ExpenseEntry, SavingsGoal, FinancialAnalysis } from '../types/finance';
import { calculateTotals, formatMoney, CATEGORY_COLORS } from '../utils/financeCalculations';

interface DashboardTabProps {
  profile: UserProfile;
  incomes: IncomeEntry[];
  expenses: ExpenseEntry[];
  goals: SavingsGoal[];
  analysis: FinancialAnalysis | null;
  currency: string;
  onOpenAddModal: () => void;
  onNavigateToTab: (tab: any) => void;
  onRefreshAnalysis: () => void;
  isAnalyzing: boolean;
  onUpdateProfileName?: (newName: string) => void;
}

export const DashboardTab: React.FC<DashboardTabProps> = ({
  profile,
  incomes,
  expenses,
  goals,
  analysis,
  currency,
  onOpenAddModal,
  onNavigateToTab,
  onRefreshAnalysis,
  isAnalyzing,
  onUpdateProfileName,
}) => {
  const { totalIncome, totalExpenses, netSavings, savingsRate, breakdown, categoryTotals } = calculateTotals(incomes, expenses);

  const [isEditingName, setIsEditingName] = useState(false);
  const [editedName, setEditedName] = useState(profile.name);

  // What-if simulator state: discretionary cut percentage
  const [whatIfCut, setWhatIfCut] = useState(15);
  const discretionaryCutDollars = Math.round((breakdown.discretionary * whatIfCut) / 100);
  const potentialNewSavings = netSavings + discretionaryCutDollars;
  const potentialNewRate = totalIncome > 0 ? Math.round((potentialNewSavings / totalIncome) * 100) : 0;

  // Health score calculation
  const score = analysis?.healthScore ?? (savingsRate >= 20 ? 82 : savingsRate >= 10 ? 68 : savingsRate >= 0 ? 52 : 35);
  const healthLabel = analysis?.healthStatus ?? (score >= 80 ? 'Excellent' : score >= 65 ? 'Good' : score >= 45 ? 'Fair' : 'Needs Attention');

  const handleSaveName = () => {
    if (editedName.trim() && onUpdateProfileName) {
      onUpdateProfileName(editedName.trim());
    }
    setIsEditingName(false);
  };

  return (
    <div className="space-y-6">
      {/* Welcome & Scenario Header */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5 mb-1">
            {isEditingName ? (
              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  value={editedName}
                  onChange={(e) => setEditedName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleSaveName();
                    if (e.key === 'Escape') setIsEditingName(false);
                  }}
                  autoFocus
                  className="text-lg font-bold text-slate-900 border border-indigo-400 rounded-lg px-2.5 py-0.5 bg-indigo-50/40 focus:outline-none"
                />
                <button
                  onClick={handleSaveName}
                  className="px-2.5 py-1 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm"
                >
                  Save
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold text-slate-900 tracking-tight">
                  {profile.name}
                </h1>
                <button
                  onClick={() => {
                    setEditedName(profile.name);
                    setIsEditingName(true);
                  }}
                  title="Edit user profile name"
                  className="text-xs text-slate-400 hover:text-indigo-600 transition-colors"
                >
                  ✎
                </button>
              </div>
            )}
            <span className="text-xs font-semibold px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-100">
              {profile.persona}
            </span>
          </div>
          <p className="text-xs text-slate-500 max-w-2xl leading-relaxed">
            {profile.description}
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={onRefreshAnalysis}
            disabled={isAnalyzing}
            className="flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-xl border border-indigo-200/60 transition-colors disabled:opacity-50"
          >
            <Sparkles className={`w-3.5 h-3.5 ${isAnalyzing ? 'animate-spin' : ''}`} />
            {isAnalyzing ? 'Analyzing Finances...' : 'Refresh AI Analysis'}
          </button>
          <button
            onClick={onOpenAddModal}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-xl shadow-sm transition-all"
          >
            <Plus className="w-3.5 h-3.5" />
            Log Entry
          </button>
        </div>
      </div>

      {/* 4 Core Financial Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Income */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm hover:border-slate-300 transition-all">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Monthly Income</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-slate-900 tracking-tight">
            {formatMoney(totalIncome, currency)}
          </div>
          <div className="mt-2 flex items-center gap-1.5 text-xs text-slate-500">
            <span>{incomes.length} inflow {incomes.length === 1 ? 'source' : 'sources'}</span>
            <span aria-hidden="true">·</span>
            <span className="text-emerald-600 font-medium">100% active</span>
          </div>
        </div>

        {/* Total Expenses */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm hover:border-slate-300 transition-all">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Expenses</span>
            <div className="w-8 h-8 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center">
              <TrendingDown className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-slate-900 tracking-tight">
            {formatMoney(totalExpenses, currency)}
          </div>
          <div className="mt-2 flex items-center gap-1.5 text-xs text-slate-500">
            <span>{totalIncome > 0 ? `${Math.round((totalExpenses / totalIncome) * 100)}% of income` : 'No income logged'}</span>
            <span aria-hidden="true">·</span>
            <span>{expenses.length} tracked</span>
          </div>
        </div>

        {/* Net Monthly Savings */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm hover:border-slate-300 transition-all">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Monthly Net Savings</span>
            <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <PiggyBank className="w-4 h-4" />
            </div>
          </div>
          <div className={`text-2xl font-bold tracking-tight ${netSavings >= 0 ? 'text-indigo-600' : 'text-rose-600'}`}>
            {formatMoney(netSavings, currency)}
          </div>
          <div className="mt-2 flex items-center gap-1.5 text-xs text-slate-500">
            <span className={`font-semibold ${netSavings >= 0 ? 'text-indigo-700' : 'text-rose-700'}`}>
              {savingsRate}% savings rate
            </span>
            <span aria-hidden="true">·</span>
            <span>Target: 20%</span>
          </div>
        </div>

        {/* AI Financial Health Score */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm hover:border-slate-300 transition-all">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">AI Health Score</span>
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
              score >= 75 ? 'bg-emerald-50 text-emerald-600' : score >= 55 ? 'bg-amber-50 text-amber-600' : 'bg-rose-50 text-rose-600'
            }`}>
              <ShieldCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <div className="text-2xl font-bold text-slate-900 tracking-tight">
              {score}<span className="text-sm font-normal text-slate-400">/100</span>
            </div>
            <span className={`text-xs font-semibold ${
              score >= 75 ? 'text-emerald-700' : score >= 55 ? 'text-amber-700' : 'text-rose-700'
            }`}>
              {healthLabel}
            </span>
          </div>
          {/* Visual Mini Progress Bar */}
          <div className="mt-3 w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
            <div 
              className={`h-full rounded-full transition-all duration-500 ${
                score >= 75 ? 'bg-emerald-500' : score >= 55 ? 'bg-amber-500' : 'bg-rose-500'
              }`}
              style={{ width: `${Math.min(100, Math.max(5, score))}%` }}
            />
          </div>
        </div>
      </div>

      {/* AI Financial Insights & Overspending Alerts Banner */}
      {analysis && (
        <div className="bg-gradient-to-r from-indigo-50/90 via-slate-50 to-white rounded-2xl p-5 border border-indigo-100/80 shadow-sm">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0 shadow-sm">
              <Sparkles className="w-4 h-4" />
            </div>
            <div className="space-y-2 flex-1">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900">
                  AI Financial Analysis & Executive Brief
                </h3>
                <span className="text-[11px] font-medium text-slate-500">
                  Updated in real-time
                </span>
              </div>
              <p className="text-xs text-slate-700 leading-relaxed">
                {analysis.summary}
              </p>

              {/* Overspending Alerts */}
              {analysis.overspendingAlerts && analysis.overspendingAlerts.length > 0 && (
                <div className="pt-2">
                  <div className="text-[11px] font-semibold text-rose-700 flex items-center gap-1.5 mb-1.5">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    Overspending Detection & Friction Areas:
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    {analysis.overspendingAlerts.map((alert, idx) => (
                      <div key={idx} className="bg-white/80 border border-rose-100 rounded-xl p-2.5 text-xs text-slate-700 flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-rose-500 mt-1.5 shrink-0" />
                        <span>{alert}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Middle Grid: 50/30/20 Visual Breakdown + Category Spending */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 50/30/20 Rule & Needs vs Wants */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-slate-900">50/30/20 Budget Rule</h2>
              <p className="text-xs text-slate-500">Needs vs Wants vs Future Savings</p>
            </div>
            <button
              onClick={() => onNavigateToTab('budget')}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 flex items-center gap-0.5"
            >
              Plan <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Stacked Bar for visual proportion */}
          <div className="space-y-1.5">
            <div className="w-full h-4 rounded-xl overflow-hidden flex bg-slate-100">
              <div 
                className="bg-indigo-600 transition-all duration-500" 
                style={{ width: `${Math.min(100, breakdown.essentialPct)}%` }}
                title={`Essential Needs: ${breakdown.essentialPct}%`}
              />
              <div 
                className="bg-purple-500 transition-all duration-500" 
                style={{ width: `${Math.min(100 - breakdown.essentialPct, breakdown.discretionaryPct)}%` }}
                title={`Discretionary Wants: ${breakdown.discretionaryPct}%`}
              />
              <div 
                className="bg-emerald-500 transition-all duration-500" 
                style={{ width: `${Math.max(0, 100 - breakdown.essentialPct - breakdown.discretionaryPct)}%` }}
                title={`Savings: ${breakdown.savingsPct}%`}
              />
            </div>
            <div className="flex justify-between text-[11px] text-slate-400">
              <span>0%</span>
              <span>Needs (50%)</span>
              <span>Wants (30%)</span>
              <span>Save (20%)</span>
            </div>
          </div>

          {/* Three Allocation Cards */}
          <div className="space-y-3">
            {/* Needs */}
            <div className="flex items-center justify-between p-3 rounded-xl bg-indigo-50/50 border border-indigo-100">
              <div>
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-indigo-600" />
                  <span className="text-xs font-semibold text-slate-900">Essential Needs</span>
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">Housing, utilities, groceries, transit</div>
              </div>
              <div className="text-right">
                <div className="text-xs font-bold text-slate-900">{formatMoney(breakdown.essential, currency)}</div>
                <div className={`text-[11px] font-semibold ${breakdown.essentialPct > 55 ? 'text-amber-600' : 'text-slate-500'}`}>
                  {breakdown.essentialPct}% (Target: 50%)
                </div>
              </div>
            </div>

            {/* Wants */}
            <div className="flex items-center justify-between p-3 rounded-xl bg-purple-50/50 border border-purple-100">
              <div>
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-purple-500" />
                  <span className="text-xs font-semibold text-slate-900">Discretionary Wants</span>
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">Dining, entertainment, shopping</div>
              </div>
              <div className="text-right">
                <div className="text-xs font-bold text-slate-900">{formatMoney(breakdown.discretionary, currency)}</div>
                <div className={`text-[11px] font-semibold ${breakdown.discretionaryPct > 30 ? 'text-rose-600' : 'text-slate-500'}`}>
                  {breakdown.discretionaryPct}% (Target: 30%)
                </div>
              </div>
            </div>

            {/* Savings */}
            <div className="flex items-center justify-between p-3 rounded-xl bg-emerald-50/50 border border-emerald-100">
              <div>
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                  <span className="text-xs font-semibold text-slate-900">Savings & Debt Payoff</span>
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">Emergency buffer, investments, goals</div>
              </div>
              <div className="text-right">
                <div className="text-xs font-bold text-slate-900">{formatMoney(breakdown.savings, currency)}</div>
                <div className={`text-[11px] font-semibold ${breakdown.savingsPct >= 20 ? 'text-emerald-600' : 'text-slate-500'}`}>
                  {breakdown.savingsPct}% (Target: 20%)
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Category Spending Breakdown List */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Monthly Spending by Category</h2>
              <p className="text-xs text-slate-500">Sorted by largest cash outflows</p>
            </div>
            <button
              onClick={() => onNavigateToTab('transactions')}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 flex items-center gap-0.5"
            >
              View Transactions <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3.5">
            {categoryTotals.slice(0, 6).map((item) => {
              const colorInfo = CATEGORY_COLORS[item.category] || CATEGORY_COLORS['Other'];
              const pctOfExpenses = totalExpenses > 0 ? Math.round((item.amount / totalExpenses) * 100) : 0;
              return (
                <div key={item.category} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className={`w-2 h-2 rounded-full ${colorInfo.bar}`} />
                      <span className="font-semibold text-slate-800">{item.category}</span>
                      <span className="text-slate-400">·</span>
                      <span className="text-slate-500">{pctOfExpenses}% of total spend</span>
                    </div>
                    <div className="font-bold text-slate-900">
                      {formatMoney(item.amount, currency)}
                    </div>
                  </div>

                  <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${colorInfo.bar} transition-all duration-500`}
                      style={{ width: `${Math.min(100, pctOfExpenses)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Quick What-If Discretionary Reducer Simulator */}
          <div className="mt-6 pt-5 border-t border-slate-100 bg-slate-50 -mx-6 -mb-6 p-6 rounded-b-2xl">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Sliders className="w-4 h-4 text-indigo-600" />
                <span className="text-xs font-bold text-slate-900">What-If Spending Reducer</span>
              </div>
              <span className="text-xs font-semibold text-indigo-700 bg-indigo-100/60 px-2 py-0.5 rounded">
                Trim Discretionary by {whatIfCut}%
              </span>
            </div>

            <p className="text-xs text-slate-600 mb-3">
              Adjust the slider to simulate cutting non-essential spending (dining out, streaming, personal shopping):
            </p>

            <input
              type="range"
              min="0"
              max="50"
              step="5"
              value={whatIfCut}
              onChange={(e) => setWhatIfCut(Number(e.target.value))}
              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600 mb-3"
            />

            <div className="grid grid-cols-3 gap-3 text-center bg-white p-3 rounded-xl border border-slate-200">
              <div>
                <div className="text-[11px] text-slate-500">Monthly Cash Saved</div>
                <div className="text-sm font-bold text-emerald-600">+{formatMoney(discretionaryCutDollars, currency)}</div>
              </div>
              <div>
                <div className="text-[11px] text-slate-500">Annual Surplus</div>
                <div className="text-sm font-bold text-indigo-600">+{formatMoney(discretionaryCutDollars * 12, currency)}</div>
              </div>
              <div>
                <div className="text-[11px] text-slate-500">New Savings Rate</div>
                <div className="text-sm font-bold text-slate-900">{potentialNewRate}%</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Grid: Savings Goals & Actionable AI Suggestions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Savings Goals Snapshot */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Target Savings Progress</h2>
              <p className="text-xs text-slate-500">Emergency fund & goal milestones</p>
            </div>
            <button
              onClick={() => onNavigateToTab('reports')}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 flex items-center gap-0.5"
            >
              All Goals <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-4">
            {goals.map((g) => {
              const pct = Math.min(100, Math.round((g.currentAmount / g.targetAmount) * 100));
              return (
                <div key={g.id} className="p-3.5 rounded-xl border border-slate-100 bg-slate-50/50 space-y-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-xs font-bold text-slate-900">{g.name}</div>
                      <div className="text-[11px] text-slate-500">Target date: {g.targetDate}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs font-bold text-slate-900">
                        {formatMoney(g.currentAmount, currency)} <span className="font-normal text-slate-400">/ {formatMoney(g.targetAmount, currency)}</span>
                      </div>
                      <div className="text-[11px] font-semibold text-indigo-600">{pct}% funded</div>
                    </div>
                  </div>

                  <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
                    <div 
                      className="bg-indigo-600 h-full rounded-full transition-all duration-500" 
                      style={{ width: `${pct}%` }} 
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Actionable AI Saving Recommendations */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Flame className="w-4 h-4 text-amber-500" />
              <div>
                <h2 className="text-sm font-bold text-slate-900">Actionable Saving Recommendations</h2>
                <p className="text-xs text-slate-500">Concrete steps tailored to your profile</p>
              </div>
            </div>
            <button
              onClick={() => onNavigateToTab('chat')}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 flex items-center gap-0.5"
            >
              Ask Advisor <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3">
            {(analysis?.actionableSuggestions || [
              'Cap weekend restaurant dining and bar visits to increase monthly surplus by 15-20%.',
              'Set up an automated transfer on payday so your emergency fund is funded before discretionary spending.',
              'Audit recurring software and digital subscriptions to eliminate duplicate or dormant services.',
            ]).map((suggestion, index) => (
              <div key={index} className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <p className="text-xs text-slate-700 leading-relaxed font-medium">
                  {suggestion}
                </p>
              </div>
            ))}
          </div>

          <div className="pt-2">
            <button
              onClick={() => onNavigateToTab('chat')}
              className="w-full py-2.5 text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-xl border border-indigo-200/60 transition-colors flex items-center justify-center gap-2"
            >
              <span>Chat with Advisor Bot about these recommendations</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
