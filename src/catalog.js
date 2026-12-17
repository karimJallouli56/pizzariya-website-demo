export const CURRENCY = 'TND'
export const CURRENCY_LOCALE = 'fr-FR'
export const DELIVERY_FEE = 3.5

export const SIZES = [
  { id: 'classique', label: 'Classique', diameter: '26 cm' },
  { id: 'grande', label: 'Grande', diameter: '32 cm' },
]

export const PIZZAS = [
  {
    id: 'margherita',
    name: 'Margherita',
    category: 'La classique',
    description: 'La simplicité qui met tout le monde d’accord.',
    ingredients: 'Tomate, mozzarella, basilic frais',
    image: 'margherita-cutout.webp',
    prices: { classique: 14, grande: 18 },
    extras: [
      { id: 'burrata', name: 'Burrata', price: 3.5 },
      { id: 'mozzarella', name: 'Mozzarella en plus', price: 2 },
      { id: 'olives', name: 'Olives noires', price: 1.5 },
    ],
  },
  {
    id: 'regina',
    name: 'Regina',
    category: 'La généreuse',
    description: 'Un grand classique, tout juste sorti du four.',
    ingredients: 'Tomate, mozzarella, champignons, jambon',
    image: 'regina-cutout.webp',
    prices: { classique: 16, grande: 20 },
    extras: [
      { id: 'champignons', name: 'Champignons en plus', price: 1.5 },
      { id: 'mozzarella', name: 'Mozzarella en plus', price: 2 },
      { id: 'jambon', name: 'Jambon en plus', price: 2.5 },
    ],
  },
  {
    id: 'diavola',
    name: 'Diavola',
    category: 'Un peu relevée',
    description: 'Du caractère, juste ce qu’il faut.',
    ingredients: 'Tomate, mozzarella, salami piquant, piment',
    image: 'diavola-cutout.webp',
    prices: { classique: 18.5, grande: 22.5 },
    extras: [
      { id: 'piment', name: 'Piment frais', price: 1 },
      { id: 'mozzarella', name: 'Mozzarella en plus', price: 2 },
      { id: 'salami', name: 'Salami piquant', price: 3.5 },
    ],
  },
  {
    id: 'quattro-formaggi',
    name: 'Quattro Formaggi',
    category: 'Très fromagère',
    description: 'Quatre fromages fondants, rien à ajouter.',
    ingredients: 'Mozzarella, gorgonzola, parmesan, emmental',
    image: 'quattro-formaggi-cutout.webp',
    prices: { classique: 19, grande: 23 },
    extras: [
      { id: 'parmesan', name: 'Parmesan affiné', price: 2.5 },
      { id: 'gorgonzola', name: 'Gorgonzola', price: 3.5 },
      { id: 'mozzarella', name: 'Mozzarella en plus', price: 2 },
    ],
  },
  {
    id: 'vegetariana',
    name: 'Vegetariana',
    category: 'Du jardin',
    description: 'Des légumes rôtis et de belles couleurs.',
    ingredients: 'Poivrons, courgettes, olives, mozzarella',
    image: 'vegetariana-cutout.webp',
    prices: { classique: 15, grande: 19 },
    extras: [
      { id: 'olives', name: 'Olives noires', price: 1.5 },
      { id: 'feta', name: 'Feta', price: 2 },
      { id: 'champignons', name: 'Champignons', price: 1.5 },
    ],
  },
  {
    id: 'prosciutto-rucola',
    name: 'Prosciutto & Rucola',
    category: 'La raffinée',
    description: 'Une touche fraîche sur une pâte dorée.',
    ingredients: 'Jambon cru, roquette, parmesan, mozzarella',
    image: 'prosciutto-rucola-cutout.webp',
    prices: { classique: 22, grande: 27 },
    extras: [
      { id: 'parmesan', name: 'Parmesan affiné', price: 2.5 },
      { id: 'rucola', name: 'Roquette en plus', price: 1.5 },
      { id: 'burrata', name: 'Burrata', price: 3.5 },
    ],
  },
]

export function formatPrice(amount) {
  return `${new Intl.NumberFormat(CURRENCY_LOCALE).format(amount)} ${CURRENCY}`
}

export function pizzaPrice(pizza, sizeId, extraIds = []) {
  return pizza.prices[sizeId] + pizza.extras
    .filter((extra) => extraIds.includes(extra.id))
    .reduce((total, extra) => total + extra.price, 0)
}
