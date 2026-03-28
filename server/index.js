import express from 'express';
import cors from 'cors';
import multer from 'multer';
import Anthropic from '@anthropic-ai/sdk';
import { config } from 'dotenv';

config();

const app = express();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });

app.use(cors());
app.use(express.json());

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

// ============ RECEIPT SCAN ============

const RECEIPT_PROMPT = `Ты — финансовый ассистент. Проанализируй фото чека из израильского магазина.

Извлеки:
1. Название магазина (на иврите ТОЧНО как написано на чеке, и перевод на русский)
2. Дату покупки (формат YYYY-MM-DD)
3. Время покупки (формат HH:MM)
4. Каждый товар: оригинальное название на иврите ТОЧНО как написано на чеке, перевод на русский, количество, цену за единицу
5. Для каждого товара определи категорию расходов из списка ниже
6. Итоговую сумму

ВАЖНО по переводу:
- name_he — ТОЧНАЯ копия текста с чека, без изменений, без исправлений
- name_ru — понятный перевод на русский. Используй стандартные названия продуктов (например: "Молоко 3%", "Хлеб белый", "Куриная грудка")
- Если товар — известный бренд, пиши бренд + тип товара (например: "Coca-Cola 1.5л", "Тнува молоко 3%")

Список категорий (используй только эти ID):
- food_groceries — продукты, еда из супермаркета
- food_restaurants — рестораны, кафе
- food_delivery — доставка еды
- household — бытовая химия, товары для дома, моющие средства
- health_pharmacy — лекарства, аптека
- health_kupat — медицинские услуги
- children_education — детские товары, образование
- children_hobbies — детские кружки, игрушки
- shopping_clothes — одежда, обувь
- shopping_electronics — электроника, техника
- entertainment_other — развлечения
- transport_fuel — бензин, топливо

Ответь СТРОГО в формате JSON (без markdown, без \`\`\`json, только чистый JSON):
{
  "store": "название магазина на русском",
  "storeHe": "название на иврите",
  "date": "YYYY-MM-DD",
  "time": "HH:MM",
  "items": [
    {
      "name_ru": "название на русском",
      "name_he": "название на иврите",
      "quantity": 1,
      "price": 0.00,
      "categoryId": "food_groceries"
    }
  ],
  "total": 0.00
}

Если не можешь определить какое-то поле — поставь разумное значение по умолчанию.
Цены в шекелях (ILS). Количество может быть дробным (например 0.5 кг).`;

const RECEIPT_MULTI_PROMPT = `Ты — финансовый ассистент. Тебе отправлено НЕСКОЛЬКО фото ОДНОГО И ТОГО ЖЕ чека из израильского магазина (чек длинный, поэтому сфотографирован частями).

КРИТИЧЕСКИ ВАЖНО:
- Это ОДИН чек, сфотографированный в несколько частей. Фото могут перекрываться!
- Если один и тот же товар виден на нескольких фото — включи его ТОЛЬКО ОДИН РАЗ
- Сверяй товары по названию на иврите и цене. Если совпадает — это дубликат, НЕ добавляй повторно
- name_he — ТОЧНАЯ копия текста с чека, без изменений
- name_ru — понятный перевод на русский. Используй стандартные названия продуктов (например: "Молоко 3%", "Хлеб белый", "Куриная грудка")
- Если товар — известный бренд, пиши бренд + тип товара (например: "Coca-Cola 1.5л", "Тнува молоко 3%")

Извлеки:
1. Название магазина (на иврите ТОЧНО как на чеке, и перевод на русский)
2. Дату покупки (формат YYYY-MM-DD)
3. Время покупки (формат HH:MM)
4. Каждый УНИКАЛЬНЫЙ товар: название на иврите точно как на чеке, перевод на русский, количество, цену за единицу
5. Категорию расходов для каждого товара
6. Итоговую сумму (возьми с чека, не суммируй вручную)

Список категорий (используй только эти ID):
- food_groceries — продукты, еда из супермаркета
- food_restaurants — рестораны, кафе
- food_delivery — доставка еды
- household — бытовая химия, товары для дома, моющие средства
- health_pharmacy — лекарства, аптека
- health_kupat — медицинские услуги
- children_education — детские товары, образование
- children_hobbies — детские кружки, игрушки
- shopping_clothes — одежда, обувь
- shopping_electronics — электроника, техника
- entertainment_other — развлечения
- transport_fuel — бензин, топливо

Ответь СТРОГО в формате JSON (без markdown, без \`\`\`json, только чистый JSON):
{
  "store": "название магазина на русском",
  "storeHe": "название на иврите",
  "date": "YYYY-MM-DD",
  "time": "HH:MM",
  "items": [
    {
      "name_ru": "название на русском",
      "name_he": "название на иврите",
      "quantity": 1,
      "price": 0.00,
      "categoryId": "food_groceries"
    }
  ],
  "total": 0.00
}

Цены в шекелях (ILS). Количество может быть дробным (например 0.5 кг).
Если не можешь определить поле — поставь разумное значение по умолчанию.`;

