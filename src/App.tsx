import React, { useState, useEffect, useCallback } from 'react';
import { SCENARIO_PRESETS, ScenarioPreset } from './data/scenarios';
import { UserProfile, IncomeEntry, ExpenseEntry, SavingsGoal, FinancialAnalysis } from './types/finance';
import { Navbar, ActiveTab } from './components/Navbar';
import { DashboardTab } from './components/DashboardTab';
import { TransactionsTab } from './components/TransactionsTab';
import { BudgetPlannerTab } from './components/BudgetPlannerTab';
import { AdvisorChatTab } from './components/AdvisorChatTab';
import { ReportsAndGoalsTab } from './components/ReportsAndGoalsTab';
import { AddTransactionModal } from './components/AddTransactionModal';
import { AddGoalModal } from './components/AddGoalModal';
import { analyzeFinances } from './services/financeApi';

const STORAGE_KEY_SCENARIO_ID = 'pfa_scenario_id';
const STORAGE_KEY_DATA = 'pfa_user_data_v2';

export default function App() {
  // Scenario state
  const [currentScenario, setCurrentScenario] = useState<ScenarioPreset>(() => {
    const savedId = localStorage.getItem(STORAGE_KEY_SCENARIO_ID);
    const found = SCENARIO_PRESETS.find((s) => s.id === savedId);
    return found || SCENARIO_PRESETS[0];
  });

  // Financial data state
  const [profile, setProfile] = useState<UserProfile>(() => currentScenario.profile);
  const [incomes, setIncomes] = useState<IncomeEntry[]>(() => currentScenario.incomes);
  const [expenses, setExpenses] = useState<ExpenseEntry[]>(() => currentScenario.expenses);
  const [goals, setGoals] = useState<SavingsGoal[]>(() => currentScenario.goals);
  const [currency, setCurrency] = useState<string>('$');

  // Active navigation tab
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');

  // Modals state
  const [isAddTransactionOpen, setIsAddTransactionOpen] = useState(false);
  const [isAddGoalOpen, setIsAddGoalOpen] = useState(false);

  // AI Analysis state
  const [analysis, setAnalysis] = useState<FinancialAnalysis | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Load from local storage for current scenario or preset
  useEffect(() => {
    const rawData = localStorage.getItem(`${STORAGE_KEY_DATA}_${currentScenario.id}`);
    if (rawData) {
      try {
        const parsed = JSON.parse(rawData);
        if (parsed.incomes && parsed.expenses) {
          const loadedProfile = parsed.profile || currentScenario.profile;
          if (loadedProfile.name === 'Alex Carter' || loadedProfile.name === 'Custom User') {
            loadedProfile.name = 'Sarthak';
          }
          setProfile(loadedProfile);
          setIncomes(parsed.incomes);
          setExpenses(parsed.expenses);
          setGoals(parsed.goals || currentScenario.goals);
          if (parsed.currency) setCurrency(parsed.currency);
          return;
        }
      } catch (e) {
        console.error('Error loading saved state:', e);
      }
    }

    // Default to scenario data
    setProfile(currentScenario.profile);
    setIncomes(currentScenario.incomes);
    setExpenses(currentScenario.expenses);
    setGoals(currentScenario.goals);
    setCurrency(currentScenario.profile.currency || '$');
  }, [currentScenario.id]);

  // Persist current scenario data
  useEffect(() => {
    const dataToSave = {
      profile,
      incomes,
      expenses,
      goals,
      currency,
    };
    localStorage.setItem(`${STORAGE_KEY_DATA}_${currentScenario.id}`, JSON.stringify(dataToSave));
    localStorage.setItem(STORAGE_KEY_SCENARIO_ID, currentScenario.id);
  }, [currentScenario.id, profile, incomes, expenses, goals, currency]);

  // Run AI Financial Analysis
  const runAnalysis = useCallback(async () => {
    setIsAnalyzing(true);
    try {
      const result = await analyzeFinances({
        profile,
        incomes,
        expenses,
        goals,
        scenarioType: currentScenario.persona,
      });
      setAnalysis(result);
    } catch (err) {
      console.error('Failed to analyze finances:', err);
    } finally {
      setIsAnalyzing(false);
    }
  }, [profile, incomes, expenses, goals, currentScenario.persona]);

  // Run analysis when switching scenario or on initial load
  useEffect(() => {
    runAnalysis();
  }, [currentScenario.id]);

  // Scenario switch handler
  const handleSelectScenario = (scenario: ScenarioPreset) => {
    setCurrentScenario(scenario);
  };

  // Reset current scenario to defaults
  const handleResetScenario = () => {
    localStorage.removeItem(`${STORAGE_KEY_DATA}_${currentScenario.id}`);
    setProfile(currentScenario.profile);
    setIncomes(currentScenario.incomes);
    setExpenses(currentScenario.expenses);
    setGoals(currentScenario.goals);
    setCurrency(currentScenario.profile.currency || '$');
    runAnalysis();
  };

  // Transaction handlers
  const handleAddExpense = (expense: ExpenseEntry) => {
    setExpenses((prev) => [expense, ...prev]);
  };

  const handleAddIncome = (income: IncomeEntry) => {
    setIncomes((prev) => [income, ...prev]);
  };

  const handleDeleteExpense = (id: string) => {
    setExpenses((prev) => prev.filter((e) => e.id !== id));
  };

  const handleDeleteIncome = (id: string) => {
    setIncomes((prev) => prev.filter((i) => i.id !== id));
  };

  // Goal handlers
  const handleAddGoal = (goal: SavingsGoal) => {
    setGoals((prev) => [...prev, goal]);
  };

  const handleUpdateGoalAmount = (goalId: string, addedAmount: number) => {
    setGoals((prev) =>
      prev.map((g) =>
        g.id === goalId ? { ...g, currentAmount: g.currentAmount + addedAmount } : g
      )
    );
  };

  const handleUpdateProfileName = (newName: string) => {
    setProfile((prev) => ({ ...prev, name: newName.trim() }));
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans selection:bg-indigo-100 selection:text-indigo-900">
      {/* Top Navbar with Scenario Switcher */}
      <Navbar
        currentScenario={currentScenario}
        onSelectScenario={handleSelectScenario}
        onResetScenario={handleResetScenario}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        currency={currency}
        onCurrencyChange={setCurrency}
        onOpenAddModal={() => setIsAddTransactionOpen(true)}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'dashboard' && (
          <DashboardTab
            profile={profile}
            incomes={incomes}
            expenses={expenses}
            goals={goals}
            analysis={analysis}
            currency={currency}
            onOpenAddModal={() => setIsAddTransactionOpen(true)}
            onNavigateToTab={setActiveTab}
            onRefreshAnalysis={runAnalysis}
            isAnalyzing={isAnalyzing}
            onUpdateProfileName={handleUpdateProfileName}
          />
        )}

        {activeTab === 'transactions' && (
          <TransactionsTab
            incomes={incomes}
            expenses={expenses}
            currency={currency}
            onOpenAddModal={() => setIsAddTransactionOpen(true)}
            onDeleteExpense={handleDeleteExpense}
            onDeleteIncome={handleDeleteIncome}
          />
        )}

        {activeTab === 'budget' && (
          <BudgetPlannerTab
            profile={profile}
            incomes={incomes}
            expenses={expenses}
            analysis={analysis}
            currency={currency}
            onRefreshAnalysis={runAnalysis}
            isAnalyzing={isAnalyzing}
          />
        )}

        {activeTab === 'chat' && (
          <AdvisorChatTab
            profile={profile}
            incomes={incomes}
            expenses={expenses}
            goals={goals}
            analysis={analysis}
            currency={currency}
            suggestedQuestions={currentScenario.suggestedQuestions}
          />
        )}

        {activeTab === 'reports' && (
          <ReportsAndGoalsTab
            profile={profile}
            incomes={incomes}
            expenses={expenses}
            goals={goals}
            currency={currency}
            onOpenAddGoalModal={() => setIsAddGoalOpen(true)}
            onUpdateGoalAmount={handleUpdateGoalAmount}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-6 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-700">Personal Finance Advisor Bot</span>
            <span aria-hidden="true">·</span>
            <span>AI Budget Generation & Cash-Flow Planning</span>
          </div>
          <div className="flex items-center gap-4">
            <span>Scenario: {currentScenario.title}</span>
            <span aria-hidden="true">·</span>
            <span>All calculations automated in real-time</span>
          </div>
        </div>
      </footer>

      {/* Add Transaction Modal (Expense / Income) */}
      <AddTransactionModal
        isOpen={isAddTransactionOpen}
        onClose={() => setIsAddTransactionOpen(false)}
        currency={currency}
        onAddExpense={handleAddExpense}
        onAddIncome={handleAddIncome}
      />

      {/* Add Savings Goal Modal */}
      <AddGoalModal
        isOpen={isAddGoalOpen}
        onClose={() => setIsAddGoalOpen(false)}
        currency={currency}
        onAddGoal={handleAddGoal}
      />
    </div>
  );
}
