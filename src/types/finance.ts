export type PersonaType = 'Salaried Professional' | 'College Student' | 'Freelancer' | 'Household Manager' | 'Custom';

export type ExpenseType = 'essential' | 'discretionary';

export type FrequencyType = 'daily' | 'weekly' | 'bi-weekly' | 'monthly' | 'one-time';

export interface IncomeEntry {
  id: string;
  source: string;
  amount: number;
  frequency: FrequencyType;
  date: string;
  category: 'Salary' | 'Freelance' | 'Allowance' | 'Investment' | 'Side Gig' | 'Government/Benefit' | 'Other';
  notes?: string;
}

export interface ExpenseEntry {
  id: string;
  title: string;
  amount: number;
  category: string;
  type: ExpenseType;
  frequency: FrequencyType;
  date: string;
  paymentMethod?: 'Credit Card' | 'Debit Card' | 'Cash' | 'Bank Transfer';
  notes?: string;
  tags?: string[];
}

export interface SavingsGoal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  targetDate: string;
  category: 'Emergency Fund' | 'Vacation' | 'Education' | 'Debt Payoff' | 'Investment' | 'Home/Family' | 'Other';
  priority: 'High' | 'Medium' | 'Low';
  notes?: string;
}

export interface UserProfile {
  id: string;
  name: string;
  persona: PersonaType;
  description: string;
  currency: string;
  primaryGoal: string;
}

export interface CategoryBudget {
  category: string;
  recommendedPct: number;
  amount: number;
  rationale?: string;
}

export interface SpendingBreakdown {
  essential: number;
  discretionary: number;
  savings: number;
  essentialPct: number;
  discretionaryPct: number;
  savingsPct: number;
}

export interface FinancialAnalysis {
  healthScore: number;
  healthStatus: 'Excellent' | 'Good' | 'Fair' | 'Needs Attention' | 'Needs Immediate Attention';
  summary: string;
  overspendingAlerts: string[];
  spendingBreakdown: SpendingBreakdown;
  recommendedBudget: CategoryBudget[];
  actionableSuggestions: string[];
  nextMonthGoals: string[];
  emergencyRunwayMonths?: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface MonthlyReportData {
  period: string;
  executiveVerdict: string;
  keyAchievements: string[];
  redFlags: string[];
  forwardOutlook: string;
  nextMonthCommitments: string[];
}
