import { useState, useMemo } from 'react';
import { Plus, X, Trash2, ChevronDown, ChevronUp, CreditCard, Landmark, Smartphone, Tv } from 'lucide-react';
import useStore from '../store/useStore';
import { formatMoney } from '../utils/helpers';

const FREQ_LABELS = { monthly: 'мес', yearly: 'год', weekly: 'нед' };

// =================== ADD FORMS ===================

function AddMortgageForm({ onSave, onClose }) {
  const [form, setForm] = useState({
    name: '', bank: '', totalAmount: '', monthlyPayment: '',
    startDate: new Date().toISOString().slice(0, 10),
    paymentDay: '1', note: '',
  });
  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const totalYears = form.totalAmount && form.monthlyPayment && Number(form.monthlyPayment) > 0
    ? (Number(form.totalAmount) / Number(form.monthlyPayment) / 12).toFixed(1)
    : 0;
  const totalMonths = form.totalAmount && form.monthlyPayment && Number(form.monthlyPayment) > 0
    ? Math.ceil(Number(form.totalAmount) / Number(form.monthlyPayment))
    : 0;
  const valid = form.name && form.totalAmount && form.monthlyPayment && totalMonths > 0;

  return (
    <FormModal title="Новая ипотека" onClose={onClose}>
      <Field label="Название" placeholder="Квартира на ул. Герцля" value={form.name} onChange={v => set('name', v)} />
      <Field label="Банк" placeholder="Леуми, Поалим..." value={form.bank} onChange={v => set('bank', v)} />
      <Field label="Общая сумма (משכנתא)" placeholder="800000" value={form.totalAmount} onChange={v => set('totalAmount', v)} type="number" suffix="₪" />
      <Field label="Ежемесячный платёж" placeholder="3500" value={form.monthlyPayment} onChange={v => set('monthlyPayment', v)} type="number" suffix="₪" />
      {totalMonths > 0 && (
        <div className="text-sm px-1" style={{ color: 'var(--text-secondary)' }}>
          Срок: <strong style={{ color: 'var(--text-primary)' }}>{totalYears} лет ({totalMonths} мес)</strong>
        </div>
      )}
      <Field label="Дата начала" value={form.startDate} onChange={v => set('startDate', v)} type="date" />
      <Field label="Число списания (1-31)" placeholder="1" value={form.paymentDay} onChange={v => set('paymentDay', v)} type="number" />
      <Field label="Заметка" placeholder="Заметка..." value={form.note} onChange={v => set('note', v)} />
      <button disabled={!valid} onClick={() => onSave({ ...form, totalMonths })} className="btn-primary w-full mt-2 flex items-center justify-center gap-2" style={{ opacity: valid ? 1 : 0.5 }}>
        <Plus size={18} /> Добавить ипотеку
      </button>
    </FormModal>
  );
}

function AddCreditForm({ onSave, onClose }) {
  const [form, setForm] = useState({
    name: '', totalAmount: '', monthlyPayment: '',
    startDate: new Date().toISOString().slice(0, 10), paymentDay: '1', note: '',
  });
  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const totalMonths = form.totalAmount && form.monthlyPayment && Number(form.monthlyPayment) > 0
    ? Math.ceil(Number(form.totalAmount) / Number(form.monthlyPayment))
    : 0;
  const valid = form.name && form.totalAmount && form.monthlyPayment && totalMonths > 0;

  return (
    <FormModal title="Новый кредит" onClose={onClose}>
      <Field label="Название" placeholder="Кредит на машину" value={form.name} onChange={v => set('name', v)} />
      <Field label="Общая сумма" placeholder="40000" value={form.totalAmount} onChange={v => set('totalAmount', v)} type="number" suffix="₪" />
      <Field label="Ежемесячный платёж" placeholder="850" value={form.monthlyPayment} onChange={v => set('monthlyPayment', v)} type="number" suffix="₪" />
      {totalMonths > 0 && (
        <div className="text-sm px-1" style={{ color: 'var(--text-secondary)' }}>
          Срок: <strong style={{ color: 'var(--text-primary)' }}>{totalMonths} мес</strong>
        </div>
      )}
      <Field label="Дата начала" value={form.startDate} onChange={v => set('startDate', v)} type="date" />
      <Field label="Число списания (1-31)" placeholder="1" value={form.paymentDay} onChange={v => set('paymentDay', v)} type="number" />
      <Field label="Заметка" placeholder="Заметка..." value={form.note} onChange={v => set('note', v)} />
      <button disabled={!valid} onClick={() => onSave({ ...form, totalMonths })} className="btn-primary w-full mt-2 flex items-center justify-center gap-2" style={{ opacity: valid ? 1 : 0.5 }}>
        <Plus size={18} /> Добавить кредит
      </button>
    </FormModal>
  );
}

