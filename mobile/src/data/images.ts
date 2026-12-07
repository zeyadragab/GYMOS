/**
 * Stock photos (Unsplash, free licence) for meals and classes. They load from the internet at run time,
 * so every spot that shows one also has a fallback (icon / colour) for when the phone is offline.
 * Replace an id, or point a gym at its own hosted photos, without touching any screen.
 */
export const photo = (id: string, w = 600, h = 400) => `https://images.unsplash.com/photo-${id}?w=${w}&h=${h}&fit=crop&auto=format&q=70`

const P = {
  steak: '1600891964092-4316c288032e', chicken: '1532550907401-a500c9a57435', fish: '1467003909585-2f8a72700288', egg: '1525351484163-7529414344d8',
  bowl: '1517673400267-0251440c45dc', salad: '1512621776951-a57141f2eefd', rice: '1516684732162-798a0062be99', pasta: '1621996346565-e3dbc646d9a9',
  fruit: '1619566636858-adf3ef46400b', banana: '1571771894821-ce9b6c11b08e', nuts: '1508061253366-f7da158b6d46',
  gym: '1517836357463-d25dfeac3438', spin: '1520877880798-5ee004e3f11e', ropes: '1599058917212-d750089bc07e', functional: '1517963879433-6ad2b056d712', yoga: '1544367567-0f2fcb009e0b', pilates: '1518611012118-696072aa579a',
  weights: '1581009146145-b5ef050c2e1e', boxing: '1549719386-74dfcbf7dbed', stretch: '1571019613454-1cb2f99b2d8b', group: '1534258936925-c58bed479fcb',
} as const

/** Food id -> photo id (see data/foods.ts). */
export const FOOD_PHOTO: Record<string, string> = {
  chicken: P.chicken, eggs: P.egg, tuna: P.fish, beef: P.steak, yogurt: P.bowl, foul: P.salad,
  rice: P.rice, oats: P.bowl, bread: P.egg, pasta: P.pasta, potato: P.steak,
  banana: P.banana, apple: P.fruit, salad: P.salad, dates: P.fruit,
  nuts: P.nuts, pb: P.nuts, whey: P.weights,
}

/** Class id -> photo id (see data/data.ts). */
export const CLASS_PHOTO: Record<string, string> = {
  c1: P.ropes, c2: P.spin, c3: P.yoga, c4: P.weights, c5: P.pilates, c6: P.functional, c7: P.boxing, c8: P.stretch,
}

/** Workout category id -> photo id (see data/programs.ts). */
export const CATEGORY_PHOTO: Record<string, string> = { strength: P.weights, cardio: P.spin, core: P.pilates, hiit: P.ropes }

/** Photo for a logged meal, found by matching its name to a food in the list. */
export const mealPhoto = (name: string | { ar: string; en: string }, foods: { id: string; name: { ar: string; en: string } }[]) => {
  const n = typeof name === 'string' ? name : name.en
  const f = foods.find(x => x.name.en === n || x.name.ar === n)
  return f ? FOOD_PHOTO[f.id] : undefined
}
