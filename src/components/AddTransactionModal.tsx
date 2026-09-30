import React, { useState } from 'react';
import { X, Sparkles, Plus, ArrowUpRight, ArrowDownLeft } from 'lucide-react';
import { STANDARD_CATEGORIES } from '../utils/financeCalculations';
import { FrequencyType, ExpenseType } from '../types/finance';
import { smartCategorizeExpense } from '../services/financeApi';

interface AddTransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  currency: string;
  onAddExpense: (expense: any) => void;
  onAddIncome: (income: any) => void;
}

export const AddTransactionModal: React.FC<AddTransactionModalProps> = ({
  isOpen,
  onClose,
  currency,
  onAddExpense,
  onAddIncome,
}) => {
  const [transactionType, setTransactionType] = useState<'expense' | 'income'>('expense');
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Groceries');
  const [incomeCategory, setIncomeCategory] = useState<'Salary' | 'Freelance' | 'Allowance' | 'Investment' | 'Side Gig' | 'Government/Benefit' | 'Other'>('Salary');
  const [expenseType, setExpenseType] = useState<ExpenseType>('essential');
  const [frequency, setFrequency] = useState<FrequencyType>('monthly');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [paymentMethod, setPaymentMethod] = useState<'Credit Card' | 'Debit Card' | 'Cash' | 'Bank Transfer'>('Credit Card');
  const [notes, setNotes] = useState('');
  const [isCategorizing, setIsCategorizing] = useState(false);

  if (!isOpen) return null;

  const handleSmartCategorize = async () => {
    if (!title.trim()) return;
    setIsCategorizing(true);
    try {
      const result = await smartCategorizeExpense(title, notes, Number(amount) || 0);
      if (result.category) {
        setCategory(result.category);
      }
      if (result.type) {
        setExpenseType(result.type);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsCategorizing(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0 || !title.trim()) return;

    if (transactionType === 'expense') {
      onAddExpense({
        id: `exp-${Date.now()}`,
        title: title.trim(),
        amount: numAmount,
        category,
        type: expenseType,
        frequency,
        date,
        paymentMethod,
        notes: notes.trim() || undefined,
        tags: [category.toLowerCase()],
      });
    } else {
      onAddIncome({
        id: `inc-${Date.now()}`,
        source: title.trim(),
        amount: numAmount,
        category: incomeCategory,
        frequency,
        date,
        notes: notes.trim() || undefined,
      });
    }

    // Reset and close
    setTitle('');
    setAmount('');
    setNotes('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full border border-slate-200 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${transactionType === 'expense' ? 'bg-rose-50 text-rose-600' : 'bg-emerald-50 text-emerald-600'}`}>
              {transactionType === 'expense' ? <ArrowDownLeft className="w-5 h-5" /> : <ArrowUpRight className="w-5 h-5" />}
            </div>
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                {transactionType === 'expense' ? 'Log New Expense' : 'Record Monthly Income'}
              </h2>
              <p className="text-xs text-slate-500">Record financial inflow or outflow</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Transaction Type Segmented Switcher */}
          <div className="grid grid-cols-2 p-1 bg-slate-100 rounded-xl">
            <button
              type="button"
              onClick={() => {
                setTransactionType('expense');
                if (category === 'Salary') setCategory('Groceries');
              }}
              className={`py-2 text-xs font-semibold rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                transactionType === 'expense'
                  ? 'bg-white text-rose-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <ArrowDownLeft className="w-4 h-4" />
              Expense / Spend
            </button>
            <button
              type="button"
              onClick={() => setTransactionType('income')}
              className={`py-2 text-xs font-semibold rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                transactionType === 'income'
                  ? 'bg-white text-emerald-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <ArrowUpRight className="w-4 h-4" />
              Income Inflow
            </button>
          </div>

          {/* Title & AI Auto-Categorize */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-semibold text-slate-700">
                {transactionType === 'expense' ? 'Merchant or Expense Name' : 'Income Source'}
              </label>
              {transactionType === 'expense' && (
                <button
                  type="button"
                  onClick={handleSmartCategorize}
                  disabled={!title.trim() || isCategorizing}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-indigo-600 hover:text-indigo-800 disabled:opacity-40 transition-colors"
                >
                  <Sparkles className={`w-3 h-3 ${isCategorizing ? 'animate-spin' : ''}`} />
                  {isCategorizing ? 'Analyzing...' : 'AI Auto-Detect Category'}
                </button>
              )}
            </div>
            <input
              type="text"
              required
              placeholder={transactionType === 'expense' ? 'e.g., Trader Joe’s Groceries, Netflix, Uber' : 'e.g., Monthly Tech Salary, Design Client Retainer'}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all"
            />
          </div>

          {/* Amount & Frequency */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Amount ({currency})</label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-medium text-slate-400">
                  {currency}
                </span>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  required
                  placeholder="0.00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full pl-8 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Frequency</label>
              <select
                value={frequency}
                onChange={(e) => setFrequency(e.target.value as FrequencyType)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all"
              >
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
                <option value="bi-weekly">Bi-weekly</option>
                <option value="monthly">Monthly</option>
                <option value="one-time">One-time</option>
              </select>
            </div>
          </div>

          {/* Category & Essential/Discretionary (for expense) or Income Category */}
          {transactionType === 'expense' ? (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all"
                >
                  {STANDARD_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Spending Class</label>
                <div className="grid grid-cols-2 p-1 bg-slate-100 rounded-xl gap-1">
                  <button
                    type="button"
                    onClick={() => setExpenseType('essential')}
                    className={`py-1.5 text-[11px] font-semibold rounded-lg transition-all ${
                      expenseType === 'essential'
                        ? 'bg-white text-indigo-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Essential (Need)
                  </button>
                  <button
                    type="button"
                    onClick={() => setExpenseType('discretionary')}
                    className={`py-1.5 text-[11px] font-semibold rounded-lg transition-all ${
                      expenseType === 'discretionary'
                        ? 'bg-white text-indigo-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Discretionary (Want)
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Income Category</label>
              <select
                value={incomeCategory}
                onChange={(e) => setIncomeCategory(e.target.value as any)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all"
              >
                <option value="Salary">Salary (Full-time / Part-time)</option>
                <option value="Freelance">Freelance / Client Contract</option>
                <option value="Allowance">Family Allowance / Stipend</option>
                <option value="Investment">Investment Dividends / Yield</option>
                <option value="Side Gig">Side Gig / Consulting</option>
                <option value="Government/Benefit">Government Benefit / Tax Credit</option>
                <option value="Other">Other Inflow</option>
              </select>
            </div>
          )}

          {/* Date & Payment Method */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Date</label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all"
              />
            </div>
            {transactionType === 'expense' && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Payment Method</label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value as any)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all"
                >
                  <option value="Credit Card">Credit Card</option>
                  <option value="Debit Card">Debit Card</option>
                  <option value="Cash">Cash</option>
                  <option value="Bank Transfer">Bank Transfer / ACH</option>
                </select>
              </div>
            )}
          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Notes (Optional)</label>
            <input
              type="text"
              placeholder="e.g., Weekly Costco run for family snacks"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all"
            />
          </div>

          {/* Submit Actions */}
          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className={`px-5 py-2.5 text-xs font-semibold text-white rounded-xl shadow-sm transition-all flex items-center gap-1.5 ${
                transactionType === 'expense'
                  ? 'bg-rose-600 hover:bg-rose-700 active:scale-98'
                  : 'bg-emerald-600 hover:bg-emerald-700 active:scale-98'
              }`}
            >
              <Plus className="w-4 h-4" />
              {transactionType === 'expense' ? 'Add Expense' : 'Add Income'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
