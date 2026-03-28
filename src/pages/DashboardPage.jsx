import { useState, useMemo } from 'react';
import { ChevronLeft, ChevronRight, TrendingUp, TrendingDown, Wallet, X, ArrowLeft, Receipt, CreditCard } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import useStore from '../store/useStore';
import { formatMoney, formatDate, formatTime, getCurrentMonth, getMonthLabel, shiftMonth } from '../utils/helpers';
import { getCategoryById } from '../utils/categories';

function MonthSelector({ month, onChangeMonth }) {
  const label = getMonthLabel(month);
  const capitalizedLabel = label.charAt(0).toUpperCase() + label.slice(1);

  return (
    <div className="flex items-center justify-between px-2 py-3">
      <button
        onClick={() => onChangeMonth(shiftMonth(month, -1))}
        className="p-2 rounded-xl transition-colors active:scale-95"
        style={{ background: 'transparent', border: 'none', cursor: 'pointer' }}
      >
        <ChevronLeft size={22} style={{ color: 'var(--text-secondary)' }} />
      </button>
      <h2 className="text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>
        {capitalizedLabel}
      </h2>
      <button
        onClick={() => onChangeMonth(shiftMonth(month, 1))}
        className="p-2 rounded-xl transition-colors active:scale-95"
        style={{ background: 'transparent', border: 'none', cursor: 'pointer' }}
      >
        <ChevronRight size={22} style={{ color: 'var(--text-secondary)' }} />
      </button>
    </div>
  );
}

