import express, { Request, Response } from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: '10mb' }));

// Initialize Google GenAI
const apiKey = process.env.GEMINI_API_KEY || '';
const ai = new GoogleGenAI({
  apiKey: apiKey,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

// Helper for fallback rule-based analysis if API is offline or returns error
function generateFallbackAnalysis(userData: any) {
  const incomes = userData.incomes || [];
  const expenses = userData.expenses || [];
  const totalIncome = incomes.reduce((acc: number, item: any) => acc + Number(item.amount || 0), 0);
  const totalExpenses = expenses.reduce((acc: number, item: any) => acc + Number(item.amount || 0), 0);
  const netSavings = totalIncome - totalExpenses;
  const savingsRate = totalIncome > 0 ? Math.round((netSavings / totalIncome) * 100) : 0;

  // Group expenses by category
  const categoryTotals: Record<string, number> = {};
  let essentialExpenses = 0;
  let discretionaryExpenses = 0;

  expenses.forEach((exp: any) => {
    const cat = exp.category || 'Other';
    categoryTotals[cat] = (categoryTotals[cat] || 0) + Number(exp.amount || 0);
    if (exp.type === 'essential' || ['Rent & Mortgage', 'Utilities', 'Groceries', 'Healthcare', 'Transport', 'Debt Repayment'].includes(cat)) {
      essentialExpenses += Number(exp.amount || 0);
    } else {
      discretionaryExpenses += Number(exp.amount || 0);
    }
  });

  const overspendingAreas: string[] = [];
  Object.entries(categoryTotals).forEach(([cat, amount]) => {
    const pct = totalIncome > 0 ? (amount / totalIncome) * 100 : 0;
    if (['Dining Out', 'Entertainment', 'Shopping', 'Subscriptions'].includes(cat) && pct > 12) {
      overspendingAreas.push(`${cat} (${pct.toFixed(0)}% of income, ideal is <10%)`);
    } else if (cat === 'Groceries' && pct > 25) {
      overspendingAreas.push(`Groceries (${pct.toFixed(0)}% of income)`);
    } else if (['Rent & Mortgage', 'Housing'].includes(cat) && pct > 35) {
      overspendingAreas.push(`Housing (${pct.toFixed(0)}% of income exceeds 30% guideline)`);
    }
  });

  // Calculate Health Score (0 - 100)
  let healthScore = 50;
  if (savingsRate >= 20) healthScore += 30;
  else if (savingsRate >= 10) healthScore += 20;
  else if (savingsRate >= 0) healthScore += 10;
  else healthScore -= 20;

  if (essentialExpenses / (totalIncome || 1) <= 0.55) healthScore += 15;
  if (overspendingAreas.length === 0) healthScore += 10;
  healthScore = Math.max(15, Math.min(98, healthScore));

  return {
    healthScore,
    healthStatus: healthScore >= 80 ? 'Excellent' : healthScore >= 65 ? 'Good' : healthScore >= 45 ? 'Fair' : 'Needs Immediate Attention',
    summary: `Your current net savings rate is ${savingsRate}%. Total monthly inflow is $${totalIncome.toLocaleString()} against outflows of $${totalExpenses.toLocaleString()}.`,
    overspendingAlerts: overspendingAreas.length > 0 ? overspendingAreas : ['No severe category overruns detected.'],
    spendingBreakdown: {
      essential: essentialExpenses,
      discretionary: discretionaryExpenses,
      savings: Math.max(0, netSavings),
      essentialPct: totalIncome > 0 ? Math.round((essentialExpenses / totalIncome) * 100) : 0,
      discretionaryPct: totalIncome > 0 ? Math.round((discretionaryExpenses / totalIncome) * 100) : 0,
      savingsPct: Math.max(0, savingsRate),
    },
    recommendedBudget: [
      { category: 'Housing & Utilities', recommendedPct: 30, amount: Math.round(totalIncome * 0.3) },
      { category: 'Groceries & Essentials', recommendedPct: 15, amount: Math.round(totalIncome * 0.15) },
      { category: 'Transportation', recommendedPct: 10, amount: Math.round(totalIncome * 0.1) },
      { category: 'Discretionary / Leisure', recommendedPct: 20, amount: Math.round(totalIncome * 0.2) },
      { category: 'Savings & Emergency Fund', recommendedPct: 20, amount: Math.round(totalIncome * 0.2) },
      { category: 'Healthcare / Buffer', recommendedPct: 5, amount: Math.round(totalIncome * 0.05) },
    ],
    actionableSuggestions: [
      `Cap high-frequency discretionary spending (dining out, coffee, impulsive purchases) to boost monthly surplus.`,
      `Set up an automated transfer on income arrival to secure at least ${Math.max(10, savingsRate + 5)}% savings before spending.`,
      `Maintain a target 3-to-6 month emergency liquidity reserve based on your essential monthly burn of $${essentialExpenses.toLocaleString()}.`,
    ],
    nextMonthGoals: [
      `Trim top discretionary categories by 10-15%.`,
      `Target minimum net savings of $${Math.max(150, Math.round(totalIncome * 0.18)).toLocaleString()}.`,
      `Review monthly recurring digital subscriptions and cancel unused ones.`,
    ],
  };
}

// 1. AI Comprehensive Financial Plan & Spending Analysis Endpoint
app.post('/api/finance/analyze', async (req: Request, res: Response) => {
  try {
    const { profile, incomes, expenses, goals, scenarioType } = req.body;

    const totalIncome = (incomes || []).reduce((sum: number, i: any) => sum + Number(i.amount || 0), 0);
    const totalExpenses = (expenses || []).reduce((sum: number, e: any) => sum + Number(e.amount || 0), 0);

    if (!apiKey) {
      const fallback = generateFallbackAnalysis({ incomes, expenses });
      return res.json({ success: true, data: fallback, source: 'fallback-rules' });
    }

    const prompt = `You are a certified, world-class Personal Finance Advisor.
Analyze this user's personal financial snapshot and return a highly structured, accurate, tailored financial plan.

Scenario Persona: ${scenarioType || profile?.persona || 'General Individual'}
User Profile: ${profile?.name || 'User'}, Monthly Goal: ${profile?.primaryGoal || 'Save and optimize budget'}
Total Monthly Inflow: $${totalIncome}
Total Monthly Expenses: $${totalExpenses}

Incomes:
${JSON.stringify(incomes, null, 2)}

Logged Expenses (by Category):
${JSON.stringify(expenses, null, 2)}

Active Savings Goals:
${JSON.stringify(goals, null, 2)}

Tailor recommendations specifically to their scenario:
- If Salaried Professional: focus on curbing lifestyle inflation, optimizing 50/30/20 budget, building wealth, and next month targets.
- If College Student: focus on tight allowance discipline, meal prep vs campus dining, student discounts, and realistic habit tweaks.
- If Freelancer: address irregular income streams, tax reserves, variable cash flow buffers, and dynamic emergency runway.
- If Household Family: focus on bulk grocery efficiency, utility controls, healthcare copays, childcare/education, and family financial resilience.

Return ONLY a JSON response matching the following schema.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            healthScore: { type: Type.INTEGER, description: 'Score between 0 and 100 based on savings rate, debt, and balance' },
            healthStatus: { type: Type.STRING, description: 'Excellent, Good, Fair, or Needs Attention' },
            summary: { type: Type.STRING, description: 'Concise executive summary of current financial health and cash flow' },
            overspendingAlerts: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'List of specific categories where spending is exceeding reasonable benchmarks with percentages',
            },
            spendingBreakdown: {
              type: Type.OBJECT,
              properties: {
                essential: { type: Type.NUMBER },
                discretionary: { type: Type.NUMBER },
                savings: { type: Type.NUMBER },
                essentialPct: { type: Type.NUMBER },
                discretionaryPct: { type: Type.NUMBER },
                savingsPct: { type: Type.NUMBER },
              },
              required: ['essential', 'discretionary', 'savings', 'essentialPct', 'discretionaryPct', 'savingsPct'],
            },
            recommendedBudget: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  category: { type: Type.STRING },
                  recommendedPct: { type: Type.NUMBER },
                  amount: { type: Type.NUMBER },
                  rationale: { type: Type.STRING },
                },
                required: ['category', 'recommendedPct', 'amount'],
              },
            },
            actionableSuggestions: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: '3 to 5 concrete, actionable steps to reduce unnecessary expenditures and boost savings',
            },
            nextMonthGoals: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'Specific financial targets for the coming month',
            },
            emergencyRunwayMonths: {
              type: Type.NUMBER,
              description: 'Recommended emergency fund size in months of living expenses for their scenario',
            },
          },
          required: [
            'healthScore',
            'healthStatus',
            'summary',
            'overspendingAlerts',
            'spendingBreakdown',
            'recommendedBudget',
            'actionableSuggestions',
            'nextMonthGoals',
          ],
        },
      },
    });

    const parsedData = JSON.parse(response.text || '{}');
    return res.json({ success: true, data: parsedData, source: 'gemini' });
  } catch (error: any) {
    console.error('Error analyzing finances with Gemini:', error);
    const fallback = generateFallbackAnalysis(req.body);
    return res.json({ success: true, data: fallback, source: 'fallback-rules', error: error?.message });
  }
});

// 2. AI Financial Advisor Conversational Chat Endpoint
app.post('/api/finance/chat', async (req: Request, res: Response) => {
  try {
    const { messages, snapshot } = req.body;

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: 'Messages array is required' });
    }

    const lastUserMessage = messages[messages.length - 1].content;

    if (!apiKey) {
      return res.json({
        success: true,
        reply: `I see your financial snapshot with monthly income of $${snapshot?.totalIncome?.toLocaleString() || 0} and total expenses of $${snapshot?.totalExpenses?.toLocaleString() || 0}. Based on standard financial rules, keeping your discretionary spending below 30% and building a 3-6 month emergency fund are your highest priority next steps!`,
      });
    }

    const systemInstruction = `You are "Finley", the AI Personal Finance Advisor Bot.
You provide clear, empowering, mathematically sound, and actionable personal finance guidance.

CURRENT USER SNAPSHOT:
- Persona: ${snapshot?.scenarioTitle || 'Personal Budget'}
- Monthly Income: $${snapshot?.totalIncome || 0}
- Monthly Expenses: $${snapshot?.totalExpenses || 0}
- Net Monthly Savings: $${(snapshot?.totalIncome || 0) - (snapshot?.totalExpenses || 0)}
- Top Categories: ${JSON.stringify(snapshot?.topCategories || [])}
- Active Goals: ${JSON.stringify(snapshot?.goals || [])}
- Health Score: ${snapshot?.healthScore || 'Pending analysis'}/100

GUIDELINES:
1. Always ground advice in their actual numbers provided above. Calculate exact dollar impacts when they ask "what if" questions (e.g., "If you cut dining out by $120, your monthly savings jump to $X").
2. Be direct, warm, empathetic, and non-judgmental, whether they are a struggling college student, a salaried professional dealing with lifestyle creep, a freelancer with erratic cashflow, or a family managing grocery inflation.
3. Use bullet points or short structured paragraphs. Highlight actionable takeaways with bold text. Keep answers focused and digestible.`;

    // Format chat history
    const contents: any[] = [];
    messages.slice(-8).forEach((msg: any) => {
      contents.push({
        role: msg.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: msg.content }],
      });
    });

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: contents,
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    return res.json({
      success: true,
      reply: response.text || "I've analyzed your question against your current budget. Keep prioritizing your emergency savings and tracking high-impact categories.",
    });
  } catch (error: any) {
    console.error('Chat endpoint error:', error);
    return res.status(500).json({
      success: false,
      error: error?.message || 'Failed to generate financial advisor response',
      reply: "I'm having a momentary connection glitch, but my primary advice: check your latest category breakdown to identify areas where quick 10% reductions yield immediate cash flow relief!",
    });
  }
});

// 3. AI Structured Monthly Report Generator Endpoint
app.post('/api/finance/monthly-report', async (req: Request, res: Response) => {
  try {
    const { month, snapshot } = req.body;

    if (!apiKey) {
      return res.json({
        success: true,
        report: {
          period: month || 'Current Month',
          executiveVerdict: 'Financial trajectory is stable with opportunity for discretionary spending optimization.',
          keyAchievements: ['Maintained positive cash flow balance', 'Tracked daily and weekly expenses on schedule'],
          redFlags: ['Dining and entertainment exceeded 15% benchmark'],
          forwardOutlook: 'Target an additional $150 saved next month by consolidating groceries and streaming memberships.',
        },
      });
    }

    const prompt = `Generate a formal, structured Monthly Financial Review for ${month || 'the current month'}.
Data Snapshot:
${JSON.stringify(snapshot, null, 2)}

Provide an executive financial review with:
1. An executive verdict on whether they hit their savings objectives
2. Key achievements and positive milestones
3. Critical friction areas or budget overruns
4. Three concrete goals for the upcoming month.

Respond ONLY with valid JSON.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            period: { type: Type.STRING },
            executiveVerdict: { type: Type.STRING },
            keyAchievements: { type: Type.ARRAY, items: { type: Type.STRING } },
            redFlags: { type: Type.ARRAY, items: { type: Type.STRING } },
            forwardOutlook: { type: Type.STRING },
            nextMonthCommitments: { type: Type.ARRAY, items: { type: Type.STRING } },
          },
          required: ['period', 'executiveVerdict', 'keyAchievements', 'redFlags', 'forwardOutlook', 'nextMonthCommitments'],
        },
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    return res.json({ success: true, report: parsed });
  } catch (error: any) {
    console.error('Report error:', error);
    return res.json({
      success: true,
      report: {
        period: req.body?.month || 'Current Month',
        executiveVerdict: 'Positive financial tracking maintained with stable reserves.',
        keyAchievements: ['Consistent income logging', 'Managed core living expenses'],
        redFlags: ['Discretionary expenditures require closer monitoring'],
        forwardOutlook: 'Target 15% higher savings rate next month.',
        nextMonthCommitments: ['Automate savings deposit', 'Review recurring subscriptions', 'Set weekly dining cap'],
      },
    });
  }
});

