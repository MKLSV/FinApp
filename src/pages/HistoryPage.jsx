import { useState, useMemo } from 'react';
import { Search, Filter, Trash2, X, Receipt, ArrowLeft } from 'lucide-react';
import useStore from '../store/useStore';
import { formatMoney, formatDate, formatTime, groupTransactionsByDate } from '../utils/helpers';
import { getCategoryById, ALL_CATEGORIES, EXPENSE_CATEGORIES, DEDUCTION_CATEGORIES, INCOME_CATEGORIES } from '../utils/categories';

const TYPE_FILTERS = [
  { key: 'all', label: 'Все' },
  { key: 'expense', label: 'Расходы' },
  { key: 'income', label: 'Доходы' },
  { key: 'deduction', label: 'Отчисления' },
  { key: 'receipt', label: 'Чеки' },
];

export default function HistoryPage() {
  const getUserTransactions = useStore((s) => s.getUserTransactions);
  const deleteTransaction = useStore((s) => s.deleteTransaction);
  const getReceiptById = useStore((s) => s.getReceiptById);

  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [showCategoryFilter, setShowCategoryFilter] = useState(false);
  const [selectedTx, setSelectedTx] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [viewingReceipt, setViewingReceipt] = useState(null);

  const allTransactions = getUserTransactions();

  // Filter transactions
  const filtered = useMemo(() => {
    let items = [...allTransactions];

    // Type filter
    if (typeFilter === 'receipt') {
      items = items.filter((t) => t.receiptId);
    } else if (typeFilter !== 'all') {
      items = items.filter((t) => t.type === typeFilter);
    }

    // Category filter
    if (categoryFilter) {
      items = items.filter((t) => t.categoryId === categoryFilter);
    }

    // Search filter
    if (search.trim()) {
      const q = search.toLowerCase().trim();
      items = items.filter((t) => {
        const cat = getCategoryById(t.categoryId);
        const desc = (t.description || '').toLowerCase();
        const catName = (cat.name || '').toLowerCase();
        return desc.includes(q) || catName.includes(q);
      });
    }

    return items;
  }, [allTransactions, typeFilter, categoryFilter, search]);

  const grouped = useMemo(() => groupTransactionsByDate(filtered), [filtered]);

  // Category options for the dropdown (based on current type filter)
  const categoryOptions = useMemo(() => {
    if (typeFilter === 'expense') return EXPENSE_CATEGORIES;
    if (typeFilter === 'income') return INCOME_CATEGORIES;
    if (typeFilter === 'deduction') return DEDUCTION_CATEGORIES;
    return ALL_CATEGORIES;
  }, [typeFilter]);

  const handleDelete = (id) => {
    setDeletingId(id);
    setTimeout(() => {
      deleteTransaction(id);
      setDeletingId(null);
      setSelectedTx(null);
    }, 300);
  };

  const getAmountColor = (type) => {
    if (type === 'income') return 'var(--accent-green)';
    if (type === 'deduction') return 'var(--accent-purple)';
    return 'var(--accent-red)';
  };

  const getAmountPrefix = (type) => {
    if (type === 'income') return '+';
    return '-';
  };

  return (
    <div>
      {/* Header */}
      <div className="pt-4 pb-2">
        <h1 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>
          История
        </h1>
        <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>
          {allTransactions.length} транзакций
        </p>
      </div>

      {/* Search bar */}
      <div className="mt-2">
        <div className="relative">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2"
            style={{ color: 'var(--text-muted)' }}
          />
          <input
            type="text"
            placeholder="Поиск по описанию..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-field w-full pl-10 pr-10"
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              className="absolute right-3 top-1/2 -translate-y-1/2"
              style={{ color: 'var(--text-muted)' }}
            >
              <X size={16} />
            </button>
          )}
        </div>
      </div>

      {/* Type filter chips */}
      <div className="mt-3 flex gap-2 overflow-x-auto" style={{ scrollbarWidth: 'none' }}>
        {TYPE_FILTERS.map((f) => (
          <button
            key={f.key}
            onClick={() => { setTypeFilter(f.key); setCategoryFilter(''); }}
            className="shrink-0 px-4 py-2 rounded-xl text-sm font-medium transition-all flex items-center gap-1.5"
            style={{
              backgroundColor: typeFilter === f.key
                ? (f.key === 'receipt' ? 'var(--accent-orange, #f59e0b)' : 'var(--accent-blue)')
                : 'var(--bg-tertiary)',
              color: typeFilter === f.key ? '#fff' : 'var(--text-secondary)',
              border: typeFilter === f.key ? 'none' : '1px solid var(--border-primary)',
            }}
          >
            {f.key === 'receipt' && <Receipt size={14} />}
            {f.label}
          </button>
        ))}

        {/* Category filter toggle */}
        <button
          onClick={() => setShowCategoryFilter(!showCategoryFilter)}
          className="shrink-0 px-3 py-2 rounded-xl text-sm font-medium flex items-center gap-1.5 transition-all"
          style={{
            backgroundColor: categoryFilter ? 'var(--accent-purple)' : 'var(--bg-tertiary)',
            color: categoryFilter ? '#fff' : 'var(--text-secondary)',
            border: categoryFilter ? 'none' : '1px solid var(--border-primary)',
          }}
        >
          <Filter size={14} />
          {categoryFilter ? getCategoryById(categoryFilter).name : 'Категория'}
        </button>
      </div>

      {/* Category dropdown */}
      {showCategoryFilter && (
        <div className="mt-2 fade-in">
          <div className="neo-card p-2 flex flex-col gap-0.5" style={{ maxHeight: 240, overflowY: 'auto' }}>
            <button
              onClick={() => { setCategoryFilter(''); setShowCategoryFilter(false); }}
              className="text-left px-3 py-2 rounded-lg text-sm transition-colors"
              style={{
                backgroundColor: !categoryFilter ? 'var(--accent-blue)' : 'transparent',
                color: !categoryFilter ? '#fff' : 'var(--text-primary)',
              }}
            >
              Все категории
            </button>
            {categoryOptions.map((c) => (
              <button
                key={c.id}
                onClick={() => { setCategoryFilter(c.id); setShowCategoryFilter(false); }}
                className="text-left px-3 py-2 rounded-lg text-sm flex items-center gap-2 transition-colors"
                style={{
                  backgroundColor: categoryFilter === c.id ? 'var(--accent-blue)' : 'transparent',
                  color: categoryFilter === c.id ? '#fff' : 'var(--text-primary)',
                }}
              >
                <span>{c.icon}</span>
                <span>{c.name}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Transaction list */}
      <div className="mt-4 flex flex-col gap-4">
        {grouped.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 gap-3">
            <div
              className="w-16 h-16 rounded-2xl flex items-center justify-center text-2xl"
              style={{ backgroundColor: 'var(--bg-tertiary)' }}
            >
              &#128269;
            </div>
            <p className="text-base font-medium" style={{ color: 'var(--text-primary)' }}>
              {allTransactions.length === 0 ? 'Нет транзакций' : 'Ничего не найдено'}
            </p>
            <p className="text-sm text-center" style={{ color: 'var(--text-muted)' }}>
              {allTransactions.length === 0
                ? 'Добавьте первую транзакцию или отсканируйте чек'
                : 'Попробуйте изменить фильтры или поисковый запрос'}
            </p>
          </div>
        ) : typeFilter === 'receipt' ? (
          /* Receipt-grouped view */
          (() => {
            // Group filtered transactions by receiptId
            const receiptGroups = {};
            filtered.forEach((tx) => {
              const key = tx.receiptId || 'no-receipt';
              if (!receiptGroups[key]) receiptGroups[key] = [];
              receiptGroups[key].push(tx);
            });
            const receiptEntries = Object.entries(receiptGroups).sort(([, a], [, b]) => {
              const dateA = a[0]?.date || '';
              const dateB = b[0]?.date || '';
              return dateB.localeCompare(dateA);
            });

            return receiptEntries.map(([receiptId, items]) => {
              const receipt = getReceiptById(receiptId);
              const total = items.reduce((sum, t) => sum + Number(t.amount), 0);

              return (
                <div key={receiptId} className="flex flex-col gap-1.5">
                  {/* Receipt header */}
                  <div
                    className="flex items-center justify-between mb-1 cursor-pointer rounded-xl px-2 py-2 -mx-2 transition-colors"
                    style={{ background: 'transparent' }}
                    onClick={() => {
                      const r = getReceiptById(receiptId);
                      setViewingReceipt(r || { id: receiptId, store: 'Чек', image: null, items: [] });
                    }}
                    onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-tertiary)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <div
                        className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                        style={{ backgroundColor: 'var(--accent-blue)', opacity: 0.15 }}
                      >
                        <Receipt size={16} style={{ color: 'var(--accent-blue)' }} />
                      </div>
                      <div className="min-w-0">
                        <span className="text-sm font-semibold truncate block" style={{ color: 'var(--text-primary)' }}>
                          {receipt?.store || 'Чек'}
                        </span>
                        <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                          {items[0]?.date ? formatDate(items[0].date) : ''}{items[0]?.time ? ` · ${formatTime(items[0].time)}` : ''} · {items.length} поз.
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-sm font-bold" style={{ color: 'var(--accent-red)' }}>
                        -{formatMoney(total)} ₪
                      </span>
                    </div>
                  </div>

                  {/* Items */}
                  <div className="neo-card p-0 overflow-hidden" style={{ padding: 0 }}>
                    {items.map((tx, idx) => {
                      const cat = getCategoryById(tx.categoryId);
                      const isDeleting = deletingId === tx.id;

                      return (
                        <div
                          key={tx.id}
                          className="flex items-center gap-3 px-4 py-3 cursor-pointer transition-all"
                          style={{
                            borderBottom: idx < items.length - 1 ? '1px solid var(--border-primary)' : 'none',
                            opacity: isDeleting ? 0 : 1,
                            transform: isDeleting ? 'translateX(-100%)' : 'translateX(0)',
                            transition: 'opacity 0.3s, transform 0.3s',
                          }}
                          onClick={() => setSelectedTx(tx)}
                        >
                          <div
                            className="w-10 h-10 rounded-xl flex items-center justify-center text-lg shrink-0"
                            style={{ backgroundColor: cat.color + '18' }}
                          >
                            {cat.icon}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium truncate" style={{ color: 'var(--text-primary)' }}>
                              {tx.description || cat.name}
                            </p>
                            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                              {cat.name}
                            </p>
                          </div>
                          <div className="text-right shrink-0">
                            <p className="text-sm font-semibold" style={{ color: 'var(--accent-red)' }}>
                              -{formatMoney(tx.amount)} ₪
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            });
          })()
        ) : (
          grouped.map((group) => (
            <div key={group.date} className="flex flex-col gap-1.5">
              {/* Date header */}
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                  {group.label}
                </span>
                <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                  {group.items.length} зап.
                </span>
              </div>

              {/* Items */}
              <div className="neo-card p-0 overflow-hidden" style={{ padding: 0 }}>
                {group.items.map((tx, idx) => {
                  const cat = getCategoryById(tx.categoryId);
                  const isDeleting = deletingId === tx.id;

                  return (
                    <div
                      key={tx.id}
                      className="flex items-center gap-3 px-4 py-3 cursor-pointer transition-all"
                      style={{
                        borderBottom: idx < group.items.length - 1 ? '1px solid var(--border-primary)' : 'none',
                        opacity: isDeleting ? 0 : 1,
                        transform: isDeleting ? 'translateX(-100%)' : 'translateX(0)',
                        transition: 'opacity 0.3s, transform 0.3s',
                      }}
                      onClick={() => setSelectedTx(tx)}
                    >
                      {/* Category icon */}
                      <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center text-lg shrink-0"
                        style={{ backgroundColor: cat.color + '18' }}
                      >
                        {cat.icon}
                      </div>

                      {/* Description */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5">
                          <p className="text-sm font-medium truncate" style={{ color: 'var(--text-primary)' }}>
                            {tx.description || cat.name}
                          </p>
                          {tx.receiptId && (
                            <Receipt size={12} className="shrink-0" style={{ color: 'var(--accent-blue)' }} />
                          )}
                        </div>
                        <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                          {cat.name}{tx.time ? ` · ${formatTime(tx.time)}` : ''}
                        </p>
                      </div>

                      {/* Amount */}
                      <div className="text-right shrink-0">
                        <p className="text-sm font-semibold" style={{ color: getAmountColor(tx.type) }}>
                          {getAmountPrefix(tx.type)}{formatMoney(tx.amount)} ₪
                        </p>
                      </div>

                      {/* Delete hint button */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDelete(tx.id);
                        }}
                        className="shrink-0 w-8 h-8 rounded-lg flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity"
                        style={{ backgroundColor: 'var(--accent-red-bg)' }}
                        title="Удалить"
                      >
                        <Trash2 size={14} style={{ color: 'var(--accent-red)' }} />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Receipt Viewer */}
      {viewingReceipt && (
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

            {/* Receipt image */}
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

              {/* Receipt items list */}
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
      )}

      {/* Detail Modal */}
      {selectedTx && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center"
          style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
          onClick={() => setSelectedTx(null)}
        >
          <div
            className="w-full slide-up rounded-t-2xl p-5 flex flex-col gap-4"
            style={{ backgroundColor: 'var(--bg-secondary)', maxWidth: 480, maxHeight: '80vh', overflowY: 'auto', WebkitOverflowScrolling: 'touch' }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal header */}
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>
                Детали транзакции
              </h3>
              <button
                onClick={() => setSelectedTx(null)}
                className="w-8 h-8 rounded-full flex items-center justify-center shrink-0"
                style={{ backgroundColor: 'var(--bg-tertiary)' }}
              >
                <X size={16} style={{ color: 'var(--text-secondary)' }} />
              </button>
            </div>

            {/* Category & amount */}
            {(() => {
              const cat = getCategoryById(selectedTx.categoryId);
              const hasReceipt = selectedTx.receiptId || selectedTx.source === 'receipt';
              return (
                <>
                  <div className="flex items-center gap-3">
                    <div
                      className="w-12 h-12 rounded-xl flex items-center justify-center text-xl shrink-0"
                      style={{ backgroundColor: cat.color + '18' }}
                    >
                      {cat.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-base font-semibold truncate" style={{ color: 'var(--text-primary)' }}>
                        {selectedTx.description || cat.name}
                      </p>
                      <p className="text-sm" style={{ color: 'var(--text-muted)' }}>{cat.name}</p>
                    </div>
                    <p className="text-xl font-bold shrink-0" style={{ color: getAmountColor(selectedTx.type) }}>
                      {getAmountPrefix(selectedTx.type)}{formatMoney(selectedTx.amount)} ₪
                    </p>
                  </div>

                  <div className="h-px" style={{ backgroundColor: 'var(--border-primary)' }} />

                  {/* Detail rows */}
                  <div className="flex flex-col gap-3">
                    <DetailRow label="Тип" value={
                      selectedTx.type === 'income' ? 'Доход' :
                      selectedTx.type === 'deduction' ? 'Отчисление' : 'Расход'
                    } />
                    <DetailRow label="Категория" value={`${cat.icon} ${cat.name}`} />
                    <DetailRow label="Дата" value={formatDate(selectedTx.date)} />
                    {selectedTx.time && <DetailRow label="Время" value={formatTime(selectedTx.time)} />}
                    {selectedTx.source && <DetailRow label="Источник" value={
                      selectedTx.source === 'receipt' ? 'Скан чека' :
                      selectedTx.source === 'payslip' ? 'Скан тлуша' : 'Вручную'
                    } />}
                  </div>

                  {/* View receipt button */}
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

                  {/* Delete button */}
                  <button
                    onClick={() => handleDelete(selectedTx.id)}
                    className="flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold transition-opacity"
                    style={{ backgroundColor: 'var(--accent-red-bg)', color: 'var(--accent-red)', border: 'none', cursor: 'pointer' }}
                  >
                    <Trash2 size={16} />
                    Удалить транзакцию
                  </button>
                </>
              );
            })()}
          </div>
        </div>
      )}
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