function AddInstallmentForm({ onSave, onClose }) {
  const [form, setForm] = useState({
    name: '', store: '', totalAmount: '', monthlyAmount: '',
    startDate: new Date().toISOString().slice(0, 10),
  });
  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const installmentsTotal = form.totalAmount && form.monthlyAmount && Number(form.monthlyAmount) > 0
    ? Math.ceil(Number(form.totalAmount) / Number(form.monthlyAmount))
    : 0;
  const valid = form.name && form.totalAmount && form.monthlyAmount && installmentsTotal > 0;

  return (
    <FormModal title="Новая рассрочка" onClose={onClose}>
      <Field label="Что купили" placeholder="iPhone 15" value={form.name} onChange={v => set('name', v)} />
      <Field label="Магазин" placeholder="iDigital" value={form.store} onChange={v => set('store', v)} />
      <Field label="Полная стоимость" placeholder="3600" value={form.totalAmount} onChange={v => set('totalAmount', v)} type="number" suffix="₪" />
      <Field label="Ежемесячный платёж" placeholder="300" value={form.monthlyAmount} onChange={v => set('monthlyAmount', v)} type="number" suffix="₪" />
      {installmentsTotal > 0 && (
        <div className="text-sm px-1" style={{ color: 'var(--text-secondary)' }}>
          Платежей: <strong style={{ color: 'var(--text-primary)' }}>{installmentsTotal}</strong>
        </div>
      )}
      <Field label="Дата первого списания" value={form.startDate} onChange={v => set('startDate', v)} type="date" />
      <button disabled={!valid} onClick={() => onSave({ ...form, installmentsTotal, paymentDay: new Date(form.startDate).getDate() || 1 })} className="btn-primary w-full mt-2 flex items-center justify-center gap-2" style={{ opacity: valid ? 1 : 0.5 }}>
        <Plus size={18} /> Добавить рассрочку
      </button>
    </FormModal>
  );
}

function AddSubscriptionForm({ onSave, onClose }) {
  const [form, setForm] = useState({
    name: '', amount: '', frequency: 'monthly', categoryId: 'subscription',
  });
  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));
  const valid = form.name && form.amount;

  return (
    <FormModal title="Новая подписка" onClose={onClose}>
      <Field label="Название" placeholder="Netflix, спортзал..." value={form.name} onChange={v => set('name', v)} />
      <Field label="Сумма" placeholder="49.90" value={form.amount} onChange={v => set('amount', v)} type="number" suffix="₪" />
      <div className="flex flex-col gap-1.5">
        <label className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>Периодичность</label>
        <div className="flex gap-2">
          {[{ k: 'monthly', l: 'Ежемесячно' }, { k: 'yearly', l: 'Ежегодно' }, { k: 'weekly', l: 'Еженедельно' }].map(o => (
            <button
              key={o.k} onClick={() => set('frequency', o.k)}
              className="flex-1 py-2 rounded-xl text-xs font-medium transition-all"
              style={{
                backgroundColor: form.frequency === o.k ? 'var(--accent-blue)' : 'var(--bg-tertiary)',
                color: form.frequency === o.k ? '#fff' : 'var(--text-secondary)',
                border: form.frequency === o.k ? 'none' : '1px solid var(--border-primary)',
              }}
            >{o.l}</button>
          ))}
        </div>
      </div>
      <button disabled={!valid} onClick={() => onSave(form)} className="btn-primary w-full mt-2 flex items-center justify-center gap-2" style={{ opacity: valid ? 1 : 0.5 }}>
        <Plus size={18} /> Добавить подписку
      </button>
    </FormModal>
  );
}

