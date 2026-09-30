import React, { useState, useRef, useEffect } from 'react';
import { 
  Bot, 
  Send, 
  Sparkles, 
  RotateCcw, 
  Copy, 
  Check, 
  User, 
  ArrowRight,
  TrendingUp,
  ShieldCheck,
  AlertCircle
} from 'lucide-react';
import { UserProfile, IncomeEntry, ExpenseEntry, SavingsGoal, FinancialAnalysis, ChatMessage } from '../types/finance';
import { calculateTotals, formatMoney } from '../utils/financeCalculations';
import { sendChatMessage } from '../services/financeApi';

interface AdvisorChatTabProps {
  profile: UserProfile;
  incomes: IncomeEntry[];
  expenses: ExpenseEntry[];
  goals: SavingsGoal[];
  analysis: FinancialAnalysis | null;
  currency: string;
  suggestedQuestions: string[];
}

export const AdvisorChatTab: React.FC<AdvisorChatTabProps> = ({
  profile,
  incomes,
  expenses,
  goals,
  analysis,
  currency,
  suggestedQuestions,
}) => {
  const { totalIncome, totalExpenses, netSavings, savingsRate, categoryTotals } = calculateTotals(incomes, expenses);

  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    return [
      {
        id: 'msg-welcome',
        role: 'assistant',
        content: `Hello ${profile.name}! I'm Finley, your AI Personal Finance Advisor.

I've loaded your **${profile.persona}** profile:
- **Monthly Income:** ${formatMoney(totalIncome, currency)}
- **Total Expenses:** ${formatMoney(totalExpenses, currency)}
- **Current Savings:** ${formatMoney(netSavings, currency)} (${savingsRate}% savings rate)
- **Top Outflow:** ${categoryTotals[0] ? `${categoryTotals[0].category} (${formatMoney(categoryTotals[0].amount, currency)})` : 'None logged'}

How can I help you optimize your personal finances today? You can ask me to run what-if simulations, review your budget, or find actionable cuts.`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ];
  });

  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSendMessage = async (textToSend?: string) => {
    const messageContent = (textToSend || input).trim();
    if (!messageContent || isLoading) return;

    const userMessage: ChatMessage = {
      id: `msg-${Date.now()}`,
      role: 'user',
      content: messageContent,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInput('');
    setIsLoading(true);

    try {
      const snapshot = {
        scenarioTitle: profile.persona,
        userName: profile.name,
        totalIncome,
        totalExpenses,
        netSavings,
        savingsRate,
        healthScore: analysis?.healthScore,
        topCategories: categoryTotals.slice(0, 5),
        goals: goals.map((g) => ({ name: g.name, target: g.targetAmount, current: g.currentAmount })),
      };

      const reply = await sendChatMessage(newMessages, snapshot);

      setMessages((prev) => [
        ...prev,
        {
          id: `msg-${Date.now() + 1}`,
          role: 'assistant',
          content: reply,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } catch (error: any) {
      setMessages((prev) => [
        ...prev,
        {
          id: `msg-${Date.now() + 1}`,
          role: 'assistant',
          content: `I ran into an issue connecting to the AI engine: ${error.message || 'Please check your connection'}. However, based on your current numbers, maintaining your savings rate of ${savingsRate}% should remain your top financial priority!`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleResetChat = () => {
    setMessages([
      {
        id: `msg-${Date.now()}`,
        role: 'assistant',
        content: `Chat session reset. I'm ready to answer any questions about your budget, debt repayment, emergency funds, or financial goals!`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ]);
  };

  // Helper to format bot responses nicely (bold, bullets, linebreaks)
  const renderFormattedText = (content: string) => {
    const lines = content.split('\n');
    return (
      <div className="space-y-1.5 text-xs text-slate-800 leading-relaxed">
        {lines.map((line, i) => {
          if (!line.trim()) {
            return <div key={i} className="h-1" />;
          }

          // Format bullet points
          if (line.trim().startsWith('- ') || line.trim().startsWith('* ')) {
            const textPart = line.trim().substring(2);
            return (
              <div key={i} className="flex items-start gap-2 pl-1">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-600 mt-1.5 shrink-0" />
                <span>{renderWithBold(textPart)}</span>
              </div>
            );
          }

          // Format numbered list
          const numberedMatch = line.trim().match(/^(\d+)\.\s+(.*)/);
          if (numberedMatch) {
            return (
              <div key={i} className="flex items-start gap-2 pl-1">
                <span className="font-semibold text-indigo-700 shrink-0">{numberedMatch[1]}.</span>
                <span>{renderWithBold(numberedMatch[2])}</span>
              </div>
            );
          }

          return <p key={i}>{renderWithBold(line)}</p>;
        })}
      </div>
    );
  };

  const renderWithBold = (str: string) => {
    const parts = str.split(/(\*\*.*?\*\*)/g);
    return parts.map((part, index) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return (
          <strong key={index} className="font-semibold text-slate-950">
            {part.slice(2, -2)}
          </strong>
        );
      }
      return part;
    });
  };

  return (
    <div className="h-[calc(100vh-12rem)] flex flex-col bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      {/* Bot Chat Header */}
      <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-4 bg-slate-50/50">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-sm">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold text-slate-900">Finley · AI Finance Advisor</h2>
              <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-100 rounded px-1.5 py-0.5">
                Live Analysis
              </span>
            </div>
            {/* Live Context Snapshot Metadata Line */}
            <div className="flex items-center gap-2 text-[11px] text-slate-500 mt-0.5">
              <span>{profile.name}</span>
              <span aria-hidden="true">·</span>
              <span>Income: {formatMoney(totalIncome, currency)}</span>
              <span aria-hidden="true">·</span>
              <span>Expenses: {formatMoney(totalExpenses, currency)}</span>
              <span aria-hidden="true">·</span>
              <span>Rate: {savingsRate}%</span>
            </div>
          </div>
        </div>

        <button
          onClick={handleResetChat}
          title="Clear chat and restart"
          className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition-colors"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>

      {/* Suggested Questions Chips Bar */}
      <div className="px-6 py-2.5 bg-slate-50/80 border-b border-slate-100 flex items-center gap-2 overflow-x-auto scrollbar-none">
        <span className="text-[11px] font-semibold text-slate-500 shrink-0">
          Try asking:
        </span>
        {suggestedQuestions.map((q, idx) => (
          <button
            key={idx}
            onClick={() => handleSendMessage(q)}
            disabled={isLoading}
            className="text-[11px] font-medium text-slate-700 bg-white hover:bg-indigo-50 hover:text-indigo-700 hover:border-indigo-200 border border-slate-200 rounded-lg px-2.5 py-1 transition-all shrink-0 active:scale-95 disabled:opacity-50"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Chat Messages Log */}
      <div className="flex-1 p-6 overflow-y-auto space-y-4">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex items-start gap-3 ${
              message.role === 'user' ? 'flex-row-reverse' : 'flex-row'
            }`}
          >
            <div
              className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                message.role === 'user'
                  ? 'bg-slate-900 text-white'
                  : 'bg-indigo-50 text-indigo-700 border border-indigo-100'
              }`}
            >
              {message.role === 'user' ? (
                <User className="w-4 h-4" />
              ) : (
                <Bot className="w-4 h-4" />
              )}
            </div>

            <div
              className={`max-w-2xl rounded-2xl p-4 space-y-1.5 shadow-sm ${
                message.role === 'user'
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-50/80 border border-slate-200/80 text-slate-800'
              }`}
            >
              {message.role === 'user' ? (
                <p className="text-xs text-white leading-relaxed font-medium">
                  {message.content}
                </p>
              ) : (
                renderFormattedText(message.content)
              )}

              <div
                className={`flex items-center justify-between pt-1 text-[10px] ${
                  message.role === 'user' ? 'text-slate-400' : 'text-slate-400'
                }`}
              >
                <span>{message.timestamp}</span>
                {message.role === 'assistant' && (
                  <button
                    onClick={() => handleCopy(message.id, message.content)}
                    className="p-1 hover:text-slate-700 transition-colors"
                    title="Copy response"
                  >
                    {copiedId === message.id ? (
                      <Check className="w-3 h-3 text-emerald-600" />
                    ) : (
                      <Copy className="w-3 h-3" />
                    )}
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-700 border border-indigo-100 flex items-center justify-center shrink-0">
              <Bot className="w-4 h-4" />
            </div>
            <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 flex items-center gap-2 text-xs text-slate-500">
              <Sparkles className="w-3.5 h-3.5 animate-spin text-indigo-600" />
              <span>Finley is calculating your financial projection...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Bar */}
      <div className="p-4 border-t border-slate-200 bg-white">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          className="flex items-center gap-2"
        >
          <input
            type="text"
            placeholder={`Ask Finley about your budget, "what if" cuts, or savings goals...`}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={isLoading}
            className="flex-1 px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={!input.trim() || isLoading}
            className="px-4 py-2.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 active:scale-98 rounded-xl shadow-sm transition-all disabled:opacity-40 flex items-center gap-1.5"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Ask</span>
          </button>
        </form>
      </div>
    </div>
  );
};
