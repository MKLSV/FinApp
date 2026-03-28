import { useState, useRef, useCallback, useEffect } from 'react';
import { Camera, Upload, Loader2, Check, ChevronDown, AlertTriangle, ImagePlus, Mic } from 'lucide-react';
import useStore from '../store/useStore';
import { compressImage } from '../utils/helpers';
import { getCategoryById, EXPENSE_CATEGORIES, INCOME_CATEGORIES, DEDUCTION_CATEGORIES } from '../utils/categories';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

// --------------- API calls ---------------

async function analyzeReceipt(fileOrFiles) {
  const formData = new FormData();
  const isMulti = Array.isArray(fileOrFiles) && fileOrFiles.length > 1;

  if (isMulti) {
    fileOrFiles.forEach(f => formData.append('images', f));
  } else {
    const file = Array.isArray(fileOrFiles) ? fileOrFiles[0] : fileOrFiles;
    formData.append('image', file);
  }

  const url = isMulti
    ? `${API_URL}/api/receipts/scan-multi`
    : `${API_URL}/api/receipts/scan`;

  const res = await fetch(url, {
    method: 'POST',
    body: formData,
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `Ошибка сервера: ${res.status}`);
  }

  return res.json();
}

async function parseVoiceText(text) {
  const res = await fetch(`${API_URL}/api/voice/parse`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `Ошибка сервера: ${res.status}`);
  }

  return res.json();
}

async function analyzePayslip(file) {
  const formData = new FormData();
  formData.append('image', file);

  const res = await fetch(`${API_URL}/api/payslips/scan`, {
    method: 'POST',
    body: formData,
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `Ошибка сервера: ${res.status}`);
  }

  return res.json();
}

// --------------- Component ---------------

