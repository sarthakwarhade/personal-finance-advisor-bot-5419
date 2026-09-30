import { FinancialAnalysis, MonthlyReportData } from '../types/finance';

export async function analyzeFinances(data: {
  profile: any;
  incomes: any[];
  expenses: any[];
  goals: any[];
  scenarioType?: string;
}): Promise<FinancialAnalysis> {
  const response = await fetch('/api/finance/analyze', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Analysis failed: ${errorText}`);
  }

  const result = await response.json();
  return result.data;
}

export async function sendChatMessage(messages: any[], snapshot: any): Promise<string> {
  const response = await fetch('/api/finance/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ messages, snapshot }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Chat failed: ${errorText}`);
  }

  const result = await response.json();
  return result.reply;
}

export async function generateMonthlyReport(month: string, snapshot: any): Promise<MonthlyReportData> {
  const response = await fetch('/api/finance/monthly-report', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ month, snapshot }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Report generation failed: ${errorText}`);
  }

  const result = await response.json();
  return result.report;
}

export async function smartCategorizeExpense(title: string, note?: string, amount?: number): Promise<{
  category: string;
  type: 'essential' | 'discretionary';
  suggestedTags: string[];
}> {
  const response = await fetch('/api/finance/smart-categorize', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title, note, amount }),
  });

  if (!response.ok) {
    return {
      category: 'Other',
      type: 'discretionary',
      suggestedTags: ['expense'],
    };
  }

  return response.json();
}
