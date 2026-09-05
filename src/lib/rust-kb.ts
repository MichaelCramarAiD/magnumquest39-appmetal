type Weapon = { name: string; damage: number; cost: number; ammo: string; note: string };

const WEAPONS: Record<string, Weapon> = {
  ak47: {
    name: "AK-47",
    damage: 50,
    cost: 200,
    ammo: "5.56",
    note: "Универсал для рейда и PvP. Короткие очереди.",
  },
  mp5: {
    name: "MP5",
    damage: 35,
    cost: 150,
    ammo: "Pistol",
    note: "Сильнее вблизи, слабее на дистанции.",
  },
  tommy: {
    name: "Tommy Gun",
    damage: 38,
    cost: 100,
    ammo: "Pistol",
    note: "Ранний автомат. Хорош до LR/AK.",
  },
  lr300: {
    name: "LR-300",
    damage: 40,
    cost: 175,
    ammo: "5.56",
    note: "Меньше отдачи, чем у AK.",
  },
  bolt: {
    name: "Bolt Action",
    damage: 80,
    cost: 250,
    ammo: "5.56",
    note: "Один точный выстрел, затем смена позиции.",
  },
  custom: {
    name: "Custom SMG",
    damage: 30,
    cost: 80,
    ammo: "Pistol",
    note: "Дешёвый старт. Не основное в рейде.",
  },
};

function includesAny(q: string, words: string[]) {
  return words.some((w) => q.includes(w));
}

export function askRust(question: string): string {
  const q = question.toLowerCase();
  for (const [key, w] of Object.entries(WEAPONS)) {
    if (q.includes(key) || q.includes(w.name.toLowerCase())) {
      return `${w.name}: урон ${w.damage}, стоимость ${w.cost} металла, патроны ${w.ammo}. ${w.note}`;
    }
  }
  if (includesAny(q, ["оружие", "weapon", "gun", "автомат", "винтов"])) {
    return "Стартовый набор: Custom → Tommy/MP5 → AK или LR. Bolt — если есть позиция. Спросите модель.";
  }
  if (includesAny(q, ["лут", "loot", "ресурс", "ящик", "сундук", "бочка"])) {
    if (includesAny(q, ["воен", "military"])) return "Военные ящики и оружейные: оружие, броня, компоненты.";
    if (includesAny(q, ["монумент", "monument"])) return "Сундуки и бочки у монументов: металлолом, компоненты, еда.";
    if (includesAny(q, ["шахт", "подзем"])) return "Шахты: сера, руда. Берите кирку и свет.";
    if (includesAny(q, ["нефть", "oil"])) return "Нефтяная вышка: элитный лут, высокий риск.";
    return "Лут: military — оружие; monuments — компоненты; underground — сера. Уточните точку.";
  }
  if (includesAny(q, ["база", "base", "строить", "фундамент", "стена"])) {
    return "База: фундамент → треугольные стены → шкаф → печи. Не светите TC с улицы. Серу храните отдельно.";
  }
  if (includesAny(q, ["цена", "price", "продать", "купить", "рынок", "сер"])) {
    if (includesAny(q, ["сер", "sulfur"])) return "Сера ~100 ₽/ед. Копить пачками до рейда.";
    if (includesAny(q, ["металл", "metal"])) return "Металл ~2 ₽/ед. Дешёвый, объёмный.";
    if (includesAny(q, ["взрыв", "c4"])) return "Взрывчатка ~50 ₽. Не продавайте в минус перед вайпом.";
    return "Ориентир: сера 100, металл 2, взрывчатка 50.";
  }
  if (includesAny(q, ["рейд", "raid"])) {
    return "Рейд: считайте серу заранее. Satchel на дерево, C4 на бронь. Уходите по таймеру, не по луту.";
  }
  if (includesAny(q, ["пвп", "pvp", "бой", "тактик"])) {
    return "PvP: звук важнее прицела. Не спринтуйте на гребне. Медикаменты в хоткеях 4–5.";
  }
  return "Могу по Rust: оружие, лут, база, цены, рейд, PvP. Сформулируйте короче.";
}