export default function ScanPage() {
  const [activeTab, setActiveTab] = useState('receipt');

  const tabs = [
    { key: 'receipt', label: 'Чек' },
    { key: 'payslip', label: 'Тлуш' },
    { key: 'voice', label: 'Голос' },
  ];

  return (
    <div>
      <div className="pt-4 pb-2">
        <h1 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>
          Сканирование
        </h1>
        <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>
          {activeTab === 'voice' ? 'Надиктуйте расход или доход голосом' : 'Загрузите фото для ИИ-распознавания'}
        </p>
      </div>

      <div className="mt-2 flex gap-2">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className="flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all"
            style={{
              backgroundColor: activeTab === tab.key ? 'var(--accent-blue)' : 'var(--bg-tertiary)',
              color: activeTab === tab.key ? '#fff' : 'var(--text-secondary)',
              border: activeTab === tab.key ? 'none' : '1px solid var(--border-primary)',
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="mt-4">
        {activeTab === 'receipt' && <ReceiptTab />}
        {activeTab === 'payslip' && <PayslipTab />}
        {activeTab === 'voice' && <VoiceTab />}
      </div>
    </div>
  );
}

// =================== RECEIPT TAB ===================

function ReceiptTab() {
  const addTransactions = useStore((s) => s.addTransactions);
  const addReceipt = useStore((s) => s.addReceipt);

  const [files, setFiles] = useState([]);       // [{file, preview}]
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState(null);
  const fileRef = useRef(null);
  const extraFileRef = useRef(null);

  const handleFile = useCallback(async (f) => {
    if (!f) return;
    setSaved(false);
    setResult(null);
    setError(null);
    const reader = new FileReader();
    reader.onload = async (e) => {
      const compressed = await compressImage(e.target.result, 800, 0.6);
      setFiles([{ file: f, preview: compressed }]);
    };
    reader.readAsDataURL(f);
  }, []);

  const handleExtraFile = useCallback(async (f) => {
    if (!f) return;
    const reader = new FileReader();
    reader.onload = async (e) => {
      const compressed = await compressImage(e.target.result, 800, 0.6);
      setFiles(prev => [...prev, { file: f, preview: compressed }]);
    };
    reader.readAsDataURL(f);
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    const f = e.dataTransfer.files[0];
    if (f && f.type.startsWith('image/')) {
      if (files.length === 0) handleFile(f);
      else handleExtraFile(f);
    }
  }, [handleFile, handleExtraFile, files.length]);

  const analyze = async () => {
    setLoading(true);
    setError(null);
    try {
      // Send all files in one request — server handles dedup via AI
      const allFiles = files.map(f => f.file);
      const data = await analyzeReceipt(allFiles);
      setResult(data);
    } catch (err) {
      setError(err.message || 'Не удалось проанализировать чек');
    }
    setLoading(false);
  };

  const updateItem = (idx, field, value) => {
    setResult((prev) => {
      const items = [...prev.items];
      items[idx] = { ...items[idx], [field]: field === 'price' || field === 'quantity' ? Number(value) || 0 : value };
      const total = items.reduce((sum, it) => sum + it.price * it.quantity, 0);
      return { ...prev, items, total: +total.toFixed(2) };
    });
  };

  const removeItem = (idx) => {
    setResult((prev) => {
      const items = prev.items.filter((_, i) => i !== idx);
      const total = items.reduce((sum, it) => sum + it.price * it.quantity, 0);
      return { ...prev, items, total: +total.toFixed(2) };
    });
  };

  const save = () => {
    const receipt = addReceipt({
      store: result.store,
      storeHe: result.storeHe,
      date: result.date,
      time: result.time,
      total: result.total,
      itemCount: result.items.length,
      image: files[0]?.preview || null,
      items: result.items,
    });

    const txItems = result.items.map((item) => ({
      type: 'expense',
      categoryId: item.categoryId,
      amount: +(item.price * item.quantity).toFixed(2),
      description: item.name_ru,
      date: result.date || new Date().toISOString().slice(0, 10),
      time: result.time || new Date().toTimeString().slice(0, 5),
      source: 'receipt',
      receiptId: receipt.id,
    }));
    addTransactions(txItems);
    setSaved(true);
  };

  const reset = () => {
    setFiles([]);
    setResult(null);
    setSaved(false);
    setError(null);
    setLoading(false);
  };

  const hasPreview = files.length > 0;

  return (
    <div className="flex flex-col gap-4">
      {/* Upload area */}
      {!hasPreview ? (
        <div
          onDrop={handleDrop}
          onDragOver={(e) => e.preventDefault()}
          onClick={() => fileRef.current?.click()}
          className="neo-card flex flex-col items-center justify-center gap-3 cursor-pointer transition-all hover:opacity-90"
          style={{
            minHeight: 200,
            border: '2px dashed var(--border-primary)',
            backgroundColor: 'var(--bg-secondary)',
          }}
        >
          <div
            className="w-16 h-16 rounded-2xl flex items-center justify-center"
            style={{ backgroundColor: 'var(--accent-blue)', opacity: 0.15 }}
          >
            <Camera size={32} style={{ color: 'var(--accent-blue)' }} />
          </div>
          <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
            Загрузить фото чека
          </p>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
            Перетащите или нажмите для выбора
          </p>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={(e) => handleFile(e.target.files[0])}
          />
        </div>
      ) : (
        <div className="neo-card flex flex-col gap-3 relative">
          {/* Photo thumbnails */}
          <div className="flex gap-2 overflow-x-auto">
            {files.map((f, i) => (
              <div key={i} className="relative rounded-xl overflow-hidden shrink-0" style={{ width: files.length === 1 ? '100%' : 160, height: files.length === 1 ? 220 : 120 }}>
                <img src={f.preview} alt={`Чек ${i + 1}`} className="w-full h-full object-cover rounded-xl" />
                {files.length > 1 && (
                  <span className="absolute bottom-1 left-1 text-xs font-bold px-1.5 py-0.5 rounded-md" style={{ backgroundColor: 'rgba(0,0,0,0.6)', color: '#fff' }}>
                    {i + 1}/{files.length}
                  </span>
                )}
              </div>
            ))}
          </div>
          <button
            onClick={reset}
            className="absolute w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold"
            style={{ backgroundColor: 'rgba(0,0,0,0.6)', color: '#fff', border: 'none', cursor: 'pointer', top: 16, right: 16 }}
          >
            X
          </button>

          {!result && !loading && !error && (
            <>
              {/* Add extra photo for long receipts */}
              <button
                onClick={() => extraFileRef.current?.click()}
                className="flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium transition-all"
                style={{
                  backgroundColor: 'var(--bg-tertiary)',
                  color: 'var(--accent-blue)',
                  border: '1px dashed var(--border-primary)',
                  cursor: 'pointer',
                }}
              >
                <ImagePlus size={16} />
                Добавить ещё фото (длинный чек)
              </button>
              <input
                ref={extraFileRef}
                type="file"
                accept="image/*"
                capture="environment"
                className="hidden"
                onChange={(e) => { handleExtraFile(e.target.files[0]); e.target.value = ''; }}
              />

              <button onClick={analyze} className="btn-primary flex items-center justify-center gap-2">
                <Upload size={18} />
                Анализировать {files.length > 1 ? `чек (${files.length} фото)` : 'чек'}
              </button>
            </>
          )}

          {loading && (
            <div className="flex flex-col items-center gap-3 py-6">
              <Loader2 size={32} className="animate-spin" style={{ color: 'var(--accent-blue)' }} />
              <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                ИИ анализирует {files.length > 1 ? `${files.length} фото` : 'чек'}...
              </p>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                Обычно занимает 5-15 секунд
              </p>
              <div className="flex gap-1 mt-1">
                <div className="w-2 h-2 rounded-full animate-pulse-slow" style={{ backgroundColor: 'var(--accent-blue)' }} />
                <div className="w-2 h-2 rounded-full animate-pulse-slow" style={{ backgroundColor: 'var(--accent-blue)', animationDelay: '300ms' }} />
                <div className="w-2 h-2 rounded-full animate-pulse-slow" style={{ backgroundColor: 'var(--accent-blue)', animationDelay: '600ms' }} />
              </div>
            </div>
          )}

          {error && (
            <div className="flex flex-col items-center gap-3 py-4 px-4 rounded-xl" style={{ backgroundColor: 'var(--accent-red-bg)' }}>
              <AlertTriangle size={24} style={{ color: 'var(--accent-red)' }} />
              <p className="text-sm text-center" style={{ color: 'var(--accent-red)' }}>{error}</p>
              <button
                onClick={analyze}
                className="text-sm font-medium px-4 py-2 rounded-lg"
                style={{ backgroundColor: 'var(--accent-red)', color: '#fff', border: 'none', cursor: 'pointer' }}
              >
                Попробовать снова
              </button>
            </div>
          )}
        </div>
      )}

      {/* Results */}
      {result && !saved && (
        <div className="neo-card slide-up flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-semibold" style={{ color: 'var(--text-primary)' }}>{result.store}</h3>
              {result.storeHe && (
                <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{result.storeHe}</p>
              )}
              <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                {result.date}{result.time ? ` \u00B7 ${result.time}` : ''}
              </p>
            </div>
            <div className="text-right">
              <p className="text-lg font-bold" style={{ color: 'var(--accent-red)' }}>
                {result.total?.toFixed(2)} ₪
              </p>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{result.items.length} товаров</p>
            </div>
          </div>

          <div className="h-px" style={{ backgroundColor: 'var(--border-primary)' }} />

          {/* Item list */}
          <div className="flex flex-col gap-3">
            {result.items.map((item, idx) => (
              <div key={idx} className="flex flex-col gap-2 rounded-xl p-3" style={{ backgroundColor: 'var(--bg-tertiary)' }}>
                <div className="flex items-start justify-between">
                  <div className="flex-1 mr-3">
                    <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{item.name_ru}</p>
                    {item.name_he && (
                      <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{item.name_he}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="text-right shrink-0">
                      <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                        {(item.price * item.quantity).toFixed(2)} ₪
                      </p>
                      {item.quantity !== 1 && (
                        <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                          {item.quantity} x {item.price.toFixed(2)}
                        </p>
                      )}
                    </div>
                    <button
                      onClick={() => removeItem(idx)}
                      className="p-1 rounded-lg hover:opacity-70"
                      style={{ color: 'var(--accent-red)', background: 'none', border: 'none', cursor: 'pointer' }}
                      title="Удалить"
                    >
                      X
                    </button>
                  </div>
                </div>

                {/* Category select */}
                <div className="relative">
                  <select
                    value={item.categoryId}
                    onChange={(e) => updateItem(idx, 'categoryId', e.target.value)}
                    className="w-full appearance-none rounded-lg py-2 pl-3 pr-8 text-xs outline-none cursor-pointer"
                    style={{
                      backgroundColor: 'var(--bg-secondary)',
                      color: 'var(--text-primary)',
                      border: '1px solid var(--border-primary)',
                    }}
                  >
                    {EXPENSE_CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.icon} {c.name}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    size={14}
                    className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none"
                    style={{ color: 'var(--text-muted)' }}
                  />
                </div>
              </div>
            ))}
          </div>

          <button onClick={save} className="btn-primary flex items-center justify-center gap-2 mt-1">
            <Check size={18} />
            Сохранить ({result.items.length} записей)
          </button>
        </div>
      )}

      {/* Success */}
      {saved && (
        <div className="neo-card slide-up flex flex-col items-center gap-3 py-8">
          <div className="w-14 h-14 rounded-full flex items-center justify-center success-check" style={{ backgroundColor: 'var(--accent-green-bg)' }}>
            <Check size={28} style={{ color: 'var(--accent-green)' }} />
          </div>
          <p className="text-base font-semibold" style={{ color: 'var(--text-primary)' }}>Чек сохранён!</p>
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
            {result.items.length} транзакций добавлено
          </p>
          <button
            onClick={reset}
            className="mt-2 text-sm font-medium"
            style={{ color: 'var(--accent-blue)', background: 'none', border: 'none', cursor: 'pointer' }}
          >
            Сканировать ещё
          </button>
        </div>
      )}
    </div>
  );
}

// =================== PAYSLIP TAB ===================

function PayslipTab() {
  const addTransactions = useStore((s) => s.addTransactions);
  const addPayslip = useStore((s) => s.addPayslip);

  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState(null);
  const fileRef = useRef(null);

  const handleFile = useCallback(async (f) => {
    if (!f) return;
    setFile(f);
    setSaved(false);
    setResult(null);
    setError(null);
    const reader = new FileReader();
    reader.onload = async (e) => {
      const compressed = await compressImage(e.target.result, 800, 0.6);
      setPreview(compressed);
    };
    reader.readAsDataURL(f);
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    const f = e.dataTransfer.files[0];
    if (f && (f.type.startsWith('image/') || f.type === 'application/pdf')) handleFile(f);
  }, [handleFile]);

  const analyze = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await analyzePayslip(file);
      setResult(data);
    } catch (err) {
      setError(err.message || 'Не удалось проанализировать тлуш');
    }
    setLoading(false);
  };

  const save = () => {
    const today = new Date().toISOString().slice(0, 10);
    const txs = [
      {
        type: 'income',
        categoryId: 'income_salary',
        amount: result.gross,
        description: `Зарплата ${result.periodLabel || result.period} \u2014 ${result.employer}`,
        date: today,
        source: 'payslip',
      },
      ...result.deductions.map((d) => ({
        type: 'deduction',
        categoryId: d.id,
        amount: d.amount,
        description: d.name,
        date: today,
        source: 'payslip',
      })),
    ];
    addTransactions(txs);
    addPayslip({
      employer: result.employer,
      period: result.period,
      gross: result.gross,
      net: result.net,
      totalDeductions: result.totalDeductions,
    });
    setSaved(true);
  };

  const reset = () => {
    setPreview(null);
    setFile(null);
    setResult(null);
    setSaved(false);
    setError(null);
  };

  const formatILS = (n) =>
    new Intl.NumberFormat('he-IL', { minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(n);

  return (
    <div className="flex flex-col gap-4">
      {/* Upload area */}
      {!preview ? (
        <div
          onDrop={handleDrop}
          onDragOver={(e) => e.preventDefault()}
          onClick={() => fileRef.current?.click()}
          className="neo-card flex flex-col items-center justify-center gap-3 cursor-pointer transition-all hover:opacity-90"
          style={{
            minHeight: 200,
            border: '2px dashed var(--border-primary)',
            backgroundColor: 'var(--bg-secondary)',
          }}
        >
          <div
            className="w-16 h-16 rounded-2xl flex items-center justify-center"
            style={{ backgroundColor: 'var(--accent-purple)', opacity: 0.15 }}
          >
            <Upload size={32} style={{ color: 'var(--accent-purple)' }} />
          </div>
          <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
            Загрузить тлуш маскорет
          </p>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
            Фото расчётного листка
          </p>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={(e) => handleFile(e.target.files[0])}
          />
        </div>
      ) : (
        <div className="neo-card flex flex-col gap-3">
          <div className="relative rounded-xl overflow-hidden" style={{ maxHeight: 220 }}>
            <img src={preview} alt="Тлуш маскорет" className="w-full object-cover rounded-xl" style={{ maxHeight: 220 }} />
            <button
              onClick={reset}
              className="absolute top-2 right-2 w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold"
              style={{ backgroundColor: 'rgba(0,0,0,0.6)', color: '#fff', border: 'none', cursor: 'pointer' }}
            >
              X
            </button>
          </div>

          {!result && !loading && !error && (
            <button onClick={analyze} className="btn-primary flex items-center justify-center gap-2">
              <Upload size={18} />
              Анализировать тлуш
            </button>
          )}

          {loading && (
            <div className="flex flex-col items-center gap-3 py-6">
              <Loader2 size={32} className="animate-spin" style={{ color: 'var(--accent-purple)' }} />
              <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                ИИ анализирует тлуш...
              </p>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                Обычно занимает 5-15 секунд
              </p>
              <div className="flex gap-1 mt-1">
                <div className="w-2 h-2 rounded-full animate-pulse-slow" style={{ backgroundColor: 'var(--accent-purple)' }} />
                <div className="w-2 h-2 rounded-full animate-pulse-slow" style={{ backgroundColor: 'var(--accent-purple)', animationDelay: '300ms' }} />
                <div className="w-2 h-2 rounded-full animate-pulse-slow" style={{ backgroundColor: 'var(--accent-purple)', animationDelay: '600ms' }} />
              </div>
            </div>
          )}

          {error && (
            <div className="flex flex-col items-center gap-3 py-4 px-4 rounded-xl" style={{ backgroundColor: 'var(--accent-red-bg)' }}>
              <AlertTriangle size={24} style={{ color: 'var(--accent-red)' }} />
              <p className="text-sm text-center" style={{ color: 'var(--accent-red)' }}>{error}</p>
              <button
                onClick={analyze}
                className="text-sm font-medium px-4 py-2 rounded-lg"
                style={{ backgroundColor: 'var(--accent-red)', color: '#fff', border: 'none', cursor: 'pointer' }}
              >
                Попробовать снова
              </button>
            </div>
          )}
        </div>
      )}

      {/* Payslip Results */}
      {result && !saved && (
        <div className="neo-card slide-up flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-semibold" style={{ color: 'var(--text-primary)' }}>{result.employer}</h3>
              {result.employerHe && (
                <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{result.employerHe}</p>
              )}
              <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>{result.periodLabel || result.period}</p>
            </div>
          </div>

          <div className="h-px" style={{ backgroundColor: 'var(--border-primary)' }} />

          {/* Waterfall breakdown */}
          <div className="flex flex-col gap-0">
            {/* Gross */}
            <div className="flex items-center justify-between py-3 px-3 rounded-t-xl" style={{ backgroundColor: 'var(--accent-green-bg)' }}>
              <div className="flex items-center gap-2">
                <span className="text-base">{'\u{1F4B0}'}</span>
                <span className="text-sm font-semibold" style={{ color: 'var(--accent-green)' }}>Брутто зарплата</span>
              </div>
              <span className="text-base font-bold" style={{ color: 'var(--accent-green)' }}>
                {formatILS(result.gross)} ₪
              </span>
            </div>

            {/* Deductions */}
            {result.deductions.map((d, idx) => {
              const cat = getCategoryById(d.id);
              const pct = ((d.amount / result.gross) * 100).toFixed(1);
              return (
                <div
                  key={d.id + idx}
                  className="flex items-center justify-between py-2.5 px-3"
                  style={{
                    backgroundColor: 'var(--bg-tertiary)',
                    borderBottom: idx < result.deductions.length - 1 ? '1px solid var(--border-primary)' : 'none',
                  }}
                >
                  <div className="flex items-center gap-2">
                    <span className="text-sm">{cat.icon}</span>
                    <div>
                      <span className="text-sm" style={{ color: 'var(--text-primary)' }}>{d.name || cat.name}</span>
                      <span className="text-xs ml-2" style={{ color: 'var(--text-muted)' }}>{pct}%</span>
                    </div>
                  </div>
                  <span className="text-sm font-medium" style={{ color: 'var(--accent-red)' }}>
                    -{formatILS(d.amount)} ₪
                  </span>
                </div>
              );
            })}

            {/* Total deductions */}
            <div
              className="flex items-center justify-between py-2.5 px-3"
              style={{
                backgroundColor: 'var(--accent-red-bg)',
                borderTop: '1px solid var(--border-primary)',
                borderBottom: '1px solid var(--border-primary)',
              }}
            >
              <span className="text-sm font-semibold" style={{ color: 'var(--accent-red)' }}>Итого отчисления</span>
              <span className="text-sm font-bold" style={{ color: 'var(--accent-red)' }}>
                -{formatILS(result.totalDeductions)} ₪
              </span>
            </div>

            {/* Net */}
            <div className="flex items-center justify-between py-3 px-3 rounded-b-xl" style={{ backgroundColor: 'var(--accent-blue)', opacity: 0.95 }}>
              <div className="flex items-center gap-2">
                <span className="text-base">{'\u{1F4B3}'}</span>
                <span className="text-sm font-bold text-white">Нетто (на руки)</span>
              </div>
              <span className="text-base font-bold text-white">
                {formatILS(result.net)} ₪
              </span>
            </div>
          </div>

          {/* Visual bar */}
          <div className="flex flex-col gap-1.5">
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Распределение зарплаты</p>
            <div className="flex w-full h-3 rounded-full overflow-hidden">
              <div
                className="h-full"
                style={{ width: `${((result.net / result.gross) * 100).toFixed(1)}%`, backgroundColor: 'var(--accent-green)' }}
              />
              {result.deductions.map((d, i) => {
                const cat = getCategoryById(d.id);
                return (
                  <div
                    key={d.id + i}
                    className="h-full"
                    style={{ width: `${((d.amount / result.gross) * 100).toFixed(1)}%`, backgroundColor: cat.color, opacity: 0.8 }}
                  />
                );
              })}
            </div>
            <div className="flex items-center gap-3 flex-wrap mt-1">
              <div className="flex items-center gap-1">
                <div className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: 'var(--accent-green)' }} />
                <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                  Нетто {((result.net / result.gross) * 100).toFixed(0)}%
                </span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: 'var(--accent-red)', opacity: 0.8 }} />
                <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                  Отчисления {((result.totalDeductions / result.gross) * 100).toFixed(0)}%
                </span>
              </div>
            </div>
          </div>

          <button onClick={save} className="btn-primary flex items-center justify-center gap-2 mt-1">
            <Check size={18} />
            Сохранить
          </button>
        </div>
      )}

      {/* Success */}
      {saved && (
        <div className="neo-card slide-up flex flex-col items-center gap-3 py-8">
          <div className="w-14 h-14 rounded-full flex items-center justify-center success-check" style={{ backgroundColor: 'var(--accent-green-bg)' }}>
            <Check size={28} style={{ color: 'var(--accent-green)' }} />
          </div>
          <p className="text-base font-semibold" style={{ color: 'var(--text-primary)' }}>Тлуш сохранён!</p>
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
            Доход и {result.deductions.length} отчислений добавлены
          </p>
          <button
            onClick={reset}
            className="mt-2 text-sm font-medium"
            style={{ color: 'var(--accent-blue)', background: 'none', border: 'none', cursor: 'pointer' }}
          >
            Сканировать ещё
          </button>
        </div>
      )}
    </div>
  );
}

