import { IncomeEntry, ExpenseEntry, SpendingBreakdown } from '../types/finance';

export const STANDARD_CATEGORIES = [
  'Rent & Mortgage',
  'Groceries',
  'Utilities',
  'Transportation',
  'Dining Out',
  'Entertainment',
  'Shopping',
  'Healthcare',
  'Education & Childcare',
  'Software & Work',
  'Debt Repayment',
  'Travel & Vacation',
  'Other',
];

export const CATEGORY_COLORS: Record<string, { bg: string; text: string; bar: string }> = {
  'Rent & Mortgage': { bg: 'bg-indigo-50', text: 'text-indigo-700', bar: 'bg-indigo-600' },
  'Groceries': { bg: 'bg-emerald-50', text: 'text-emerald-700', bar: 'bg-emerald-600' },
  'Utilities': { bg: 'bg-amber-50', text: 'text-amber-700', bar: 'bg-amber-600' },
  'Transportation': { bg: 'bg-sky-50', text: 'text-sky-700', bar: 'bg-sky-600' },
  'Dining Out': { bg: 'bg-rose-50', text: 'text-rose-700', bar: 'bg-rose-600' },
  'Entertainment': { bg: 'bg-purple-50', text: 'text-purple-700', bar: 'bg-purple-600' },
  'Shopping': { bg: 'bg-pink-50', text: 'text-pink-700', bar: 'bg-pink-600' },
  'Healthcare': { bg: 'bg-teal-50', text: 'text-teal-700', bar: 'bg-teal-600' },
  'Education & Childcare': { bg: 'bg-blue-50', text: 'text-blue-700', bar: 'bg-blue-600' },
  'Software & Work': { bg: 'bg-cyan-50', text: 'text-cyan-700', bar: 'bg-cyan-600' },
  'Debt Repayment': { bg: 'bg-orange-50', text: 'text-orange-700', bar: 'bg-orange-600' },
  'Travel & Vacation': { bg: 'bg-violet-50', text: 'text-violet-700', bar: 'bg-violet-600' },
  'Other': { bg: 'bg-slate-50', text: 'text-slate-700', bar: 'bg-slate-600' },
};

export function formatMoney(amount: number, currency: string = '$'): string {
  const rounded = Math.round(amount);
  return `${currency}${rounded.toLocaleString()}`;
}

export function calculateTotals(incomes: IncomeEntry[], expenses: ExpenseEntry[]) {
  const totalIncome = incomes.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
  const totalExpenses = expenses.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
  const netSavings = totalIncome - totalExpenses;
  const savingsRate = totalIncome > 0 ? Math.round((netSavings / totalIncome) * 100) : 0;

  // Breakdown essential vs discretionary
  let essential = 0;
  let discretionary = 0;

  expenses.forEach((e) => {
    const amt = Number(e.amount) || 0;
    if (e.type === 'essential') {
      essential += amt;
    } else {
      discretionary += amt;
    }
  });

  const breakdown: SpendingBreakdown = {
    essential,
    discretionary,
    savings: Math.max(0, netSavings),
    essentialPct: totalIncome > 0 ? Math.round((essential / totalIncome) * 100) : 0,
    discretionaryPct: totalIncome > 0 ? Math.round((discretionary / totalIncome) * 100) : 0,
    savingsPct: Math.max(0, savingsRate),
  };

  // Group by category
  const categoryMap: Record<string, number> = {};
  expenses.forEach((e) => {
    categoryMap[e.category] = (categoryMap[e.category] || 0) + (Number(e.amount) || 0);
  });

  const categoryTotals = Object.entries(categoryMap)
    .map(([category, amount]) => ({
      category,
      amount,
      percentage: totalIncome > 0 ? Math.round((amount / totalIncome) * 100) : 0,
    }))
    .sort((a, b) => b.amount - a.amount);

  return {
    totalIncome,
    totalExpenses,
    netSavings,
    savingsRate,
    breakdown,
    categoryTotals,
  };
}
