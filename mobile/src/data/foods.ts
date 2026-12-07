import type { Loc } from '@/i18n'
import type { IconName } from '@/ui/Icon'

/**
 * Common foods for the nutrition screens. Numbers are per 100 g (cooked where it matters),
 * rounded from public nutrition tables. Gyms can replace this list later from Supabase.
 */
export type FoodCat = 'protein' | 'carbs' | 'fruitveg' | 'snacks'
export type Food = { id: string; cat: FoodCat; name: Loc; protein: number; carbs: number; fat: number; serving: number; note: Loc }

export const FOOD_CATS: { id: FoodCat; name: Loc; icon: IconName }[] = [
  { id: 'protein', name: { ar: 'بروتين', en: 'Protein' }, icon: 'dumbbell' },
  { id: 'carbs', name: { ar: 'نشويات', en: 'Carbs' }, icon: 'flame' },
  { id: 'fruitveg', name: { ar: 'فاكهة وخضار', en: 'Fruit & veg' }, icon: 'heart' },
  { id: 'snacks', name: { ar: 'سناكس', en: 'Snacks' }, icon: 'star' },
]

const f = (id: string, cat: FoodCat, ar: string, en: string, protein: number, carbs: number, fat: number, serving: number, noteAr: string, noteEn: string): Food =>
  ({ id, cat, name: { ar, en }, protein, carbs, fat, serving, note: { ar: noteAr, en: noteEn } })

export const FOODS: Food[] = [
  f('chicken', 'protein', 'صدور فراخ مشوية', 'Grilled chicken breast', 31, 0, 3.6, 150, 'بروتين عالي ودهون قليلة', 'High protein, low fat'),
  f('eggs', 'protein', 'بيض مسلوق', 'Boiled eggs', 13, 1.1, 11, 100, 'بيضتين تقريباً', 'About two eggs'),
  f('tuna', 'protein', 'تونة في مية', 'Tuna in water', 26, 0, 1, 120, 'علبة صغيرة', 'One small can'),
  f('beef', 'protein', 'لحمة قليلة الدهن', 'Lean beef', 26, 0, 10, 150, 'غنية بالحديد', 'Rich in iron'),
  f('yogurt', 'protein', 'زبادي يوناني', 'Greek yogurt', 10, 3.6, 0.4, 170, 'سناك بروتين سهل', 'Easy protein snack'),
  f('foul', 'protein', 'فول مدمس', 'Foul medames', 8, 18, 0.5, 200, 'فطار مصري مشبع', 'Filling Egyptian breakfast'),
  f('rice', 'carbs', 'رز أبيض', 'White rice', 2.7, 28, 0.3, 200, 'طاقة قبل التمرين', 'Energy before training'),
  f('oats', 'carbs', 'شوفان', 'Oats', 13, 68, 6.5, 50, 'ألياف وطاقة طويلة', 'Fibre and steady energy'),
  f('bread', 'carbs', 'عيش بلدي', 'Baladi bread', 9, 50, 1.5, 90, 'رغيف واحد', 'One loaf'),
  f('pasta', 'carbs', 'مكرونة', 'Pasta', 5.8, 31, 0.9, 200, 'مسلوقة', 'Boiled'),
  f('potato', 'carbs', 'بطاطس مسلوقة', 'Boiled potato', 2, 17, 0.1, 200, 'بوتاسيوم وطاقة', 'Potassium and energy'),
  f('banana', 'fruitveg', 'موز', 'Banana', 1.1, 23, 0.3, 120, 'سريع قبل التمرين', 'Quick pre-workout'),
  f('apple', 'fruitveg', 'تفاح', 'Apple', 0.3, 14, 0.2, 180, 'سناك خفيف', 'Light snack'),
  f('salad', 'fruitveg', 'سلطة خضرا', 'Green salad', 1.2, 4, 0.2, 200, 'كمية كبيرة وسعرات قليلة', 'Big portion, few calories'),
  f('dates', 'fruitveg', 'بلح', 'Dates', 2.5, 75, 0.4, 40, 'سكر طبيعي', 'Natural sugar'),
  f('nuts', 'snacks', 'مكسرات مشكلة', 'Mixed nuts', 20, 21, 54, 30, 'دهون صحية، بس سعراتها عالية', 'Healthy fats, but high calories'),
  f('pb', 'snacks', 'زبدة فول سوداني', 'Peanut butter', 25, 20, 50, 30, 'معلقتين', 'Two spoons'),
  f('whey', 'snacks', 'واي بروتين', 'Whey protein', 78, 8, 6, 30, 'سكوب واحد', 'One scoop'),
]

export const kcal100 = (x: Pick<Food, 'protein' | 'carbs' | 'fat'>) => Math.round(x.protein * 4 + x.carbs * 4 + x.fat * 9)
export const foodIcon = (x: Food): IconName => FOOD_CATS.find(c => c.id === x.cat)!.icon