// =================== SHARED COMPONENTS ===================

function FormModal({ title, onClose, children }) {
  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }} onClick={onClose}>
      <div
        className="w-full slide-up rounded-t-2xl p-5 pb-8 flex flex-col gap-4"
        style={{ backgroundColor: 'var(--bg-secondary)', maxWidth: 430, maxHeight: '90vh', overflowY: 'auto', WebkitOverflowScrolling: 'touch' }}
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>{title}</h3>
          <button onClick={onClose} className="w-8 h-8 rounded-full flex items-center justify-center shrink-0" style={{ backgroundColor: 'var(--bg-tertiary)', border: 'none', cursor: 'pointer' }}>
            <X size={16} style={{ color: 'var(--text-secondary)' }} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

function Field({ label, value, onChange, placeholder, type = 'text', suffix }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>{label}</label>
      <div className="relative">
        <input
          type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder}
          className="input-field w-full" style={suffix ? { paddingRight: 36 } : {}}
        />
        {suffix && (
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm" style={{ color: 'var(--text-muted)' }}>{suffix}</span>
        )}
      </div>
    </div>
  );
}

// =================== SECTION CARDS ===================

function CreditCard_({ credit, onDelete, onPayment }) {
  const pct = credit.totalMonths > 0 ? (credit.paidMonths / credit.totalMonths) * 100 : 0;
  const paid = credit.paidMonths * Number(credit.monthlyPayment);
  const remaining = Number(credit.totalAmount) - paid;
  const today = new Date();
  const nextDate = new Date(today.getFullYear(), today.getMonth() + (today.getDate() > credit.paymentDay ? 1 : 0), credit.paymentDay);
  const isClosed = credit.status === 'closed' || credit.paidMonths >= credit.totalMonths;

  return (
    <div className="card flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-lg">🏦</span>
          <span className="text-sm font-semibold truncate" style={{ color: 'var(--text-primary)' }}>{credit.name}</span>
          {isClosed && <span className="text-xs px-2 py-0.5 rounded-full font-medium" style={{ backgroundColor: 'var(--accent-green-bg)', color: 'var(--accent-green)' }}>Закрыт</span>}
        </div>
        <button onClick={() => onDelete(credit.id)} className="p-1.5 rounded-lg shrink-0" style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
          <Trash2 size={14} style={{ color: 'var(--text-muted)' }} />
        </button>
      </div>

      <div className="flex items-center gap-2 text-xs" style={{ color: 'var(--text-secondary)' }}>
        <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>{formatMoney(credit.monthlyPayment)} ₪/мес</span>
        <span>·</span>
        <span>{credit.paidMonths} из {credit.totalMonths} платежей</span>
      </div>

      {/* Progress bar */}
      <div className="w-full h-2 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--bg-tertiary)' }}>
        <div className="h-full rounded-full transition-all duration-500" style={{ width: `${Math.min(pct, 100)}%`, backgroundColor: isClosed ? 'var(--accent-green)' : '#7C3AED' }} />
      </div>
      <div className="text-xs text-right" style={{ color: 'var(--text-muted)' }}>{pct.toFixed(0)}%</div>

      <div className="flex flex-col gap-1.5 text-xs" style={{ color: 'var(--text-secondary)' }}>
        <div className="flex justify-between"><span>Общая сумма:</span><span style={{ color: 'var(--text-primary)' }}>{formatMoney(credit.totalAmount)} ₪</span></div>
        <div className="flex justify-between"><span>Выплачено:</span><span style={{ color: 'var(--accent-green)' }}>{formatMoney(paid)} ₪</span></div>
        <div className="flex justify-between"><span>Осталось:</span><span style={{ color: 'var(--accent-red)' }}>{formatMoney(Math.max(remaining, 0))} ₪</span></div>
        {!isClosed && <div className="flex justify-between"><span>Следующий платёж:</span><span style={{ color: 'var(--text-primary)' }}>{nextDate.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short', year: 'numeric' })}</span></div>}
      </div>

      {!isClosed && (
        <button onClick={() => onPayment(credit)} className="text-xs font-medium py-2 rounded-xl transition-all" style={{ backgroundColor: 'var(--bg-tertiary)', color: 'var(--accent-blue)', border: 'none', cursor: 'pointer' }}>
          Записать платёж
        </button>
      )}
    </div>
  );
}

function MortgageCard({ mortgage, onDelete, onPayment }) {
  const pct = mortgage.totalMonths > 0 ? (mortgage.paidMonths / mortgage.totalMonths) * 100 : 0;
  const paid = mortgage.paidMonths * Number(mortgage.monthlyPayment);
  const remaining = Number(mortgage.totalAmount) - paid;
  const today = new Date();
  const nextDate = new Date(today.getFullYear(), today.getMonth() + (today.getDate() > mortgage.paymentDay ? 1 : 0), mortgage.paymentDay);
  const isClosed = mortgage.status === 'closed' || mortgage.paidMonths >= mortgage.totalMonths;
  const yearsLeft = Math.max(0, Math.ceil((mortgage.totalMonths - mortgage.paidMonths) / 12));

  return (
    <div className="card flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-lg">🏠</span>
          <div className="min-w-0">
            <span className="text-sm font-semibold truncate block" style={{ color: 'var(--text-primary)' }}>{mortgage.name}</span>
            {mortgage.bank && <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{mortgage.bank}</span>}
          </div>
          {isClosed && <span className="text-xs px-2 py-0.5 rounded-full font-medium" style={{ backgroundColor: 'var(--accent-green-bg)', color: 'var(--accent-green)' }}>Закрыта</span>}
        </div>
        <button onClick={() => onDelete(mortgage.id)} className="p-1.5 rounded-lg shrink-0" style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
          <Trash2 size={14} style={{ color: 'var(--text-muted)' }} />
        </button>
      </div>

      <div className="flex items-center gap-2 text-xs" style={{ color: 'var(--text-secondary)' }}>
        <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>{formatMoney(mortgage.monthlyPayment)} ₪/мес</span>
        <span>·</span>
        <span>{mortgage.paidMonths} из {mortgage.totalMonths} платежей</span>
      </div>

      {/* Progress bar */}
      <div className="w-full h-2 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--bg-tertiary)' }}>
        <div className="h-full rounded-full transition-all duration-500" style={{ width: `${Math.min(pct, 100)}%`, backgroundColor: isClosed ? 'var(--accent-green)' : '#6D28D9' }} />
      </div>
      <div className="text-xs text-right" style={{ color: 'var(--text-muted)' }}>{pct.toFixed(1)}%</div>

      <div className="flex flex-col gap-1.5 text-xs" style={{ color: 'var(--text-secondary)' }}>
        <div className="flex justify-between"><span>Общая сумма:</span><span style={{ color: 'var(--text-primary)' }}>{formatMoney(mortgage.totalAmount)} ₪</span></div>
        <div className="flex justify-between"><span>Выплачено:</span><span style={{ color: 'var(--accent-green)' }}>{formatMoney(paid)} ₪</span></div>
        <div className="flex justify-between"><span>Осталось:</span><span style={{ color: 'var(--accent-red)' }}>{formatMoney(Math.max(remaining, 0))} ₪</span></div>
        {!isClosed && <div className="flex justify-between"><span>Осталось лет:</span><span style={{ color: 'var(--text-primary)' }}>~{yearsLeft}</span></div>}
        {!isClosed && <div className="flex justify-between"><span>Следующий платёж:</span><span style={{ color: 'var(--text-primary)' }}>{nextDate.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short', year: 'numeric' })}</span></div>}
      </div>

      {!isClosed && (
        <button onClick={() => onPayment(mortgage)} className="text-xs font-medium py-2 rounded-xl transition-all" style={{ backgroundColor: 'var(--bg-tertiary)', color: 'var(--accent-blue)', border: 'none', cursor: 'pointer' }}>
          Записать платёж
        </button>
      )}
    </div>
  );
}

function InstallmentCard({ inst, onDelete, onPayment }) {
  const pct = inst.installmentsTotal > 0 ? (inst.installmentsPaid / inst.installmentsTotal) * 100 : 0;
  const remaining = Number(inst.totalAmount) - (inst.installmentsPaid * Number(inst.monthlyAmount));
  const isDone = inst.status === 'completed' || inst.installmentsPaid >= inst.installmentsTotal;

  return (
    <div className="card flex flex-col gap-2.5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-lg">📱</span>
          <div className="min-w-0">
            <span className="text-sm font-semibold truncate block" style={{ color: 'var(--text-primary)' }}>{inst.name}</span>
            {inst.store && <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{inst.store}</span>}
          </div>
          {isDone && <span className="text-xs px-2 py-0.5 rounded-full font-medium shrink-0" style={{ backgroundColor: 'var(--accent-green-bg)', color: 'var(--accent-green)' }}>Завершена</span>}
        </div>
        <button onClick={() => onDelete(inst.id)} className="p-1.5 rounded-lg shrink-0" style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
          <Trash2 size={14} style={{ color: 'var(--text-muted)' }} />
        </button>
      </div>

      <div className="flex items-center gap-2 text-xs" style={{ color: 'var(--text-secondary)' }}>
        <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>{formatMoney(inst.monthlyAmount)} ₪/мес</span>
        <span>·</span>
        <span>{inst.installmentsPaid} из {inst.installmentsTotal} платежей</span>
      </div>

      <div className="w-full h-2 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--bg-tertiary)' }}>
        <div className="h-full rounded-full transition-all duration-500" style={{ width: `${Math.min(pct, 100)}%`, backgroundColor: isDone ? 'var(--accent-green)' : '#8B5CF6' }} />
      </div>

      <div className="flex items-center justify-between text-xs" style={{ color: 'var(--text-secondary)' }}>
        <span>Общая: {formatMoney(inst.totalAmount)} ₪</span>
        <span>Осталось: <strong style={{ color: 'var(--accent-red)' }}>{formatMoney(Math.max(remaining, 0))} ₪</strong></span>
      </div>

      {!isDone && (
        <button onClick={() => onPayment(inst)} className="text-xs font-medium py-2 rounded-xl transition-all" style={{ backgroundColor: 'var(--bg-tertiary)', color: 'var(--accent-blue)', border: 'none', cursor: 'pointer' }}>
          Записать платёж
        </button>
      )}
    </div>
  );
}

function SubscriptionRow({ sub, onToggle, onDelete }) {
  return (
    <div className="flex items-center gap-3 px-4 py-3">
      <span className="text-lg shrink-0">📺</span>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium truncate" style={{ color: sub.isActive ? 'var(--text-primary)' : 'var(--text-muted)', textDecoration: sub.isActive ? 'none' : 'line-through' }}>
          {sub.name}
        </p>
      </div>
      <span className="text-sm font-medium shrink-0" style={{ color: sub.isActive ? 'var(--text-primary)' : 'var(--text-muted)' }}>
        {formatMoney(sub.amount)} ₪/{FREQ_LABELS[sub.frequency] || 'мес'}
      </span>
      <button
        onClick={() => onToggle(sub.id, !sub.isActive)}
        className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 text-xs font-bold"
        style={{ backgroundColor: sub.isActive ? 'var(--accent-green-bg)' : 'var(--bg-tertiary)', color: sub.isActive ? 'var(--accent-green)' : 'var(--text-muted)', border: 'none', cursor: 'pointer' }}
      >
        {sub.isActive ? '✓' : '—'}
      </button>
      <button onClick={() => onDelete(sub.id)} className="p-1 rounded-lg shrink-0" style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
        <Trash2 size={13} style={{ color: 'var(--text-muted)' }} />
      </button>
    </div>
  );
}

// =================== MAIN PAGE ===================

export default function ObligationsPage() {
  const addMortgage = useStore(s => s.addMortgage);
  const updateMortgage = useStore(s => s.updateMortgage);
  const deleteMortgage = useStore(s => s.deleteMortgage);
  const getUserMortgages = useStore(s => s.getUserMortgages);

  const addCredit = useStore(s => s.addCredit);
  const updateCredit = useStore(s => s.updateCredit);
  const deleteCredit = useStore(s => s.deleteCredit);
  const getUserCredits = useStore(s => s.getUserCredits);

  const addInstallment = useStore(s => s.addInstallment);
  const updateInstallment = useStore(s => s.updateInstallment);
  const deleteInstallment = useStore(s => s.deleteInstallment);
  const getUserInstallments = useStore(s => s.getUserInstallments);

  const addSubscription = useStore(s => s.addSubscription);
  const updateSubscription = useStore(s => s.updateSubscription);
  const deleteSubscription = useStore(s => s.deleteSubscription);
  const getUserSubscriptions = useStore(s => s.getUserSubscriptions);

  const getObligationsSummary = useStore(s => s.getObligationsSummary);
  const addTransaction = useStore(s => s.addTransaction);

  const [showForm, setShowForm] = useState(null); // 'mortgage' | 'credit' | 'installment' | 'subscription'
  const [expandedSection, setExpandedSection] = useState({ mortgages: true, credits: true, installments: true, subscriptions: true });

  const mortgages = getUserMortgages();
  const credits = getUserCredits();
  const installments = getUserInstallments();
  const subs = getUserSubscriptions();
  const summary = useMemo(() => getObligationsSummary(), [getObligationsSummary, mortgages, credits, installments, subs]);

  const toggleSection = (key) => setExpandedSection(p => ({ ...p, [key]: !p[key] }));

  // Get last salary for free-spending calculation
  const getMonthSummary = useStore(s => s.getMonthSummary);
  const currentMonth = useMemo(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  }, []);
  const monthSummary = useMemo(() => getMonthSummary(currentMonth), [currentMonth, getMonthSummary]);
  const netSalary = monthSummary.income;
  const freeSpending = netSalary > 0 ? netSalary - summary.total : null;

  const handleSaveMortgage = (form) => {
    addMortgage({
      name: form.name,
      bank: form.bank || '',
      totalAmount: Number(form.totalAmount),
      monthlyPayment: Number(form.monthlyPayment),
      totalMonths: form.totalMonths,
      startDate: form.startDate,
      paymentDay: Number(form.paymentDay) || 1,
      note: form.note || '',
    });
    setShowForm(null);
  };

  const handleMortgagePayment = (mortgage) => {
    addTransaction({
      type: 'expense',
      categoryId: 'mortgage_payment',
      amount: Number(mortgage.monthlyPayment),
      description: `${mortgage.name}${mortgage.bank ? ` — ${mortgage.bank}` : ''}`,
      date: new Date().toISOString().slice(0, 10),
      source: 'obligation',
    });
    const newPaid = (mortgage.paidMonths || 0) + 1;
    updateMortgage(mortgage.id, {
      paidMonths: newPaid,
      status: newPaid >= mortgage.totalMonths ? 'closed' : 'active',
    });
  };

  const handleSaveCredit = (form) => {
    addCredit({
      name: form.name,
      totalAmount: Number(form.totalAmount),
      monthlyPayment: Number(form.monthlyPayment),
      totalMonths: form.totalMonths,
      startDate: form.startDate,
      paymentDay: Number(form.paymentDay) || 1,
      note: form.note || '',
    });
    setShowForm(null);
  };

  const handleSaveInstallment = (form) => {
    addInstallment({
      name: form.name,
      store: form.store || '',
      totalAmount: Number(form.totalAmount),
      installmentsTotal: form.installmentsTotal,
      monthlyAmount: Number(form.monthlyAmount),
      startDate: form.startDate,
      paymentDay: form.paymentDay || new Date(form.startDate).getDate() || 1,
    });
    setShowForm(null);
  };

  const handleSaveSubscription = (form) => {
    addSubscription({
      name: form.name,
      amount: Number(form.amount),
      frequency: form.frequency,
      categoryId: form.categoryId || 'subscription',
    });
    setShowForm(null);
  };

  const handleCreditPayment = (credit) => {
    addTransaction({
      type: 'expense',
      categoryId: 'credit_payment',
      amount: Number(credit.monthlyPayment),
      description: `${credit.name}`,
      date: new Date().toISOString().slice(0, 10),
      source: 'obligation',
    });
    const newPaid = (credit.paidMonths || 0) + 1;
    updateCredit(credit.id, {
      paidMonths: newPaid,
      status: newPaid >= credit.totalMonths ? 'closed' : 'active',
    });
  };

  const handleInstallmentPayment = (inst) => {
    addTransaction({
      type: 'expense',
      categoryId: 'installment_payment',
      amount: Number(inst.monthlyAmount),
      description: `${inst.name}${inst.store ? ` — ${inst.store}` : ''}`,
      date: new Date().toISOString().slice(0, 10),
      source: 'obligation',
    });
    const newPaid = (inst.installmentsPaid || 0) + 1;
    updateInstallment(inst.id, {
      installmentsPaid: newPaid,
      status: newPaid >= inst.installmentsTotal ? 'completed' : 'active',
    });
  };

  return (
    <div>
      <div className="pt-4 pb-2">
        <h1 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>Обязательства</h1>
        <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>Ипотека, кредиты, рассрочки, подписки</p>
      </div>

      {/* Summary card */}
      <div className="card slide-up mt-2">
        <p className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: 'var(--text-muted)' }}>
          Ежемесячные обязательства
        </p>
        <div className="flex flex-col gap-2">
          {summary.mortgagesCount > 0 && (
            <div className="flex justify-between text-sm">
              <span style={{ color: 'var(--text-secondary)' }}>Ипотека:</span>
              <span className="font-medium" style={{ color: 'var(--text-primary)' }}>{formatMoney(summary.mortgagesTotal)} ₪</span>
            </div>
          )}
          {summary.creditsCount > 0 && (
            <div className="flex justify-between text-sm">
              <span style={{ color: 'var(--text-secondary)' }}>Кредиты:</span>
              <span className="font-medium" style={{ color: 'var(--text-primary)' }}>{formatMoney(summary.creditsTotal)} ₪</span>
            </div>
          )}
          {summary.installmentsCount > 0 && (
            <div className="flex justify-between text-sm">
              <span style={{ color: 'var(--text-secondary)' }}>Рассрочки:</span>
              <span className="font-medium" style={{ color: 'var(--text-primary)' }}>{formatMoney(summary.installmentsTotal)} ₪</span>
            </div>
          )}
          {summary.subsCount > 0 && (
            <div className="flex justify-between text-sm">
              <span style={{ color: 'var(--text-secondary)' }}>Подписки:</span>
              <span className="font-medium" style={{ color: 'var(--text-primary)' }}>{formatMoney(summary.subsTotal)} ₪</span>
            </div>
          )}
          <div className="h-px mt-1 mb-1" style={{ backgroundColor: 'var(--border-primary)' }} />
          <div className="flex justify-between text-sm">
            <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>ИТОГО:</span>
            <span className="font-bold text-base" style={{ color: 'var(--accent-red)' }}>{formatMoney(summary.total)} ₪/мес</span>
          </div>
          {freeSpending !== null && (
            <>
              <div className="flex justify-between text-sm">
                <span style={{ color: 'var(--text-secondary)' }}>Доход (нетто):</span>
                <span className="font-medium" style={{ color: 'var(--accent-green)' }}>{formatMoney(netSalary)} ₪</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>На свободные траты:</span>
                <span className="font-bold" style={{ color: freeSpending >= 0 ? 'var(--accent-green)' : 'var(--accent-red)' }}>
                  {formatMoney(freeSpending)} ₪
                </span>
              </div>
            </>
          )}
        </div>

        {summary.total === 0 && (
          <div className="flex flex-col items-center py-6 mt-2">
            <span className="text-4xl mb-2">💳</span>
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Нет обязательств</p>
            <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>Добавьте ипотеку, кредиты, рассрочки или подписки</p>
          </div>
        )}
      </div>

      {/* Mortgages section */}
      <div className="mt-4">
        <SectionHeader
          icon="🏠" title="Ипотека" count={mortgages.length}
          expanded={expandedSection.mortgages} onToggle={() => toggleSection('mortgages')}
          onAdd={() => setShowForm('mortgage')}
        />
        {expandedSection.mortgages && (
          <div className="flex flex-col gap-3 mt-2">
            {mortgages.map(m => (
              <MortgageCard key={m.id} mortgage={m} onDelete={deleteMortgage} onPayment={handleMortgagePayment} />
            ))}
          </div>
        )}
      </div>

      {/* Credits section */}
      <div className="mt-4">
        <SectionHeader
          icon="🏦" title="Кредиты" count={credits.length}
          expanded={expandedSection.credits} onToggle={() => toggleSection('credits')}
          onAdd={() => setShowForm('credit')}
        />
        {expandedSection.credits && (
          <div className="flex flex-col gap-3 mt-2">
            {credits.map(c => (
              <CreditCard_ key={c.id} credit={c} onDelete={deleteCredit} onPayment={handleCreditPayment} />
            ))}
          </div>
        )}
      </div>

      {/* Installments section */}
      <div className="mt-4">
        <SectionHeader
          icon="📱" title="Рассрочки" count={installments.length}
          expanded={expandedSection.installments} onToggle={() => toggleSection('installments')}
          onAdd={() => setShowForm('installment')}
        />
        {expandedSection.installments && (
          <div className="flex flex-col gap-3 mt-2">
            {installments.map(i => (
              <InstallmentCard key={i.id} inst={i} onDelete={deleteInstallment} onPayment={handleInstallmentPayment} />
            ))}
          </div>
        )}
      </div>

      {/* Subscriptions section */}
      <div className="mt-4 mb-4">
        <SectionHeader
          icon="📺" title="Подписки" count={subs.filter(s => s.isActive).length}
          expanded={expandedSection.subscriptions} onToggle={() => toggleSection('subscriptions')}
          onAdd={() => setShowForm('subscription')}
        />
        {expandedSection.subscriptions && subs.length > 0 && (
          <div className="card mt-2 p-0" style={{ padding: 0 }}>
            {subs.map((sub, idx) => (
              <div key={sub.id} style={{ borderBottom: idx < subs.length - 1 ? '1px solid var(--border-primary)' : 'none' }}>
                <SubscriptionRow
                  sub={sub}
                  onToggle={(id, active) => updateSubscription(id, { isActive: active })}
                  onDelete={deleteSubscription}
                />
              </div>
            ))}
            {subs.filter(s => s.isActive).length > 0 && (
              <div className="px-4 py-2.5" style={{ borderTop: '1px solid var(--border-primary)' }}>
                <div className="flex justify-between text-sm">
                  <span style={{ color: 'var(--text-muted)' }}>Итого подписок:</span>
                  <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>
                    {formatMoney(summary.subsTotal)} ₪/мес
                  </span>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Forms */}
      {showForm === 'mortgage' && <AddMortgageForm onSave={handleSaveMortgage} onClose={() => setShowForm(null)} />}
      {showForm === 'credit' && <AddCreditForm onSave={handleSaveCredit} onClose={() => setShowForm(null)} />}
      {showForm === 'installment' && <AddInstallmentForm onSave={handleSaveInstallment} onClose={() => setShowForm(null)} />}
      {showForm === 'subscription' && <AddSubscriptionForm onSave={handleSaveSubscription} onClose={() => setShowForm(null)} />}
    </div>
  );
}

function SectionHeader({ icon, title, count, expanded, onToggle, onAdd }) {
  return (
    <div className="flex items-center justify-between">
      <button
        onClick={onToggle}
        className="flex items-center gap-2 py-1"
        style={{ background: 'none', border: 'none', cursor: 'pointer' }}
      >
        <span className="text-base">{icon}</span>
        <span className="text-sm font-semibold uppercase tracking-wider" style={{ color: 'var(--text-primary)' }}>
          {title} ({count})
        </span>
        {expanded ? <ChevronUp size={16} style={{ color: 'var(--text-muted)' }} /> : <ChevronDown size={16} style={{ color: 'var(--text-muted)' }} />}
      </button>
      <button
        onClick={onAdd}
        className="flex items-center gap-1 text-xs font-medium px-3 py-1.5 rounded-lg"
        style={{ backgroundColor: 'var(--bg-tertiary)', color: 'var(--accent-blue)', border: 'none', cursor: 'pointer' }}
      >
        <Plus size={14} /> Добавить
      </button>
    </div>
  );
}
