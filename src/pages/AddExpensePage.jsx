import { useState, useCallback } from 'react';
import { format } from 'date-fns';
import { ChevronDown, ChevronUp, Minus, Plus } from 'lucide-react';
import useStore from '../store/useStore';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES, getCategoryById } from '../utils/categories';
import { formatMoney } from '../utils/helpers';

const QUICK_AMOUNTS = [10, 20, 50, 100, 200];

export default function AddExpensePage() {
  const addTransaction = useStore((s) => s.addTransaction);
  const transactions = useStore((s) => s.transactions);
  const user = useStore((s) => s.user);

  const [mode, setMode] = useState('expense'); // 'expense' | 'income'
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [showDetails, setShowDetails] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [lastSavedCategory, setLastSavedCategory] = useState(null);

  const displayCategories = mode === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;

  const todayStr = format(new Date(), 'yyyy-MM-dd');
  const todayTransactions = transactions
    .filter(
      (t) =>
        t.userId === user?.id &&
        t.date === todayStr
    )
    .sort((a, b) => (b.time || '').localeCompare(a.time || ''))
    .slice(0, 5);

  const handleAmountChange = (e) => {
    const val = e.target.value.replace(/[^\d.]/g, '');
    if (val === '' || /^\d*\.?\d{0,2}$/.test(val)) {
      setAmount(val);
    }
  };

  const handleQuickAmount = (quickAmt) => {
    setAmount((prev) => {
      const current = parseFloat(prev) || 0;
      return String(current + quickAmt);
    });
  };

  const handleCategorySave = useCallback(
    (categoryId) => {
      const numAmount = parseFloat(amount);
      if (!numAmount || numAmount <= 0) return;

      const now = new Date();
      const cat = getCategoryById(categoryId);

      addTransaction({
        type: mode,
        categoryId,
        amount: numAmount,
        description: cat.name,
        note: note || '',
        date: date || format(now, 'yyyy-MM-dd'),
        time: format(now, 'HH:mm:ss'),
        source: 'manual',
      });

      setShowSuccess(true);
      setLastSavedCategory(categoryId);

      setTimeout(() => {
        setShowSuccess(false);
        setLastSavedCategory(null);
        setAmount('');
        setNote('');
        setDate(format(new Date(), 'yyyy-MM-dd'));
        setShowDetails(false);
      }, 800);
    },
    [amount, note, date, mode, addTransaction]
  );

  const isExpense = mode === 'expense';

  return (
    <div className="pb-4">
      {/* Success overlay */}
      {showSuccess && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center"
          style={{ backgroundColor: 'rgba(0,0,0,0.3)' }}
        >
          <div className="success-check flex flex-col items-center gap-3">
            <div
              className="flex items-center justify-center rounded-full"
              style={{
                width: 96,
                height: 96,
                backgroundColor: isExpense ? 'var(--accent-red)' : 'var(--accent-green)',
              }}
            >
              <span className="text-5xl text-white leading-none select-none">
                &#10003;
              </span>
            </div>
            {lastSavedCategory && (
              <span
                className="text-lg font-semibold"
                style={{ color: 'var(--text-primary)' }}
              >
                {getCategoryById(lastSavedCategory).icon}{' '}
                {getCategoryById(lastSavedCategory).name}
              </span>
            )}
          </div>
        </div>
      )}

      {/* Mode toggle: Расход / Доход */}
      <div
        className="flex rounded-xl p-1 mb-5"
        style={{ backgroundColor: 'var(--bg-tertiary)' }}
      >
        <button
          onClick={() => setMode('expense')}
          className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-lg text-sm font-semibold transition-all"
          style={{
            backgroundColor: isExpense ? 'var(--accent-red)' : 'transparent',
            color: isExpense ? '#fff' : 'var(--text-muted)',
            border: 'none',
            cursor: 'pointer',
          }}
        >
          <Minus size={16} />
          Расход
        </button>
        <button
          onClick={() => setMode('income')}
          className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-lg text-sm font-semibold transition-all"
          style={{
            backgroundColor: !isExpense ? 'var(--accent-green)' : 'transparent',
            color: !isExpense ? '#fff' : 'var(--text-muted)',
            border: 'none',
            cursor: 'pointer',
          }}
        >
          <Plus size={16} />
          Доход
        </button>
      </div>

      {/* Big amount input */}
      <div className="flex flex-col items-center mb-4">
        <div className="relative w-full flex justify-center items-center">
          <span
            className="text-3xl font-bold mr-2"
            style={{
              color: amount ? (isExpense ? 'var(--accent-red)' : 'var(--accent-green)') : 'var(--text-muted)',
            }}
          >
            ₪
          </span>
          <input
            type="text"
            inputMode="decimal"
            value={amount}
            onChange={handleAmountChange}
            placeholder="0"
            className="text-center font-bold outline-none"
            style={{
              fontSize: 48,
              fontVariantNumeric: 'tabular-nums',
              backgroundColor: 'transparent',
              color: amount ? 'var(--text-primary)' : 'var(--text-muted)',
              border: 'none',
              caretColor: isExpense ? 'var(--accent-red)' : 'var(--accent-green)',
              width: '70%',
            }}
          />
        </div>
      </div>

      {/* Quick amount buttons */}
      <div className="flex items-center justify-center gap-2 mb-5 flex-wrap">
        {QUICK_AMOUNTS.map((qa) => (
          <button
            key={qa}
            onClick={() => handleQuickAmount(qa)}
            className="transition-all duration-150 active:scale-95 select-none"
            style={{
              padding: '6px 14px',
              borderRadius: 9999,
              border: '1px solid var(--border-primary)',
              backgroundColor: 'var(--bg-secondary)',
              color: 'var(--text-primary)',
              fontSize: 13,
              fontWeight: 500,
              cursor: 'pointer',
            }}
          >
            {qa}₪
          </button>
        ))}
      </div>

      {/* Category grid */}
      <div className="mb-4">
        <p
          className="text-xs font-medium mb-3 uppercase tracking-wider"
          style={{ color: 'var(--text-muted)' }}
        >
          {isExpense ? 'Категория расхода' : 'Тип дохода'}
        </p>
        <div
          className="grid gap-2"
          style={{ gridTemplateColumns: `repeat(${isExpense ? 4 : 3}, 1fr)` }}
        >
          {displayCategories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => handleCategorySave(cat.id)}
              disabled={!amount || parseFloat(amount) <= 0}
              className="flex flex-col items-center justify-center gap-1 transition-all duration-150 active:scale-90 disabled:opacity-40 disabled:cursor-not-allowed select-none"
              style={{
                width: '100%',
                height: 72,
                borderRadius: 16,
                backgroundColor: 'var(--bg-tertiary)',
                border: '1px solid var(--border-primary)',
                cursor: amount && parseFloat(amount) > 0 ? 'pointer' : 'not-allowed',
              }}
            >
              <span className="text-xl leading-none">{cat.icon}</span>
              <span
                className="text-[11px] font-medium leading-tight text-center px-1"
                style={{
                  color: 'var(--text-secondary)',
                  maxWidth: '100%',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {cat.name}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Expandable details section */}
      <div
        className="rounded-2xl mb-4 overflow-hidden"
        style={{
          backgroundColor: 'var(--bg-secondary)',
          border: '1px solid var(--border-primary)',
        }}
      >
        <button
          onClick={() => setShowDetails(!showDetails)}
          className="w-full flex items-center justify-between px-4 py-3 select-none"
          style={{
            backgroundColor: 'transparent',
            border: 'none',
            cursor: 'pointer',
            color: 'var(--text-secondary)',
          }}
        >
          <span className="text-sm font-medium">Подробнее</span>
          {showDetails ? (
            <ChevronUp size={18} style={{ color: 'var(--text-muted)' }} />
          ) : (
            <ChevronDown size={18} style={{ color: 'var(--text-muted)' }} />
          )}
        </button>

        {showDetails && (
          <div className="px-4 pb-4 flex flex-col gap-3 slide-up">
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Заметка..."
              className="input-field"
            />
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="input-field"
            />
          </div>
        )}
      </div>

      {/* Recent transactions today */}
      {todayTransactions.length > 0 && (
        <div>
          <p
            className="text-xs font-medium mb-2 uppercase tracking-wider"
            style={{ color: 'var(--text-muted)' }}
          >
            Сегодня
          </p>
          <div
            className="rounded-2xl overflow-hidden"
            style={{
              backgroundColor: 'var(--bg-secondary)',
              border: '1px solid var(--border-primary)',
            }}
          >
            {todayTransactions.map((tx, idx) => {
              const cat = getCategoryById(tx.categoryId);
              const txIsIncome = tx.type === 'income';
              return (
                <div
                  key={tx.id}
                  className="flex items-center gap-3 px-4 py-3"
                  style={{
                    borderBottom:
                      idx < todayTransactions.length - 1
                        ? '1px solid var(--border-primary)'
                        : 'none',
                  }}
                >
                  <div
                    className="flex items-center justify-center shrink-0 rounded-xl"
                    style={{
                      width: 36,
                      height: 36,
                      backgroundColor: 'var(--bg-tertiary)',
                    }}
                  >
                    <span className="text-base leading-none">{cat.icon}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p
                      className="text-sm font-medium truncate"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {tx.description || cat.name}
                    </p>
                    {tx.time && (
                      <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                        {tx.time.substring(0, 5)}
                      </p>
                    )}
                  </div>
                  <span
                    className="text-sm font-semibold shrink-0"
                    style={{
                      color: txIsIncome ? 'var(--accent-green)' : 'var(--accent-red)',
                      fontVariantNumeric: 'tabular-nums',
                    }}
                  >
                    {txIsIncome ? '+' : '-'}{formatMoney(tx.amount)} ₪
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
