import React, { useState } from 'react';
import { 
  FileText, 
  Printer, 
  Sparkles, 
  Target, 
  Plus, 
  CheckCircle2, 
  AlertTriangle, 
  TrendingUp, 
  Calendar,
  DollarSign
} from 'lucide-react';
import { UserProfile, IncomeEntry, ExpenseEntry, SavingsGoal, MonthlyReportData } from '../types/finance';
import { calculateTotals, formatMoney } from '../utils/financeCalculations';
import { generateMonthlyReport } from '../services/financeApi';

interface ReportsAndGoalsTabProps {
  profile: UserProfile;
  incomes: IncomeEntry[];
  expenses: ExpenseEntry[];
  goals: SavingsGoal[];
  currency: string;
  onOpenAddGoalModal: () => void;
  onUpdateGoalAmount: (goalId: string, addedAmount: number) => void;
}

export const ReportsAndGoalsTab: React.FC<ReportsAndGoalsTabProps> = ({
  profile,
  incomes,
  expenses,
  goals,
  currency,
  onOpenAddGoalModal,
  onUpdateGoalAmount,
}) => {
  const { totalIncome, totalExpenses, netSavings, savingsRate, categoryTotals } = calculateTotals(incomes, expenses);

  const [selectedMonth, setSelectedMonth] = useState('September 2026');
  const [report, setReport] = useState<MonthlyReportData | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  // Deposit modal state
  const [depositGoalId, setDepositGoalId] = useState<string | null>(null);
  const [depositAmount, setDepositAmount] = useState('');

  const handleGenerateReport = async () => {
    setIsGenerating(true);
    try {
      const snapshot = {
        userName: profile.name,
        persona: profile.persona,
        totalIncome,
        totalExpenses,
        netSavings,
        savingsRate,
        categoryTotals,
        goals: goals.map(g => ({ name: g.name, target: g.targetAmount, current: g.currentAmount })),
      };

      const result = await generateMonthlyReport(selectedMonth, snapshot);
      setReport(result);
    } catch (err) {
      console.error(err);
      // Local fallback report
      setReport({
        period: selectedMonth,
        executiveVerdict: `${profile.name} achieved a net savings rate of ${savingsRate}%, retaining ${formatMoney(netSavings, currency)} of ${formatMoney(totalIncome, currency)} monthly inflow.`,
        keyAchievements: [
          `Maintained steady positive cash-flow of ${formatMoney(netSavings, currency)}`,
          `Categorized and audited ${expenses.length} distinct expense transactions`,
          `Maintained active progress on ${goals.length} high-priority savings targets`,
        ],
        redFlags: [
          categoryTotals[0] ? `Top expense category "${categoryTotals[0].category}" absorbed ${categoryTotals[0].percentage}% of total income.` : 'Audit variable discretionary purchases',
          'Review impulse purchases and dining out frequency on weekends',
        ],
        forwardOutlook: `At this savings velocity, you will contribute approximately ${formatMoney(netSavings * 12, currency)} to your wealth buffer over the next 12 months.`,
        nextMonthCommitments: [
          'Automate emergency fund deposit on first day of payroll arrival',
          'Cap top discretionary spending categories by 10-15%',
          'Conduct weekly 5-minute ledger reconciliation',
        ],
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDepositSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(depositAmount);
    if (!depositGoalId || isNaN(amt) || amt <= 0) return;
    onUpdateGoalAmount(depositGoalId, amt);
    setDepositAmount('');
    setDepositGoalId(null);
  };

  return (
    <div className="space-y-8">
      {/* 1. Monthly Executive Financial Report Section */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <FileText className="w-4 h-4" />
              </div>
              <h1 className="text-base font-bold text-slate-900 tracking-tight">
                Monthly Financial Review & Summary Report
              </h1>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Structured executive review of income vs. expenses, savings achieved, and future goals
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 focus:outline-none"
            >
              <option value="September 2026">September 2026</option>
              <option value="August 2026">August 2026</option>
              <option value="July 2026">July 2026</option>
            </select>

            <button
              onClick={handleGenerateReport}
              disabled={isGenerating}
              className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 active:scale-98 rounded-xl shadow-sm transition-all disabled:opacity-50"
            >
              <Sparkles className={`w-3.5 h-3.5 ${isGenerating ? 'animate-spin' : ''}`} />
              {isGenerating ? 'Generating...' : 'Generate AI Report'}
            </button>

            {report && (
              <button
                onClick={() => window.print()}
                className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
                title="Print report"
              >
                <Printer className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Print / PDF</span>
              </button>
            )}
          </div>
        </div>

        {/* Report Content */}
        {report ? (
          <div className="space-y-6 bg-slate-50/60 p-6 rounded-2xl border border-slate-200/80">
            {/* Header info */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-200">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-wider text-indigo-600">
                  {report.period} Report
                </span>
                <h3 className="text-lg font-bold text-slate-900">{profile.name} · Financial Dossier</h3>
              </div>
              <div className="text-right">
                <span className="text-xs text-slate-500">Net Surplus Achieved: </span>
                <span className="text-sm font-bold text-emerald-600">
                  {formatMoney(netSavings, currency)} ({savingsRate}%)
                </span>
              </div>
            </div>

            {/* Verdict */}
            <div>
              <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                Executive Verdict
              </h4>
              <p className="text-sm font-semibold text-slate-900 leading-relaxed bg-white p-4 rounded-xl border border-slate-200">
                {report.executiveVerdict}
              </p>
            </div>

            {/* Inflow vs Outflow Key Figures */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="bg-white p-3.5 rounded-xl border border-slate-200">
                <div className="text-[11px] text-slate-500">Gross Monthly Inflow</div>
                <div className="text-base font-bold text-slate-900">{formatMoney(totalIncome, currency)}</div>
              </div>
              <div className="bg-white p-3.5 rounded-xl border border-slate-200">
                <div className="text-[11px] text-slate-500">Total Logged Outflows</div>
                <div className="text-base font-bold text-rose-600">{formatMoney(totalExpenses, currency)}</div>
              </div>
              <div className="bg-white p-3.5 rounded-xl border border-slate-200">
                <div className="text-[11px] text-slate-500">Net Retained Savings</div>
                <div className="text-base font-bold text-emerald-600">{formatMoney(netSavings, currency)}</div>
              </div>
            </div>

            {/* Achievements & Red Flags */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-700">
                  <CheckCircle2 className="w-4 h-4" />
                  Key Achievements & Strengths
                </div>
                <ul className="space-y-1.5">
                  {report.keyAchievements.map((item, idx) => (
                    <li key={idx} className="text-xs text-slate-700 flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-bold text-rose-700">
                  <AlertTriangle className="w-4 h-4" />
                  Overspending & Areas for Discipline
                </div>
                <ul className="space-y-1.5">
                  {report.redFlags.map((item, idx) => (
                    <li key={idx} className="text-xs text-slate-700 flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-rose-500 mt-1.5 shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Next Month Goals */}
            <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-2">
              <h4 className="text-xs font-bold text-indigo-900 uppercase tracking-wider">
                Next Month Action Commitments
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
                {report.nextMonthCommitments.map((c, i) => (
                  <div key={i} className="p-3 bg-indigo-50/50 rounded-lg border border-indigo-100 text-xs text-slate-800 font-medium">
                    <span className="text-indigo-600 font-bold block mb-1">Target #{i + 1}</span>
                    {c}
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center py-10 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
            <FileText className="w-8 h-8 text-slate-400 mx-auto mb-2" />
            <p className="text-xs font-semibold text-slate-700">No monthly review generated yet</p>
            <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1 mb-4">
              Click "Generate AI Report" to create a structured monthly assessment with achievements and next month targets.
            </p>
            <button
              onClick={handleGenerateReport}
              disabled={isGenerating}
              className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl"
            >
              Generate {selectedMonth} Report
            </button>
          </div>
        )}
      </div>

      {/* 2. Goal-Based Savings Tracker Section */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <Target className="w-4 h-4" />
              </div>
              <h2 className="text-base font-bold text-slate-900 tracking-tight">
                Goal-Based Savings & Emergency Buffer Tracker
              </h2>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Automate milestones, track funding velocity, and calculate time-to-goal
            </p>
          </div>

          <button
            onClick={onOpenAddGoalModal}
            className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 active:scale-98 rounded-xl shadow-sm transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Create New Goal</span>
          </button>
        </div>

        {/* Goals Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {goals.map((goal) => {
            const fundedPct = Math.min(100, Math.round((goal.currentAmount / goal.targetAmount) * 100));
            const remaining = Math.max(0, goal.targetAmount - goal.currentAmount);

            // Estimate months to completion based on user's current net savings rate
            const monthlyContributionEstimate = netSavings > 0 ? Math.round(netSavings / goals.length) : 0;
            const monthsToGoal = monthlyContributionEstimate > 0 ? Math.ceil(remaining / monthlyContributionEstimate) : null;

            return (
              <div
                key={goal.id}
                className="p-5 rounded-2xl border border-slate-200 bg-white hover:border-slate-300 transition-all flex flex-col justify-between space-y-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-indigo-700 bg-indigo-50 border border-indigo-100 rounded px-1.5 py-0.5">
                      {goal.category}
                    </span>
                    <span
                      className={`text-[10px] font-semibold rounded px-1.5 py-0.5 ${
                        goal.priority === 'High'
                          ? 'bg-rose-50 text-rose-700'
                          : goal.priority === 'Medium'
                          ? 'bg-amber-50 text-amber-700'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {goal.priority} Priority
                    </span>
                  </div>

                  <h3 className="text-sm font-bold text-slate-900">{goal.name}</h3>
                  {goal.notes && (
                    <p className="text-xs text-slate-500 mt-1 line-clamp-2">{goal.notes}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <div className="flex items-baseline justify-between text-xs">
                    <span className="text-slate-500">Progress:</span>
                    <span className="font-bold text-slate-900">
                      {formatMoney(goal.currentAmount, currency)}{' '}
                      <span className="text-slate-400 font-normal">
                        / {formatMoney(goal.targetAmount, currency)}
                      </span>
                    </span>
                  </div>

                  <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        fundedPct >= 100 ? 'bg-emerald-500' : 'bg-indigo-600'
                      }`}
                      style={{ width: `${fundedPct}%` }}
                    />
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1">
                    <span>{fundedPct}% funded</span>
                    <span>Target: {goal.targetDate}</span>
                  </div>

                  {remaining > 0 && monthsToGoal !== null && (
                    <div className="text-[11px] text-indigo-700 bg-indigo-50/70 p-2 rounded-lg font-medium">
                      At current savings rate: ~{monthsToGoal} {monthsToGoal === 1 ? 'month' : 'months'} to goal
                    </div>
                  )}
                </div>

                <button
                  onClick={() => setDepositGoalId(goal.id)}
                  className="w-full py-2 text-xs font-semibold text-slate-700 hover:text-slate-900 bg-slate-50 hover:bg-slate-100 rounded-xl border border-slate-200/80 transition-colors flex items-center justify-center gap-1.5"
                >
                  <DollarSign className="w-3.5 h-3.5" />
                  <span>Log Deposit</span>
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Deposit to Goal Modal */}
      {depositGoalId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full border border-slate-200 p-6 space-y-4">
            <h3 className="text-sm font-bold text-slate-900">Record Deposit to Goal</h3>
            <p className="text-xs text-slate-500">
              Add funds saved towards this milestone
            </p>
            <form onSubmit={handleDepositSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Deposit Amount ({currency})
                </label>
                <input
                  type="number"
                  step="1"
                  min="1"
                  required
                  placeholder="250"
                  value={depositAmount}
                  onChange={(e) => setDepositAmount(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setDepositGoalId(null);
                    setDepositAmount('');
                  }}
                  className="px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-sm"
                >
                  Save Deposit
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
