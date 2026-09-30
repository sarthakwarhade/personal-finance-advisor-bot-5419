import React, { useState, useMemo } from 'react';
import { 
  Plus, 
  Search, 
  Filter, 
  Trash2, 
  ArrowUpRight, 
  ArrowDownLeft, 
  Calendar, 
  CreditCard,
  Tag
} from 'lucide-react';
import { IncomeEntry, ExpenseEntry } from '../types/finance';
import { formatMoney, STANDARD_CATEGORIES, CATEGORY_COLORS } from '../utils/financeCalculations';

interface TransactionsTabProps {
  incomes: IncomeEntry[];
  expenses: ExpenseEntry[];
  currency: string;
  onOpenAddModal: () => void;
  onDeleteExpense: (id: string) => void;
  onDeleteIncome: (id: string) => void;
}

export const TransactionsTab: React.FC<TransactionsTabProps> = ({
  incomes,
  expenses,
  currency,
  onOpenAddModal,
  onDeleteExpense,
  onDeleteIncome,
}) => {
  const [filterType, setFilterType] = useState<'all' | 'expense' | 'income'>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Combined and sorted transactions list
  const combinedTransactions = useMemo(() => {
    const list: Array<{
      id: string;
      title: string;
      amount: number;
      category: string;
      date: string;
      isExpense: boolean;
      type?: 'essential' | 'discretionary';
      frequency: string;
      paymentMethod?: string;
      notes?: string;
      tags?: string[];
    }> = [];

    expenses.forEach((e) => {
      list.push({
        id: e.id,
        title: e.title,
        amount: e.amount,
        category: e.category,
        date: e.date,
        isExpense: true,
        type: e.type,
        frequency: e.frequency,
        paymentMethod: e.paymentMethod,
        notes: e.notes,
        tags: e.tags,
      });
    });

    incomes.forEach((i) => {
      list.push({
        id: i.id,
        title: i.source,
        amount: i.amount,
        category: i.category,
        date: i.date,
        isExpense: false,
        frequency: i.frequency,
        notes: i.notes,
      });
    });

    // Sort descending by date
    list.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    return list;
  }, [incomes, expenses]);

  // Filtered list
  const filtered = useMemo(() => {
    return combinedTransactions.filter((item) => {
      if (filterType === 'expense' && !item.isExpense) return false;
      if (filterType === 'income' && item.isExpense) return false;
      if (categoryFilter !== 'all' && item.category !== categoryFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesTitle = item.title.toLowerCase().includes(q);
        const matchesCategory = item.category.toLowerCase().includes(q);
        const matchesNotes = item.notes?.toLowerCase().includes(q);
        return matchesTitle || matchesCategory || matchesNotes;
      }
      return true;
    });
  }, [combinedTransactions, filterType, categoryFilter, searchQuery]);

  const totalFilteredExpense = filtered.filter(f => f.isExpense).reduce((sum, item) => sum + item.amount, 0);
  const totalFilteredIncome = filtered.filter(f => !f.isExpense).reduce((sum, item) => sum + item.amount, 0);

  return (
    <div className="space-y-6">
      {/* Top Controls & Search Bar */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-lg font-bold text-slate-900 tracking-tight">
              Incomes & Expenses Ledger
            </h1>
            <p className="text-xs text-slate-500">
              Record monthly paychecks and track categorized daily/weekly expenditures
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={onOpenAddModal}
              className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 active:scale-98 rounded-xl shadow-sm transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Log Entry</span>
            </button>
          </div>
        </div>

        {/* Filters and Search row */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-3 border-t border-slate-100">
          {/* Segmented type filter buttons (interactive controls allowed) */}
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl">
            <button
              onClick={() => setFilterType('all')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                filterType === 'all'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All Activity ({combinedTransactions.length})
            </button>
            <button
              onClick={() => setFilterType('expense')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5 ${
                filterType === 'expense'
                  ? 'bg-white text-rose-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <ArrowDownLeft className="w-3.5 h-3.5" />
              Expenses ({expenses.length})
            </button>
            <button
              onClick={() => setFilterType('income')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5 ${
                filterType === 'income'
                  ? 'bg-white text-emerald-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <ArrowUpRight className="w-3.5 h-3.5" />
              Income ({incomes.length})
            </button>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Category Filter */}
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="all">All Categories</option>
              {STANDARD_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            {/* Search Input */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search merchant, notes..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 w-48 sm:w-56"
              />
            </div>
          </div>
        </div>

        {/* Subtotal Ticker Banner */}
        <div className="flex items-center justify-between text-xs text-slate-600 bg-slate-50 px-4 py-2.5 rounded-xl border border-slate-100">
          <div className="flex items-center gap-4">
            <div>
              <span>Showing: </span>
              <strong className="text-slate-900">{filtered.length} entries</strong>
            </div>
            <span aria-hidden="true">·</span>
            <div>
              <span>Inflow: </span>
              <strong className="text-emerald-600">+{formatMoney(totalFilteredIncome, currency)}</strong>
            </div>
            <span aria-hidden="true">·</span>
            <div>
              <span>Outflow: </span>
              <strong className="text-rose-600">-{formatMoney(totalFilteredExpense, currency)}</strong>
            </div>
          </div>
        </div>
      </div>

      {/* Transactions List */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-12 text-center">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 mx-auto flex items-center justify-center mb-3">
              <Filter className="w-6 h-6" />
            </div>
            <h3 className="text-sm font-semibold text-slate-800">No transactions found</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1 mb-4">
              Try adjusting your category filter, search query, or click below to log a new entry.
            </p>
            <button
              onClick={onOpenAddModal}
              className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl"
            >
              Add Entry
            </button>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filtered.map((item) => {
              const colorInfo = CATEGORY_COLORS[item.category] || CATEGORY_COLORS['Other'];
              return (
                <div
                  key={item.id}
                  className="px-6 py-4 flex items-center justify-between gap-4 hover:bg-slate-50/70 transition-colors"
                >
                  {/* Left: Icon & Title/Metadata (anti-slop, unboxed text separators) */}
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                        item.isExpense ? 'bg-rose-50 text-rose-600' : 'bg-emerald-50 text-emerald-600'
                      }`}
                    >
                      {item.isExpense ? (
                        <ArrowDownLeft className="w-5 h-5" />
                      ) : (
                        <ArrowUpRight className="w-5 h-5" />
                      )}
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2 truncate">
                        <span className="text-sm font-semibold text-slate-900 truncate">
                          {item.title}
                        </span>
                        {item.type && (
                          <span
                            className={`text-[10px] font-medium uppercase tracking-wider px-1.5 py-0.2 rounded border ${
                              item.type === 'essential'
                                ? 'bg-indigo-50/50 text-indigo-700 border-indigo-100'
                                : 'bg-purple-50/50 text-purple-700 border-purple-100'
                            }`}
                          >
                            {item.type}
                          </span>
                        )}
                      </div>

                      {/* Clean Unboxed Metadata Line with typographic separators */}
                      <div className="flex items-center gap-2 text-xs text-slate-500 mt-0.5 truncate">
                        <span className="font-medium text-slate-700">{item.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="capitalize">{item.frequency}</span>
                        <span aria-hidden="true">·</span>
                        <span>{item.date}</span>
                        {item.paymentMethod && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{item.paymentMethod}</span>
                          </>
                        )}
                        {item.notes && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-slate-400 italic truncate max-w-[200px]">"{item.notes}"</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Right: Amount & Delete Action */}
                  <div className="flex items-center gap-4 shrink-0">
                    <div className="text-right">
                      <div
                        className={`text-sm font-bold tracking-tight ${
                          item.isExpense ? 'text-slate-900' : 'text-emerald-600'
                        }`}
                      >
                        {item.isExpense ? '-' : '+'}
                        {formatMoney(item.amount, currency)}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {item.isExpense ? 'Logged outflow' : 'Inflow credit'}
                      </div>
                    </div>

                    <button
                      onClick={() => (item.isExpense ? onDeleteExpense(item.id) : onDeleteIncome(item.id))}
                      title="Delete entry"
                      className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