// 4. AI Smart Categorization & Expense Parsing
app.post('/api/finance/smart-categorize', async (req: Request, res: Response) => {
  try {
    const { title, note, amount } = req.body;
    if (!title) {
      return res.status(400).json({ error: 'Title is required' });
    }

    if (!apiKey) {
      const lower = title.toLowerCase();
      let category = 'Other';
      let type: 'essential' | 'discretionary' = 'discretionary';

      if (lower.includes('rent') || lower.includes('mortgage') || lower.includes('landlord')) {
        category = 'Rent & Mortgage';
        type = 'essential';
      } else if (lower.includes('market') || lower.includes('trader') || lower.includes('grocery') || lower.includes('safeway') || lower.includes('kroger') || lower.includes('costco') || lower.includes('walmart')) {
        category = 'Groceries';
        type = 'essential';
      } else if (lower.includes('electric') || lower.includes('water') || lower.includes('internet') || lower.includes('wifi') || lower.includes('utility')) {
        category = 'Utilities';
        type = 'essential';
      } else if (lower.includes('uber') || lower.includes('lyft') || lower.includes('gas') || lower.includes('metro') || lower.includes('train') || lower.includes('bus')) {
        category = 'Transportation';
        type = 'essential';
      } else if (lower.includes('starbucks') || lower.includes('cafe') || lower.includes('restaurant') || lower.includes('dinner') || lower.includes('chipotle') || lower.includes('bar')) {
        category = 'Dining Out';
        type = 'discretionary';
      } else if (lower.includes('netflix') || lower.includes('spotify') || lower.includes('movie') || lower.includes('game') || lower.includes('steam')) {
        category = 'Entertainment';
        type = 'discretionary';
      } else if (lower.includes('doctor') || lower.includes('pharmacy') || lower.includes('dental') || lower.includes('medication')) {
        category = 'Healthcare';
        type = 'essential';
      }

      return res.json({
        success: true,
        category,
        type,
        suggestedTags: [category.toLowerCase()],
      });
    }

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: `Categorize this expense transaction:
Merchant/Title: "${title}"
Note: "${note || ''}"
Amount: $${amount || 0}

Available standard categories:
['Rent & Mortgage', 'Groceries', 'Utilities', 'Transportation', 'Dining Out', 'Entertainment', 'Shopping', 'Healthcare', 'Education & Childcare', 'Software & Work', 'Debt Repayment', 'Travel & Vacation', 'Other']

Return JSON with category, type ('essential' or 'discretionary'), and 2-3 short tags.`,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            category: { type: Type.STRING },
            type: { type: Type.STRING, enum: ['essential', 'discretionary'] },
            suggestedTags: { type: Type.ARRAY, items: { type: Type.STRING } },
          },
          required: ['category', 'type', 'suggestedTags'],
        },
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    return res.json({ success: true, ...parsed });
  } catch (error) {
    return res.json({
      success: true,
      category: 'Other',
      type: 'discretionary',
      suggestedTags: ['general'],
    });
  }
});

// Setup Vite middleware in dev or static serving in production
async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(Number(PORT), '0.0.0.0', () => {
    console.log(`Personal Finance Advisor Bot server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
