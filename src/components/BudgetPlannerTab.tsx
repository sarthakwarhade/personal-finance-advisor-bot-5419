import React, { useState } from 'react';
import { 
  Sparkles, 
  CheckCircle2, 
  AlertTriangle, 
  ArrowRight, 
  RotateCcw, 
  Sliders, 
  TrendingDown, 
  Info,
  CalendarCheck
} from 'lucide-react';
import { UserProfile, IncomeEntry, ExpenseEntry, FinancialAnalysis } from '../types/finance';
import { calculateTotals, formatMoney, CATEGORY_COLORS } from '../utils/financeCalculations';

interface BudgetPlannerTabProps {
  profile: UserProfile;
  incomes: IncomeEntry[];
  expenses: ExpenseEntry[];
  analysis: FinancialAnalysis | null;
  currency: string;
  onRefreshAnalysis: () => void;
  isAnalyzing: boolean;
}

export const BudgetPlannerTab: React.FC<BudgetPlannerTabProps> = ({
  profile,
  incomes,
  expenses,
  analysis,
  currency,
  onRefreshAnalysis,
  isAnalyzing,
}) => {
  const { totalIncome, totalExpenses, netSavings, savingsRate, categoryTotals } = calculateTotals(incomes, expenses);

  // Recommended budget items: fallback to standard 50/30/20 proportions if analysis is pending
  const recommendedItems = analysis?.recommendedBudget || [
    { category: 'Housing & Utilities', recommendedPct: 30, amount: Math.round(totalIncome * 0.3) },
    { category: 'Groceries', recommendedPct: 15, amount: Math.round(totalIncome * 0.15) },
    { category: 'Transportation', recommendedPct: 10, amount: Math.round(totalIncome * 0.1) },
    { category: 'Dining Out & Leisure', recommendedPct: 15, amount: Math.round(totalIncome * 0.15) },
    { category: 'Savings & Emergency Reserve', recommendedPct: 20, amount: Math.round(totalIncome * 0.2) },
    { category: 'Other & Healthcare', recommendedPct: 10, amount: Math.round(totalIncome * 0.1) },
  ];

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              Personalized AI Budget Plan
            </h1>
            <span className="text-xs font-semibold px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-100">
              {profile.persona} Model
            </span>
          </div>
          <p className="text-xs text-slate-500 max-w-2xl leading-relaxed">
            AI-generated category allocations, automated overspending detection, and structured monthly saving recommendations.
          </p>
        </div>

        <button
          onClick={onRefreshAnalysis}
          disabled={isAnalyzing}
          className="flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-sm transition-all disabled:opacity-50 shrink-0"
        >
          <Sparkles className={`w-4 h-4 ${isAnalyzing ? 'animate-spin' : ''}`} />
          {isAnalyzing ? 'Recalculating Plan...' : 'Regenerate Budget with AI'}
        </button>
      </div>

      {/* Recommended vs Actual Category Budget Comparison */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-6">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Category Budget Limits & Spending Variance
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Compare actual logged spending against the personalized AI recommended allocation
          </p>
        </div>

        <div className="space-y-5">
          {categoryTotals.map((item) => {
            // Find recommended match or compute benchmark
            const recMatch = recommendedItems.find(r => r.category.toLowerCase().includes(item.category.toLowerCase()) || item.category.toLowerCase().includes(r.category.toLowerCase()));
            const recAmount = recMatch ? recMatch.amount : Math.round(totalIncome * 0.1);
            const variance = item.amount - recAmount;
            const isOver = variance > 20;
            const colorInfo = CATEGORY_COLORS[item.category] || CATEGORY_COLORS['Other'];

            const spendPctOfRec = recAmount > 0 ? Math.round((item.amount / recAmount) * 100) : 100;

            return (
              <div key={item.category} className="p-4 rounded-xl border border-slate-100 bg-slate-50/50 space-y-2.5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className={`w-3 h-3 rounded-full ${colorInfo.bar}`} />
                    <span className="text-sm font-bold text-slate-800">{item.category}</span>
                    <span className="text-xs text-slate-500">
                      ({totalIncome > 0 ? Math.round((item.amount / totalIncome) * 100) : 0}% of net income)
                    </span>
                  </div>

                  <div className="flex items-center gap-4 text-xs">
                    <div>
                      <span className="text-slate-500">Actual: </span>
                      <strong className="text-slate-900">{formatMoney(item.amount, currency)}</strong>
                    </div>
                    <span aria-hidden="true" className="text-slate-300">|</span>
                    <div>
                      <span className="text-slate-500">AI Target Cap: </span>
                      <strong className="text-indigo-600">{formatMoney(recAmount, currency)}</strong>
                    </div>
                    <span aria-hidden="true" className="text-slate-300">|</span>
                    <div className={isOver ? 'text-rose-600 font-semibold' : 'text-emerald-600 font-semibold'}>
                      {isOver ? `+${formatMoney(variance, currency)} Over` : `-${formatMoney(Math.abs(variance), currency)} Under`}
                    </div>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="w-full bg-slate-200 rounded-full h-2.5 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      isOver ? 'bg-rose-500' : 'bg-emerald-500'
                    }`}
                    style={{ width: `${Math.min(100, spendPctOfRec)}%` }}
                  />
                </div>

                {recMatch?.rationale && (
                  <p className="text-[11px] text-slate-500 italic">
                    AI Guidance: {recMatch.rationale}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Actionable Saving Recommendations & Next Month Milestones */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Saving Suggestions */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900">Tailored Actionable Saving Strategies</h2>
              <p className="text-xs text-slate-500">Prioritized tactical reductions</p>
            </div>
          </div>

          <div className="space-y-3">
            {(analysis?.actionableSuggestions || [
              'Establish a weekly restaurant and food delivery cap to capture an immediate $150-$200 monthly buffer.',
              'Automate paycheck split: transfer 15-20% immediately to a high-yield savings vault on income deposit.',
              'Conduct an active audit of recurring software, mobile add-ons, and streaming passes.',
            ]).map((step, idx) => (
              <div key={idx} className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 flex items-start gap-3">
                <span className="w-5 h-5 rounded-full bg-indigo-100 text-indigo-700 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                  {idx + 1}
                </span>
                <p className="text-xs text-slate-700 leading-relaxed font-medium">
                  {step}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Next Month Goals & Emergency Fund Runway */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <CalendarCheck className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900">Next Month Budget Goals</h2>
              <p className="text-xs text-slate-500">Action items for the upcoming cycle</p>
            </div>
          </div>

          <div className="space-y-3">
            {(analysis?.nextMonthGoals || [
              'Keep dining out expenditure below 10% of total monthly income.',
              `Deposit minimum ${formatMoney(Math.max(200, Math.round(totalIncome * 0.15)), currency)} into primary savings goal.`,
              'Track all mid-week micro-expenses (coffee, snacks, rideshares) within 24 hours.',
            ]).map((goal, idx) => (
              <div key={idx} className="p-3.5 rounded-xl bg-indigo-50/50 border border-indigo-100 flex items-start gap-3">
                <CheckCircle2 className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                <p className="text-xs text-slate-800 leading-relaxed font-semibold">
                  {goal}
                </p>
              </div>
            ))}
          </div>

          {/* Emergency Fund Analysis Card */}
          <div className="mt-4 p-4 rounded-xl bg-slate-900 text-white space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-indigo-300 uppercase tracking-wider">
                Emergency Runway Recommendation
              </span>
              <span className="text-xs font-bold text-emerald-400">
                {analysis?.emergencyRunwayMonths || (profile.persona === 'Freelancer' ? 6 : 4)} Months Burn
              </span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Based on your monthly essential spending burn rate, a dedicated cash buffer of{' '}
              <strong className="text-white">
                {formatMoney(
                  Math.round(
                    (expenses.filter(e => e.type === 'essential').reduce((s, e) => s + e.amount, 0) || totalExpenses * 0.6) *
                      (analysis?.emergencyRunwayMonths || (profile.persona === 'Freelancer' ? 6 : 4))
                  ),
                  currency
                )}
              </strong>{' '}
              is recommended for financial peace of mind.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
