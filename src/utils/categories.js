export const EXPENSE_CATEGORIES = [
  { id: 'food_groceries', icon: '\u{1F6D2}', name: 'Супермаркет', nameHe: 'סופר / מכולת', color: '#22C55E' },
  { id: 'food_restaurants', icon: '\u{1F37D}\uFE0F', name: 'Рестораны', nameHe: 'מסעדות', color: '#EAB308' },
  { id: 'food_delivery', icon: '\u{1F6F5}', name: 'Доставка', nameHe: 'משלוחים', color: '#F97316' },
  { id: 'housing_rent', icon: '\u{1F3E0}', name: 'Аренда', nameHe: 'שכירות', color: '#3B82F6' },
  { id: 'housing_arnona', icon: '\u{1F3DB}\uFE0F', name: 'Арнона', nameHe: 'ארנונה', color: '#2563EB' },
  { id: 'housing_vaad', icon: '\u{1F3E2}', name: 'Ваад байт', nameHe: 'ועד בית', color: '#1D4ED8' },
  { id: 'housing_electric', icon: '\u26A1', name: 'Электричество', nameHe: 'חשמל', color: '#F59E0B' },
  { id: 'housing_water', icon: '\u{1F4A7}', name: 'Вода', nameHe: 'מים', color: '#06B6D4' },
  { id: 'housing_gas', icon: '\u{1F525}', name: 'Газ', nameHe: 'גז', color: '#F97316' },
  { id: 'transport_fuel', icon: '\u26FD', name: 'Бензин', nameHe: 'דלק', color: '#64748B' },
  { id: 'transport_public', icon: '\u{1F68C}', name: 'Транспорт', nameHe: 'תחבורה ציבורית', color: '#0EA5E9' },
  { id: 'transport_parking', icon: '\u{1F17F}\uFE0F', name: 'Парковки', nameHe: 'חניה', color: '#94A3B8' },
  { id: 'transport_car', icon: '\u{1F697}', name: 'Авто', nameHe: 'טיפול רכב', color: '#475569' },
  { id: 'health_kupat', icon: '\u{1F3E5}', name: 'Купат Холим', nameHe: 'קופת חולים', color: '#DC2626' },
  { id: 'health_pharmacy', icon: '\u{1F48A}', name: 'Лекарства', nameHe: 'תרופות', color: '#E11D48' },
  { id: 'health_dental', icon: '\u{1F9B7}', name: 'Стоматолог', nameHe: 'רופא שיניים', color: '#FB7185' },
  { id: 'children_education', icon: '\u{1F4DA}', name: 'Образование', nameHe: 'חינוך / גנים', color: '#A855F7' },
  { id: 'children_hobbies', icon: '\u{1F3A8}', name: 'Кружки', nameHe: 'חוגים', color: '#C084FC' },
  { id: 'shopping_clothes', icon: '\u{1F455}', name: 'Одежда', nameHe: 'ביגוד', color: '#F472B6' },
  { id: 'shopping_electronics', icon: '\u{1F4F1}', name: 'Техника', nameHe: 'אלקטרוניקה', color: '#38BDF8' },
  { id: 'household', icon: '\u{1F9F9}', name: 'Быт. химия', nameHe: 'ניקיון / בית', color: '#4ADE80' },
  { id: 'entertainment_subs', icon: '\u{1F4FA}', name: 'Подписки', nameHe: 'מנויים', color: '#C084FC' },
  { id: 'entertainment_other', icon: '\u{1F3AC}', name: 'Развлечения', nameHe: 'בילויים', color: '#E879F9' },
  { id: 'mortgage_payment', icon: '\u{1F3E0}', name: 'Ипотека (машканта)', nameHe: 'משכנתא', color: '#6D28D9' },
  { id: 'credit_payment', icon: '\u{1F3E6}', name: 'Платёж по кредиту', nameHe: 'תשלום הלוואה', color: '#7C3AED' },
  { id: 'installment_payment', icon: '\u{1F4F1}', name: 'Рассрочка', nameHe: 'תשלומים', color: '#8B5CF6' },
  { id: 'subscription', icon: '\u{1F4FA}', name: 'Подписка', nameHe: 'מנוי', color: '#A78BFA' },
  { id: 'insurance_car', icon: '\u{1F697}', name: 'Страховка авто', nameHe: 'ביטוח רכב', color: '#6366F1' },
  { id: 'insurance_home', icon: '\u{1F3E0}', name: 'Страховка квартиры', nameHe: 'ביטוח דירה', color: '#818CF8' },
  { id: 'insurance_life', icon: '\u{1F6E1}\uFE0F', name: 'Страховка жизни', nameHe: 'ביטוח חיים', color: '#4F46E5' },
];

export const DEDUCTION_CATEGORIES = [
  { id: 'deductions_tax', icon: '\u{1F3DB}\uFE0F', name: 'Налоги', nameHe: 'מיסים', color: '#EF4444' },
  { id: 'deductions_social', icon: '\u{1F6E1}\uFE0F', name: 'Битуах Леуми', nameHe: 'ביטוח לאומי', color: '#F97316' },
  { id: 'deductions_health', icon: '\u{1F48A}', name: 'Мед. страховка', nameHe: 'ביטוח בריאות', color: '#EC4899' },
  { id: 'deductions_pension', icon: '\u{1F3E6}', name: 'Пенсия', nameHe: 'פנסיה', color: '#8B5CF6' },
  { id: 'deductions_savings', icon: '\u{1F4C8}', name: 'Иштальмут', nameHe: 'קרן השתלמות', color: '#6366F1' },
  { id: 'deductions_other', icon: '\u{1F4CE}', name: 'Прочие', nameHe: 'ניכויים אחרים', color: '#6B7280' },
];

export const INCOME_CATEGORIES = [
  { id: 'income_salary', icon: '\u{1F4B0}', name: 'Зарплата', color: '#059669' },
  { id: 'income_freelance', icon: '\u{1F4BB}', name: 'Фриланс', color: '#10B981' },
  { id: 'income_bonus', icon: '\u{1F381}', name: 'Бонус', color: '#34D399' },
  { id: 'income_tax_return', icon: '\u{1F4B8}', name: 'Возврат налога', color: '#6EE7B7' },
  { id: 'income_other', icon: '\u{1F4B5}', name: 'Прочий доход', color: '#A7F3D0' },
];

export const ALL_CATEGORIES = [...EXPENSE_CATEGORIES, ...DEDUCTION_CATEGORIES, ...INCOME_CATEGORIES];

export function getCategoryById(id) {
  return ALL_CATEGORIES.find(c => c.id === id) || { id: 'unknown', icon: '\u2753', name: 'Неизвестно', color: '#6B7280' };
}

export const QUICK_EXPENSE_CATEGORIES = [
  'food_groceries', 'food_restaurants', 'food_delivery',
  'transport_fuel', 'transport_public', 'health_pharmacy',
  'housing_rent', 'children_education', 'entertainment_other',
];