function SummaryCard({ income, expenses, balance }) {
  return (
    <div className="neo-card slide-up gradient-card border-none" style={{ padding: '28px' }}>
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-1 z-10">
          <span className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>Доступный баланс</span>
          <span className="text-4xl font-extrabold tracking-tight" style={{ color: balance >= 0 ? 'var(--text-primary)' : 'var(--accent-red)' }}>
            {balance >= 0 ? '' : '-'}{formatMoney(Math.abs(balance))} ₪
          </span>
        </div>
        
        <div className="flex items-center gap-6 z-10">
          <div className="flex flex-col gap-1 flex-1">
            <span className="text-xs font-medium uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>Доходы</span>
            <span className="text-lg font-bold" style={{ color: 'var(--accent-green)' }}>
              +{formatMoney(income)} ₪
            </span>
          </div>
          
          <div className="w-px h-10" style={{ background: 'var(--border-primary)' }} />
          
          <div className="flex flex-col gap-1 flex-1">
            <span className="text-xs font-medium uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>Расходы</span>
            <span className="text-lg font-bold" style={{ color: 'var(--accent-red)' }}>
              -{formatMoney(expenses)} ₪
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

function CustomTooltip({ active, payload, totalExpenses }) {
  if (!active || !payload || !payload.length) return null;
  const { name, value, fill } = payload[0];
  const pct = totalExpenses > 0 ? ((value / totalExpenses) * 100).toFixed(1) : 0;

  return (
    <div
      className="rounded-xl px-3 py-2 shadow-lg"
      style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-primary)' }}
    >
      <div className="flex items-center gap-2 mb-1">
        <span className="w-3 h-3 rounded-full inline-block shrink-0" style={{ backgroundColor: fill }} />
        <span className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{name}</span>
      </div>
      <div className="text-sm" style={{ color: 'var(--text-secondary)' }}>
        {formatMoney(value)} ₪ · {pct}%
      </div>
    </div>
  );
}

function DonutChart({ categoryData, totalExpenses, onCategoryClick }) {
  const chartData = useMemo(() =>
    categoryData.map(item => {
      const cat = getCategoryById(item.categoryId);
      return {
        categoryId: item.categoryId,
        name: cat.name,
        value: item.amount,
        color: cat.color,
        icon: cat.icon,
      };
    }), [categoryData]
  );

  if (chartData.length === 0) return null;

  return (
    <div className="neo-card slide-up">
      <h3 className="text-base font-semibold mb-4" style={{ color: 'var(--text-primary)' }}>
        Куда ушли деньги
      </h3>
      <div className="relative w-full" style={{ height: 220 }}>
        <ResponsiveContainer width="100%" height="100%" minWidth={1} minHeight={1}>
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={90}
              paddingAngle={2}
              dataKey="value"
              stroke="none"
              style={{ cursor: 'pointer' }}
              onClick={(_, idx) => onCategoryClick(chartData[idx].categoryId)}
            >
              {chartData.map((entry, idx) => (
                <Cell key={idx} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip
              content={<CustomTooltip totalExpenses={totalExpenses} />}
              wrapperStyle={{ outline: 'none' }}
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>Итого</span>
          <span className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
            {formatMoney(totalExpenses)} ₪
          </span>
        </div>
      </div>
    </div>
  );
}

function TopCategories({ categoryData, totalExpenses, onCategoryClick }) {
  const top = categoryData.slice(0, 7);
  if (top.length === 0) return null;

  return (
    <div className="neo-card slide-up">
      <h3 className="text-base font-semibold mb-3" style={{ color: 'var(--text-primary)' }}>
        Топ категории
      </h3>
      <div className="flex flex-col gap-3">
        {top.map(item => {
          const cat = getCategoryById(item.categoryId);
          const pct = totalExpenses > 0 ? (item.amount / totalExpenses) * 100 : 0;

          return (
            <button
              key={item.categoryId}
              onClick={() => onCategoryClick(item.categoryId)}
              className="flex flex-col gap-1.5 w-full text-left rounded-xl p-2 -m-2 transition-colors cursor-pointer"
              style={{ background: 'transparent', border: 'none' }}
              onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-tertiary)'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-lg shrink-0">{cat.icon}</span>
                  <span className="text-sm truncate" style={{ color: 'var(--text-primary)' }}>
                    {cat.name}
                  </span>
                </div>
                <div className="flex items-center gap-2 shrink-0 ml-2">
                  <span className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                    {formatMoney(item.amount)} ₪
                  </span>
                  <span className="text-xs w-10 text-right" style={{ color: 'var(--text-secondary)' }}>
                    {pct.toFixed(1)}%
                  </span>
                </div>
              </div>
              <div
                className="w-full h-1.5 rounded-full overflow-hidden"
                style={{ backgroundColor: 'var(--bg-tertiary)' }}
              >
                <div
                  className="h-full rounded-full transition-all duration-500 ease-out"
                  style={{ width: `${Math.min(pct, 100)}%`, backgroundColor: cat.color }}
                />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function DetailRow({ label, value }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-sm" style={{ color: 'var(--text-muted)' }}>{label}</span>
      <span className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{value}</span>
    </div>
  );
}

function CategoryDetail({ categoryId, transactions, onClose }) {
  const cat = getCategoryById(categoryId);
  const getReceiptById = useStore(s => s.getReceiptById);
  const [selectedTx, setSelectedTx] = useState(null);
  const [viewingReceipt, setViewingReceipt] = useState(null);

  const filtered = transactions
    .filter(t => t.categoryId === categoryId)
    .sort((a, b) => {
      const dateCmp = b.date.localeCompare(a.date);
      if (dateCmp !== 0) return dateCmp;
      return (b.time || '').localeCompare(a.time || '');
    });

  const total = filtered.reduce((sum, t) => sum + Number(t.amount), 0);

  const groups = {};
  filtered.forEach(t => {
    if (!groups[t.date]) groups[t.date] = [];
    groups[t.date].push(t);
  });
  const groupedEntries = Object.entries(groups).sort(([a], [b]) => b.localeCompare(a));

  const getAmountColor = (type) => {
    if (type === 'income') return 'var(--accent-green)';
    if (type === 'deduction') return 'var(--accent-purple)';
    return 'var(--accent-red)';
  };

  const getAmountPrefix = (type) => {
    if (type === 'income') return '+';
    return '-';
  };

  // Receipt viewer
  if (viewingReceipt) {
    return (
      <div
        className="fixed inset-0 z-50 fade-in"
        style={{ backgroundColor: 'var(--bg-primary)' }}
      >
        <div
          className="flex flex-col mx-auto"
          style={{ maxWidth: 430, height: '100dvh' }}
        >
          <div
            className="flex items-center gap-3 px-4 py-4 shrink-0"
            style={{ borderBottom: '1px solid var(--border-primary)' }}
          >
            <button
              onClick={() => setViewingReceipt(null)}
              className="p-2 rounded-xl"
              style={{ background: 'var(--bg-tertiary)', border: 'none', cursor: 'pointer' }}
            >
              <ArrowLeft size={18} style={{ color: 'var(--text-secondary)' }} />
            </button>
            <div className="flex-1 min-w-0">
              <h3 className="text-base font-semibold" style={{ color: 'var(--text-primary)' }}>
                {viewingReceipt.store || 'Чек'}
              </h3>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                {viewingReceipt.date}{viewingReceipt.time ? ` · ${viewingReceipt.time}` : ''}
                {viewingReceipt.total ? ` · ${formatMoney(viewingReceipt.total)} ₪` : ''}
              </p>
            </div>
          </div>

          <div
            className="flex-1 px-4 py-4"
            style={{ overflowY: 'auto', WebkitOverflowScrolling: 'touch' }}
          >
            {viewingReceipt.image ? (
              <img
                src={viewingReceipt.image}
                alt="Чек"
                className="w-full rounded-xl"
                style={{ border: '1px solid var(--border-primary)' }}
              />
            ) : (
              <div className="flex flex-col items-center justify-center py-16">
                <Receipt size={48} style={{ color: 'var(--text-muted)' }} />
                <p className="text-sm mt-3" style={{ color: 'var(--text-muted)' }}>
                  Фото чека недоступно
                </p>
              </div>
            )}

            {viewingReceipt.items && viewingReceipt.items.length > 0 && (
              <div className="mt-4">
                <p
                  className="text-xs font-semibold uppercase tracking-wider mb-2"
                  style={{ color: 'var(--text-muted)' }}
                >
                  Товары ({viewingReceipt.items.length})
                </p>
                <div
                  className="rounded-2xl overflow-hidden"
                  style={{ backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-primary)' }}
                >
                  {viewingReceipt.items.map((item, idx) => {
                    const itemCat = getCategoryById(item.categoryId);
                    return (
                      <div
                        key={idx}
                        className="flex items-center gap-3 px-4 py-3"
                        style={{
                          borderBottom: idx < viewingReceipt.items.length - 1 ? '1px solid var(--border-primary)' : 'none',
                        }}
                      >
                        <span className="text-sm shrink-0">{itemCat.icon}</span>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate" style={{ color: 'var(--text-primary)' }}>
                            {item.name_ru}
                          </p>
                          {item.name_he && (
                            <p className="text-xs truncate" style={{ color: 'var(--text-muted)' }}>
                              {item.name_he}
                            </p>
                          )}
                        </div>
                        <div className="text-right shrink-0">
                          <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                            {(item.price * item.quantity).toFixed(2)} ₪
                          </p>
                          {item.quantity !== 1 && (
                            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                              {item.quantity} × {item.price.toFixed(2)}
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
            <div className="h-6" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 z-50 fade-in"
      style={{ backgroundColor: 'var(--bg-primary)' }}
    >
      <div
        className="flex flex-col mx-auto"
        style={{ maxWidth: 430, height: '100dvh' }}
      >
        {/* Header */}
        <div
          className="flex items-center gap-3 px-4 py-4 shrink-0"
          style={{ borderBottom: '1px solid var(--border-primary)' }}
        >
          <button
            onClick={onClose}
            className="p-2 rounded-xl"
            style={{ background: 'var(--bg-tertiary)', border: 'none', cursor: 'pointer' }}
          >
            <ArrowLeft size={18} style={{ color: 'var(--text-secondary)' }} />
          </button>
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center text-xl shrink-0"
            style={{ backgroundColor: cat.color + '20' }}
          >
            {cat.icon}
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="text-base font-semibold" style={{ color: 'var(--text-primary)' }}>
              {cat.name}
            </h3>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              {filtered.length} {filtered.length === 1 ? 'запись' : filtered.length < 5 ? 'записи' : 'записей'}
            </p>
          </div>
          <div className="text-right shrink-0">
            <p className="text-lg font-bold" style={{ color: 'var(--accent-red)' }}>
              {formatMoney(total)} ₪
            </p>
          </div>
        </div>

        {/* Scrollable transaction list */}
        <div
          className="flex-1 px-4 py-3"
          style={{ overflowY: 'auto', WebkitOverflowScrolling: 'touch' }}
        >
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center py-12">
              <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Нет транзакций</p>
            </div>
          ) : (
            <div className="flex flex-col gap-4 pb-6">
              {groupedEntries.map(([date, items]) => (
                <div key={date}>
                  <p
                    className="text-xs font-semibold uppercase tracking-wider mb-2"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    {formatDate(date)}
                  </p>
                  <div
                    className="rounded-2xl overflow-hidden"
                    style={{ backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-primary)' }}
                  >
                    {items.map((tx, idx) => (
                      <div
                        key={tx.id}
                        className="flex items-center gap-3 px-4 py-3 cursor-pointer transition-colors"
                        style={{
                          borderBottom: idx < items.length - 1 ? '1px solid var(--border-primary)' : 'none',
                        }}
                        onClick={() => setSelectedTx(tx)}
                      >
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5">
                            <p className="text-sm font-medium truncate" style={{ color: 'var(--text-primary)' }}>
                              {tx.description || cat.name}
                            </p>
                            {tx.receiptId && (
                              <Receipt size={12} className="shrink-0" style={{ color: 'var(--accent-blue)' }} />
                            )}
                          </div>
                          <div className="flex items-center gap-2 mt-0.5">
                            {tx.time && (
                              <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                                {formatTime(tx.time)}
                              </span>
                            )}
                            {tx.source && tx.source !== 'manual' && (
                              <span
                                className="text-[10px] px-1.5 py-0.5 rounded-md font-medium"
                                style={{
                                  backgroundColor: 'var(--bg-tertiary)',
                                  color: 'var(--text-muted)',
                                }}
                              >
                                {tx.source === 'receipt' ? 'чек' : tx.source === 'payslip' ? 'тлуш' : tx.source}
                              </span>
                            )}
                          </div>
                        </div>
                        <span
                          className="text-sm font-semibold shrink-0"
                          style={{
                            color: getAmountColor(tx.type),
                            fontVariantNumeric: 'tabular-nums',
                          }}
                        >
                          {getAmountPrefix(tx.type)}{formatMoney(tx.amount)} ₪
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Transaction detail modal */}
      {selectedTx && (
        <div
          className="fixed inset-0 z-[60] flex items-end justify-center"
          style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
          onClick={() => setSelectedTx(null)}
        >
          <div
            className="w-full slide-up rounded-t-2xl p-5 flex flex-col gap-4"
            style={{ backgroundColor: 'var(--bg-secondary)', maxWidth: 430, maxHeight: '80vh', overflowY: 'auto', WebkitOverflowScrolling: 'touch' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>
                Детали транзакции
              </h3>
              <button
                onClick={() => setSelectedTx(null)}
                className="w-8 h-8 rounded-full flex items-center justify-center shrink-0"
                style={{ backgroundColor: 'var(--bg-tertiary)', border: 'none', cursor: 'pointer' }}
              >
                <X size={16} style={{ color: 'var(--text-secondary)' }} />
              </button>
            </div>

            {(() => {
              const txCat = getCategoryById(selectedTx.categoryId);
              const hasReceipt = selectedTx.receiptId || selectedTx.source === 'receipt';
              return (
                <>
                  <div className="flex items-center gap-3">
                    <div
                      className="w-12 h-12 rounded-xl flex items-center justify-center text-xl shrink-0"
                      style={{ backgroundColor: txCat.color + '18' }}
                    >
                      {txCat.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-base font-semibold truncate" style={{ color: 'var(--text-primary)' }}>
                        {selectedTx.description || txCat.name}
                      </p>
                      <p className="text-sm" style={{ color: 'var(--text-muted)' }}>{txCat.name}</p>
                    </div>
                    <p className="text-xl font-bold shrink-0" style={{ color: getAmountColor(selectedTx.type) }}>
                      {getAmountPrefix(selectedTx.type)}{formatMoney(selectedTx.amount)} ₪
                    </p>
                  </div>

                  <div className="h-px" style={{ backgroundColor: 'var(--border-primary)' }} />

                  <div className="flex flex-col gap-3">
                    <DetailRow label="Тип" value={
                      selectedTx.type === 'income' ? 'Доход' :
                      selectedTx.type === 'deduction' ? 'Отчисление' : 'Расход'
                    } />
                    <DetailRow label="Категория" value={`${txCat.icon} ${txCat.name}`} />
                    <DetailRow label="Дата" value={formatDate(selectedTx.date)} />
                    {selectedTx.time && <DetailRow label="Время" value={formatTime(selectedTx.time)} />}
                    {selectedTx.source && <DetailRow label="Источник" value={
                      selectedTx.source === 'receipt' ? 'Скан чека' :
                      selectedTx.source === 'payslip' ? 'Скан тлуша' : 'Вручную'
                    } />}
                  </div>

                  {hasReceipt && (
                    <>
                      <div className="h-px" style={{ backgroundColor: 'var(--border-primary)' }} />
                      <button
                        onClick={() => {
                          let receipt = null;
                          if (selectedTx.receiptId) {
                            receipt = getReceiptById(selectedTx.receiptId);
                          }
                          setViewingReceipt(receipt || { id: selectedTx.receiptId || 'unknown', store: 'Чек', image: null, items: [] });
                          setSelectedTx(null);
                        }}
                        className="flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold transition-opacity"
                        style={{
                          backgroundColor: 'var(--accent-blue)',
                          color: '#fff',
                          border: 'none',
                          cursor: 'pointer',
                        }}
                      >
                        <Receipt size={16} />
                        Посмотреть чек
                      </button>
                    </>
                  )}
                </>
              );
            })()}
          </div>
        </div>
      )}
    </div>
  );
}

function EmptyState() {
  return (
    <div className="neo-card slide-up flex flex-col items-center justify-center py-12 text-center">
      <div className="text-5xl mb-4">📊</div>
      <h3 className="text-lg font-semibold mb-2" style={{ color: 'var(--text-primary)' }}>
        Нет данных за этот месяц
      </h3>
      <p className="text-sm max-w-xs" style={{ color: 'var(--text-secondary)' }}>
        Добавьте транзакции, чтобы увидеть статистику расходов и доходов
      </p>
    </div>
  );
}

export default function DashboardPage() {
  const [month, setMonth] = useState(getCurrentMonth);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const navigate = useNavigate();

  const getMonthSummary = useStore(s => s.getMonthSummary);
  const getExpensesByCategory = useStore(s => s.getExpensesByCategory);
  const getMonthTransactions = useStore(s => s.getMonthTransactions);
  const getObligationsSummary = useStore(s => s.getObligationsSummary);

  const summary = useMemo(() => getMonthSummary(month), [month, getMonthSummary]);
  const categoryData = useMemo(() => getExpensesByCategory(month), [month, getExpensesByCategory]);
  const transactions = useMemo(() => getMonthTransactions(month), [month, getMonthTransactions]);
  const obligations = useMemo(() => getObligationsSummary(), [getObligationsSummary]);

  const hasData = transactions.length > 0;
  const totalExpenses = summary.expenses;
  const freeSpending = summary.income > 0 ? summary.income - obligations.total : null;

  const handleCategoryClick = (categoryId) => {
    setSelectedCategory(categoryId);
  };

  return (
    <div>
      <div className="pt-2">
        <MonthSelector month={month} onChangeMonth={setMonth} />

        {hasData ? (
          <div className="flex flex-col gap-4 mt-2">
            <SummaryCard
              income={summary.income}
              expenses={summary.expenses}
              balance={summary.balance}
            />

            {/* Obligations compact block */}
            {obligations.total > 0 && (
              <button
                onClick={() => navigate('/obligations')}
                className="neo-card slide-up flex items-center gap-3 w-full text-left cursor-pointer transition-opacity"
                style={{ border: 'none' }}
              >
                <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: '#7C3AED20' }}>
                  <CreditCard size={20} style={{ color: '#7C3AED' }} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>Обязательства</span>
                    <span className="text-sm font-bold" style={{ color: 'var(--accent-red)' }}>{formatMoney(obligations.total)} ₪/мес</span>
                  </div>
                  {freeSpending !== null && (
                    <div className="flex items-center justify-between mt-1">
                      <span className="text-xs" style={{ color: 'var(--text-muted)' }}>На свободные траты:</span>
                      <span className="text-xs font-semibold" style={{ color: freeSpending >= 0 ? 'var(--accent-green)' : 'var(--accent-red)' }}>
                        {formatMoney(freeSpending)} ₪
                      </span>
                    </div>
                  )}
                </div>
                <ChevronRight size={16} className="shrink-0" style={{ color: 'var(--text-muted)' }} />
              </button>
            )}

            {totalExpenses > 0 && (
              <>
                <DonutChart
                  categoryData={categoryData}
                  totalExpenses={totalExpenses}
                  onCategoryClick={handleCategoryClick}
                />
                <TopCategories
                  categoryData={categoryData}
                  totalExpenses={totalExpenses}
                  onCategoryClick={handleCategoryClick}
                />
              </>
            )}
          </div>
        ) : (
          <div className="mt-6">
            <EmptyState />
          </div>
        )}
      </div>

      {/* Category detail bottom sheet */}
      {selectedCategory && (
        <CategoryDetail
          categoryId={selectedCategory}
          transactions={transactions}
          onClose={() => setSelectedCategory(null)}
        />
      )}
    </div>
  );
}