// =================== VOICE TAB ===================

const SpeechRecognition = typeof window !== 'undefined'
  ? (window.SpeechRecognition || window.webkitSpeechRecognition)
  : null;

function VoiceTab() {
  const addTransaction = useStore((s) => s.addTransaction);

  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState(null);
  const [supported, setSupported] = useState(true);
  const recognitionRef = useRef(null);
  const transcriptRef = useRef('');

  useEffect(() => {
    if (!SpeechRecognition) {
      setSupported(false);
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = 'ru-RU';
    recognition.interimResults = true;
    recognition.continuous = true;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event) => {
      let text = '';
      for (let i = 0; i < event.results.length; i++) {
        text += event.results[i][0].transcript;
      }
      transcriptRef.current = text;
      setTranscript(text);
    };

    recognition.onerror = (event) => {
      if (event.error !== 'aborted') {
        setError('Ошибка распознавания: ' + event.error);
        setIsRecording(false);
      }
    };

    recognition.onend = () => {
      setIsRecording(false);
    };

    recognitionRef.current = recognition;

    return () => {
      try { recognition.abort(); } catch {}
    };
  }, []);

  const startRecording = () => {
    if (!recognitionRef.current) return;
    transcriptRef.current = '';
    setTranscript('');
    setResult(null);
    setSaved(false);
    setError(null);
    try {
      recognitionRef.current.start();
      setIsRecording(true);
    } catch {
      setError('Не удалось запустить запись');
    }
  };

  const stopRecording = () => {
    if (!recognitionRef.current) return;
    try { recognitionRef.current.stop(); } catch {}
    setIsRecording(false);
    // Delay to let final result arrive, then auto-analyze
    setTimeout(() => {
      const text = transcriptRef.current.trim();
      if (text) doAnalyze(text);
    }, 400);
  };

  const doAnalyze = async (text) => {
    setLoading(true);
    setError(null);
    try {
      const data = await parseVoiceText(text);
      setResult(data);
    } catch (err) {
      setError(err.message || 'Не удалось распознать');
    }
    setLoading(false);
  };

  const save = () => {
    addTransaction({
      type: result.type,
      categoryId: result.categoryId,
      amount: Number(result.amount),
      description: result.description,
      date: new Date().toISOString().slice(0, 10),
      source: 'voice',
    });
    setSaved(true);
  };

  const reset = () => {
    transcriptRef.current = '';
    setTranscript('');
    setResult(null);
    setSaved(false);
    setError(null);
    setLoading(false);
  };

  const allCategories = [...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES];
  const cat = result ? getCategoryById(result.categoryId) : null;

  if (!supported) {
    return (
      <div className="neo-card flex flex-col items-center gap-3 py-8">
        <AlertTriangle size={32} style={{ color: 'var(--accent-red)' }} />
        <p className="text-sm font-medium text-center" style={{ color: 'var(--text-primary)' }}>
          Ваш браузер не поддерживает распознавание речи
        </p>
        <p className="text-xs text-center" style={{ color: 'var(--text-muted)' }}>
          Используйте Chrome, Edge или Safari
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Mic button */}
      {!result && !saved && (
        <div className="neo-card flex flex-col items-center gap-5 py-8">
          <p className="text-sm text-center" style={{ color: 'var(--text-secondary)' }}>
            {isRecording ? 'Говорите...' : 'Нажмите и удерживайте для записи'}
          </p>

          <button
            onPointerDown={startRecording}
            onPointerUp={stopRecording}
            onPointerLeave={() => { if (isRecording) stopRecording(); }}
            onContextMenu={(e) => e.preventDefault()}
            className="w-24 h-24 rounded-full flex items-center justify-center transition-all select-none"
            style={{
              backgroundColor: isRecording ? 'var(--accent-red)' : 'var(--accent-blue)',
              border: 'none',
              cursor: 'pointer',
              transform: isRecording ? 'scale(1.15)' : 'scale(1)',
              boxShadow: isRecording
                ? '0 0 0 12px rgba(239,68,68,0.15), 0 0 0 24px rgba(239,68,68,0.07)'
                : '0 4px 20px rgba(59,130,246,0.3)',
            }}
          >
            <Mic size={36} color="#fff" />
          </button>

          {isRecording && (
            <div className="flex gap-1 items-end">
              <div className="w-1.5 h-4 rounded-full animate-pulse" style={{ backgroundColor: 'var(--accent-red)' }} />
              <div className="w-1.5 h-6 rounded-full animate-pulse" style={{ backgroundColor: 'var(--accent-red)', animationDelay: '150ms' }} />
              <div className="w-1.5 h-3 rounded-full animate-pulse" style={{ backgroundColor: 'var(--accent-red)', animationDelay: '300ms' }} />
              <div className="w-1.5 h-5 rounded-full animate-pulse" style={{ backgroundColor: 'var(--accent-red)', animationDelay: '100ms' }} />
              <div className="w-1.5 h-4 rounded-full animate-pulse" style={{ backgroundColor: 'var(--accent-red)', animationDelay: '250ms' }} />
            </div>
          )}

          {isRecording && transcript && (
            <div className="w-full px-2">
              <p className="text-sm px-3 py-2 rounded-xl" style={{ backgroundColor: 'var(--bg-tertiary)', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                {transcript}
              </p>
            </div>
          )}

          {!isRecording && transcript && !loading && (
            <div className="w-full px-2">
              <p className="text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Распознано:</p>
              <p className="text-sm px-3 py-2 rounded-xl" style={{ backgroundColor: 'var(--bg-tertiary)', color: 'var(--text-primary)' }}>
                «{transcript}»
              </p>
            </div>
          )}

          {loading && (
            <div className="flex items-center gap-2">
              <Loader2 size={18} className="animate-spin" style={{ color: 'var(--accent-blue)' }} />
              <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>ИИ обрабатывает...</span>
            </div>
          )}

          {error && (
            <div className="w-full px-2">
              <div className="flex items-center gap-2 py-3 px-4 rounded-xl" style={{ backgroundColor: 'var(--accent-red-bg)' }}>
                <AlertTriangle size={16} style={{ color: 'var(--accent-red)' }} />
                <p className="text-sm" style={{ color: 'var(--accent-red)' }}>{error}</p>
              </div>
            </div>
          )}

          <p className="text-xs text-center px-4" style={{ color: 'var(--text-muted)' }}>
            Например: «потратил 20 шекелей на кофе» или «купил продукты на 340»
          </p>
        </div>
      )}

      {/* Parsed result */}
      {result && !saved && (
        <div className="neo-card slide-up flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl" style={{ backgroundColor: 'var(--bg-tertiary)' }}>
              {cat?.icon || '💰'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-base font-semibold truncate" style={{ color: 'var(--text-primary)' }}>{result.description}</p>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                {result.type === 'income' ? 'Доход' : 'Расход'} · {cat?.name || result.categoryId}
              </p>
            </div>
            <p className="text-xl font-bold shrink-0" style={{ color: result.type === 'income' ? 'var(--accent-green)' : 'var(--accent-red)' }}>
              {result.type === 'income' ? '+' : '-'}{result.amount} ₪
            </p>
          </div>

          <div className="h-px" style={{ backgroundColor: 'var(--border-primary)' }} />

          <div>
            <p className="text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>Вы сказали:</p>
            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>«{transcript}»</p>
          </div>

          {/* Category selector */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>Категория</label>
            <div className="relative">
              <select
                value={result.categoryId}
                onChange={(e) => setResult(prev => ({ ...prev, categoryId: e.target.value }))}
                className="w-full appearance-none rounded-lg py-2.5 pl-3 pr-8 text-sm outline-none cursor-pointer"
                style={{
                  backgroundColor: 'var(--bg-tertiary)',
                  color: 'var(--text-primary)',
                  border: '1px solid var(--border-primary)',
                }}
              >
                {allCategories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.icon} {c.name}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={14}
                className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none"
                style={{ color: 'var(--text-muted)' }}
              />
            </div>
          </div>

          <div className="flex gap-2">
            <button onClick={reset} className="flex-1 py-2.5 rounded-xl text-sm font-medium" style={{ backgroundColor: 'var(--bg-tertiary)', color: 'var(--text-secondary)', border: 'none', cursor: 'pointer' }}>
              Заново
            </button>
            <button onClick={save} className="flex-1 btn-primary flex items-center justify-center gap-2">
              <Check size={18} />
              Сохранить
            </button>
          </div>
        </div>
      )}

      {/* Success */}
      {saved && (
        <div className="neo-card slide-up flex flex-col items-center gap-3 py-8">
          <div className="w-14 h-14 rounded-full flex items-center justify-center success-check" style={{ backgroundColor: 'var(--accent-green-bg)' }}>
            <Check size={28} style={{ color: 'var(--accent-green)' }} />
          </div>
          <p className="text-base font-semibold" style={{ color: 'var(--text-primary)' }}>
            {result.type === 'income' ? 'Доход' : 'Расход'} записан!
          </p>
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
            {result.description} — {result.amount} ₪
          </p>
          <button
            onClick={reset}
            className="mt-2 text-sm font-medium"
            style={{ color: 'var(--accent-blue)', background: 'none', border: 'none', cursor: 'pointer' }}
          >
            Записать ещё
          </button>
        </div>
      )}
    </div>
  );
}
