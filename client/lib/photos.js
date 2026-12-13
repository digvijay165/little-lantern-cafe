// Photos from Unsplash (free to use under the Unsplash License), served from their CDN.
// Items without their own photo fall back to one for their category.
const unsplash = (id, width = 800, height) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&q=70&w=${width}${height ? `&h=${height}` : ''}`;

const ITEM_PHOTOS = {
  espresso: '1559496417-e7f25cb247f3',
  'flat-white': '1561047029-3000c68339ca',
  cappuccino: '1572442388796-11668a67e53d',
  'cold-brew': '1461023058943-07fcbe16d735',
  'filter-kaapi': '1514432324607-a09d9b4aefdd',
  'masala-chai': '1544787219-7f47ccb76574',
  'matcha-latte': '1515823064-d6e0c04616a7',
  'hot-chocolate': '1542990253-0d0f5be5f0ed',
  'fresh-lime': '1513558161293-cdaf765ed2fd',
  'avocado-toast': '1525351484163-7529414344d8',
  'masala-omelette': '1525351326368-efbb5cb6814d',
  'granola-bowl': '1488477181946-6428a0291777',
  'butter-croissant': '1555507036-ab1f4038808a',
  'cardamom-bun': '1608198093002-ad4e005484ec',
  'banana-bread': '1509440159596-0249088772ff',
  'almond-cake': '1565958011703-44f9829ba187',
  'paneer-sandwich': '1528735602780-2552fd46c7af',
  'chicken-pesto': '1528735602780-2552fd46c7af',
  'buddha-bowl': '1512621776951-a57141f2eefd',
  'tomato-soup': '1547592166-23ac45744acd'
};

const CATEGORY_PHOTOS = {
  Coffee: '1509042239860-f550ce710b93',
  'Tea & more': '1544787219-7f47ccb76574',
  Breakfast: '1525351484163-7529414344d8',
  Bakery: '1517433670267-08bbd4be890f',
  Lunch: '1512621776951-a57141f2eefd'
};

export const SCENE = {
  hero: unsplash('1509042239860-f550ce710b93', 1400),
  counter: unsplash('1453614512568-c4024d13c247', 1000),
  bakery: unsplash('1517433670267-08bbd4be890f', 900),
  beans: unsplash('1447933601403-0c6688de566e', 900),
  room: unsplash('1554118811-1e0d58224f24', 1400)
};

export function itemPhoto(item, width = 480) {
  const id = ITEM_PHOTOS[item.slug] || CATEGORY_PHOTOS[item.category] || CATEGORY_PHOTOS.Coffee;
  return unsplash(id, width, Math.round(width * 0.75));
}