app.post('/api/receipts/scan', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Файл не загружен' });
    }

    const base64Image = req.file.buffer.toString('base64');
    const mediaType = req.file.mimetype;

    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 4096,
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'image',
              source: {
                type: 'base64',
                media_type: mediaType,
                data: base64Image,
              },
            },
            {
              type: 'text',
              text: RECEIPT_PROMPT,
            },
          ],
        },
      ],
    });

    const text = response.content[0].text;

    // Parse JSON from response, handling potential markdown wrapping
    let jsonStr = text;
    const jsonMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (jsonMatch) {
      jsonStr = jsonMatch[1].trim();
    }

    const data = JSON.parse(jsonStr);
    res.json(data);
  } catch (error) {
    console.error('Receipt scan error:', error);
    res.status(500).json({
      error: 'Ошибка анализа чека',
      details: error.message
    });
  }
});

// ============ RECEIPT SCAN MULTI ============

app.post('/api/receipts/scan-multi', upload.array('images', 5), async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ error: 'Файлы не загружены' });
    }

    const imageBlocks = req.files.map(file => ({
      type: 'image',
      source: {
        type: 'base64',
        media_type: file.mimetype,
        data: file.buffer.toString('base64'),
      },
    }));

    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 8192,
      messages: [
        {
          role: 'user',
          content: [
            ...imageBlocks,
            {
              type: 'text',
              text: RECEIPT_MULTI_PROMPT,
            },
          ],
        },
      ],
    });

    const text = response.content[0].text;
    let jsonStr = text;
    const jsonMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (jsonMatch) {
      jsonStr = jsonMatch[1].trim();
    }

    const data = JSON.parse(jsonStr);
    res.json(data);
  } catch (error) {
    console.error('Receipt multi-scan error:', error);
    res.status(500).json({
      error: 'Ошибка анализа чека',
      details: error.message
    });
  }
});

// ============ PAYSLIP SCAN ============

const PAYSLIP_PROMPT = `Ты — финансовый ассистент, специалист по израильским зарплатным листкам (תלוש משכורת / тлуш маскорет).

Проанализируй фото расчётного листка и извлеки все данные.

Ответь СТРОГО в формате JSON (без markdown, без \`\`\`json, только чистый JSON):
{
  "employer": "название работодателя на русском",
  "employerHe": "название на иврите",
  "period": "MM/YYYY",
  "periodLabel": "Месяц YYYY на русском (например: Февраль 2026)",
  "gross": 0.00,
  "net": 0.00,
  "deductions": [
    {
      "id": "deductions_tax",
      "name": "Подоходный налог (מס הכנסה)",
      "amount": 0.00
    },
    {
      "id": "deductions_social",
      "name": "Битуах Леуми (ביטוח לאומי)",
      "amount": 0.00
    },
    {
      "id": "deductions_health",
      "name": "Мед. страховка (ביטוח בריאות)",
      "amount": 0.00
    },
    {
      "id": "deductions_pension",
      "name": "Пенсия работник (פנסיה עובד)",
      "amount": 0.00
    },
    {
      "id": "deductions_savings",
      "name": "Керен Иштальмут (קרן השתלמות)",
      "amount": 0.00
    }
  ],
  "totalDeductions": 0.00
}

Категории отчислений (используй эти ID):
- deductions_tax — подоходный налог (мас ахнаса)
- deductions_social — битуах леуми (национальное страхование)
- deductions_health — битуах бриют (медицинская страховка)
- deductions_pension — пенсия (доля работника)
- deductions_savings — керен иштальмут (фонд повышения квалификации)
- deductions_other — прочие отчисления (профсоюз, ваад и т.д.)

Если есть дополнительные отчисления не из списка выше — добавь их с id "deductions_other".
gross = зарплата брутто (до всех вычетов)
net = зарплата нетто (на руки, после всех вычетов)
totalDeductions = сумма всех отчислений

Суммы в шекелях (ILS). Все числа — числа, не строки.`;

app.post('/api/payslips/scan', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Файл не загружен' });
    }

    const base64Image = req.file.buffer.toString('base64');
    const mediaType = req.file.mimetype;

    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 4096,
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'image',
              source: {
                type: 'base64',
                media_type: mediaType,
                data: base64Image,
              },
            },
            {
              type: 'text',
              text: PAYSLIP_PROMPT,
            },
          ],
        },
      ],
    });

    const text = response.content[0].text;

    let jsonStr = text;
    const jsonMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (jsonMatch) {
      jsonStr = jsonMatch[1].trim();
    }

    const data = JSON.parse(jsonStr);
    res.json(data);
  } catch (error) {
    console.error('Payslip scan error:', error);
    res.status(500).json({
      error: 'Ошибка анализа тлуша',
      details: error.message
    });
  }
});

// ============ VOICE PARSE ============

const VOICE_PROMPT = `Ты — финансовый ассистент. Пользователь надиктовал голосом финансовую запись.
Разбери текст и извлеки: тип (расход или доход), сумму, описание, и подходящую категорию.

Пользователь может говорить на русском, иврите или смешивать языки.
Примеры:
- "потратил 20 шекелей на кофе" → расход 20, кофе, food_restaurants
- "заплатил 150 за бензин" → расход 150, бензин, transport_fuel
- "получил 500 шекелей бонус" → доход 500, бонус, income_bonus
- "купил продукты на 340" → расход 340, продукты, food_groceries
- "заправился на 250" → расход 250, бензин, transport_fuel
- "50 шекелей аптека" → расход 50, аптека, health_pharmacy

Категории расходов:
- food_groceries — продукты, супермаркет
- food_restaurants — рестораны, кафе, кофе
- food_delivery — доставка еды
- household — бытовая химия, товары для дома
- health_pharmacy — лекарства, аптека
- health_kupat — медицинские услуги, врач
- health_dental — стоматолог
- children_education — образование, садик
- children_hobbies — кружки, детские занятия
- shopping_clothes — одежда, обувь
- shopping_electronics — электроника, техника
- entertainment_other — развлечения, кино
- transport_fuel — бензин, заправка
- transport_public — общественный транспорт, автобус
- transport_parking — парковка
- transport_car — авто, ремонт машины
- housing_rent — аренда
- housing_electric — электричество
- housing_water — вода
- housing_gas — газ

Категории доходов:
- income_salary — зарплата
- income_freelance — фриланс
- income_bonus — бонус, премия
- income_other — прочий доход

Ответь СТРОГО в формате JSON (без markdown, без \`\`\`json, только чистый JSON):
{
  "type": "expense",
  "amount": 0,
  "description": "описание на русском",
  "categoryId": "food_groceries"
}

type может быть "expense" или "income".
Сумма — число, без валюты.
Описание — краткое и понятное, на русском.`;

app.post('/api/voice/parse', express.json(), async (req, res) => {
  try {
    const { text } = req.body;
    if (!text) {
      return res.status(400).json({ error: 'Текст не передан' });
    }

    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 256,
      messages: [
        {
          role: 'user',
          content: `${VOICE_PROMPT}\n\nТекст пользователя: "${text}"`,
        },
      ],
    });

    const responseText = response.content[0].text;
    let jsonStr = responseText;
    const jsonMatch = responseText.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (jsonMatch) {
      jsonStr = jsonMatch[1].trim();
    }

    const data = JSON.parse(jsonStr);
    res.json(data);
  } catch (error) {
    console.error('Voice parse error:', error);
    res.status(500).json({
      error: 'Ошибка распознавания',
      details: error.message
    });
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', hasApiKey: !!process.env.ANTHROPIC_API_KEY });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`MoneyLens API server running on port ${PORT}`);
  if (!process.env.ANTHROPIC_API_KEY) {
    console.warn('WARNING: ANTHROPIC_API_KEY is not set! Scanning will not work.');
    console.warn('Create a .env file with: ANTHROPIC_API_KEY=your-key-here');
  }
});
