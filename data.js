// All the food and challenge data lives here, so it is easy to change.
// Ingredient format inside I("..."): "Name|quantity|unit|section", comma separated.
// Sections: m = meat/fish/eggs, v = veg & fruit, d = curd, milk & paneer, g = rice, millets, dals & batter, p = pantry
window.GUT = {};
const I = s => s.split(/,(?![^(]*\))/).map(x => { const [n, q, u, c] = x.split("|"); return [n.trim(), +q, u, c]; });

GUT.SECTIONS = { m: "Meat, fish & eggs", v: "Vegetables & fruit", d: "Curd, milk & paneer", g: "Rice, millets, dals & batter", p: "Pantry" };

// ---------- 60-day challenge: one new habit each week, earlier ones stay ----------
// Index matters: it matches the 9 ticks saved by older versions of the app.
GUT.HABITS9 = [
  { t: "10 min walk after each meal (build up to 8,000 steps)", why: "A short walk after food lowers the sugar spike and helps digestion. It is the easiest habit to start with." },
  { t: "Overnight fast: 12 hours (14 if easy)", why: "A long break from food at night gives your gut time to rest and repair, and helps your body use stored fat." },
  { t: "Drink 2 to 2.5 litres of water", why: "Water keeps motions soft and regular and helps fibre do its work. Most tiredness at 4 PM is thirst." },
  { t: "Sleep 7 to 8 hours, same bedtime", why: "Poor sleep raises hunger hormones and belly fat. The same bedtime every night matters more than a late lie-in." },
  { t: "2 anti-inflammatory foods; no packaged snacks, sugary drinks, deep-fried food", why: "Turmeric, ginger, greens, fruit, curd and fish calm the gut. Packaged and fried food does the opposite." },
  { t: "30 min exercise", why: "Muscles burn sugar and visceral fat. Brisk or interval walking counts." },
  { t: "10 rounds box breathing + 10 min meditation", why: "Stress slows digestion and raises cortisol, which stores belly fat. Slow breathing switches the body to rest mode." },
  { t: "Protein in every meal", why: "Protein keeps you full for longer, protects muscle and cuts sugar cravings. Aim for 25 to 30 g at each main meal." },
  { t: "One no-grain meal a day (dinner)", why: "Skipping rice and wheat at dinner lowers the night-time sugar load and helps the fast work better." }
];
// Weeks 1 to 8 are 7 days each; week 9 is days 57 to 60.
GUT.WEEK_LEN = [7, 7, 7, 7, 7, 7, 7, 7, 4];
GUT.DEFAULT_START = "2027-01-01";

// Extra habits from the visceral-fat video. Not counted in the score.
GUT.HABITS = [
  ["protein", "25 to 30 g protein at breakfast"],
  ["noliquid", "No liquid calories (only water, chaas, lemon water, green tea, black coffee; no sugar)"],
  ["nocaf", "No tea or coffee after 12 noon"],
  ["phone", "Phone away 30 min before bed, charged outside the bedroom"]
];

// ---------- recipes ----------
// Each: [title, [steps], YouTube search words]. Video links are YouTube searches, not checked videos.
GUT.RECIPES = {
  idli: ["Idli", ["Use ready idli batter or soak 3 cups idli rice + 1 cup urad dal, grind, ferment overnight.", "Grease the idli plate, pour batter, steam 10 to 12 minutes.", "Done when a knife comes out clean."], "soft idli recipe tamil"],
  ragiidli: ["Ragi idli", ["Mix 1 cup ragi flour into 2 cups idli batter with a little salt and water.", "Rest 30 minutes (or ferment overnight).", "Steam 12 minutes like normal idli."], "ragi idli recipe"],
  dosa: ["Dosa / egg dosa", ["Heat the tawa, spread a ladle of batter thin.", "For egg dosa: break 1 egg on top, spread, add pepper, salt, onion.", "A few drops of oil, cook, flip briefly."], "egg dosa recipe tamil"],
  ragidosa: ["Ragi dosa", ["Mix 80 g ragi flour, 2 tbsp rice flour, chopped onion, green chilli, salt and water to a thin batter.", "Pour from the edge of a hot tawa to fill gaps (like rava dosa).", "Cook till crisp, little oil."], "instant ragi dosa recipe"],
  pesarattu: ["Pesarattu (moong dosa)", ["Soak 80 g whole green moong 6 hours or overnight.", "Grind with ginger, green chilli, cumin and salt to a smooth batter. No rice needed.", "Spread thin on a hot tawa, top with onion, cook both sides."], "pesarattu recipe andhra"],
  adai: ["Adai", ["Soak rice, chana, toor and urad dal together 3 hours.", "Grind coarse with red chilli, ginger, curry leaves, salt.", "Spread thick on the tawa, make a hole in the middle, drizzle oil, cook both sides."], "adai dosa recipe"],
  pongal: ["Ven pongal", ["Dry roast 40 g rice + 20 g moong dal, then pressure cook with 4 times water (4 whistles).", "Temper 1 tsp ghee with pepper, cumin, ginger, curry leaves.", "Mix in, add salt. Keep it to 1 cup."], "ven pongal recipe"],
  sambar: ["Sambar", ["Pressure cook 30 g toor dal with turmeric.", "Boil drumstick, brinjal, onion, tomato in tamarind water with sambar powder.", "Add the mashed dal, simmer 5 minutes, temper mustard and curry leaves."], "drumstick sambar recipe tamil"],
  podimas: ["Egg podimas", ["Heat 1 tsp oil, add mustard, onion, green chilli, curry leaves.", "Add 2 beaten eggs with turmeric, pepper, salt.", "Stir till cooked and crumbly."], "egg podimas recipe"],
  chutney: ["Chutney (tomato, peanut, ginger or coconut)", ["Tomato: saute onion, tomato, red chilli, grind.", "Peanut: grind roasted groundnuts with chilli, tamarind, salt.", "Ginger: saute ginger, chilli and a bit of tamarind, grind. Temper with mustard."], "peanut chutney recipe"],
  chettinad: ["Chettinad chicken kuzhambu", ["Dry roast pepper, fennel, cumin, coriander seeds, red chilli, a little coconut; grind.", "Saute onion, tomato, ginger garlic paste, add 150 g chicken and turmeric.", "Add the masala and water, simmer 20 minutes. 1 tsp oil is enough."], "chettinad chicken kulambu"],
  natikoli: ["Nati koli saaru / kori saaru", ["Grind coconut, poppy seeds, roasted coriander, pepper, onion, garlic.", "Pressure cook chicken (country chicken needs 5 to 6 whistles) with onion and turmeric.", "Add the paste and water, boil 10 minutes. Thin, soupy curry."], "nati koli saaru recipe"],
  meenkuzhambu: ["Meen kuzhambu (mathi or bangda)", ["Soak tamarind, take the juice. Saute small onions, garlic, tomato.", "Add chilli and coriander powder, tamarind water, boil 10 minutes.", "Add cleaned fish, cook gently 8 minutes without stirring hard."], "mathi meen kulambu"],
  pulusu: ["Chepala pulusu (Andhra fish)", ["Saute onion, green chilli, curry leaves; add chilli powder, turmeric.", "Add tamarind juice and a chopped tomato, boil till thick.", "Add fish, simmer 10 minutes. Better after 2 hours."], "chepala pulusu andhra"],
  kodikura: ["Andhra kodi kura", ["Marinate chicken with curd, turmeric, chilli, salt.", "Saute onion, ginger garlic, green chilli, add chicken.", "Add garam masala, cook covered 20 minutes till dry-ish."], "andhra chicken curry"],
  pepperchicken: ["Pepper chicken varuval", ["Marinate chicken with turmeric, ginger garlic, salt.", "Saute onion and curry leaves in 1 tsp oil, add chicken, cook covered.", "Finish with lots of crushed pepper and fennel till dry."], "pepper chicken chettinad dry"],
  fishfry: ["Tawa fish fry", ["Rub fish with chilli powder, turmeric, lemon, ginger garlic paste, salt.", "Rest 20 minutes.", "Shallow fry on a tawa with 1 tsp oil, 4 minutes each side. No rava coat."], "tawa fish fry recipe"],
  eggcurry: ["Muttai kuzhambu (egg curry)", ["Boil 3 eggs, peel, make slits.", "Saute onion, tomato, add chilli, coriander powder, a little coconut paste.", "Add water, boil, drop in eggs, simmer 5 minutes."], "muttai kulambu recipe"],
  chickensoup: ["Nattu kozhi soup", ["Pressure cook chicken pieces with onion, tomato, garlic, ginger, turmeric, pepper and cumin (crushed).", "Use 3 cups water, 5 whistles for country chicken.", "Add coriander, salt. Drink with the pieces."], "nattu kozhi soup"],
  poriyal: ["Poriyal / palya (beans, cabbage, carrot, beetroot, avarakkai, okra)", ["Chop the veg fine.", "Temper mustard, urad dal, curry leaves, green chilli in 1 tsp oil.", "Add veg, salt, sprinkle water, cover and cook. Finish with grated coconut."], "beans poriyal recipe"],
  keerai: ["Keerai poriyal / masiyal / kootu", ["Wash and chop 1 bunch keerai.", "Poriyal: temper, add keerai, salt, cook 5 minutes, add coconut.", "Masiyal: cook with garlic and cumin, mash. Kootu: add cooked moong dal."], "keerai masiyal recipe"],
  pappu: ["Tomato pappu / gongura pappu", ["Pressure cook 40 g toor dal with tomato (or gongura leaves), green chilli, turmeric.", "Mash well.", "Temper mustard, garlic, red chilli, curry leaves in 1 tsp oil."], "tomato pappu andhra"],
  bisibele: ["Bisi bele bath", ["Pressure cook 60 g rice, 40 g toor dal and mixed veg with 4 times water.", "Add tamarind juice and 1.5 tsp bisi bele bath powder, simmer.", "Temper mustard, curry leaves; use 1 tsp ghee, not more."], "bisi bele bath recipe"],
  ragimudde: ["Ragi mudde", ["Boil 1 cup water with a pinch of salt.", "Add 100 g ragi flour, don't stir, cook 2 minutes.", "Mix hard with a wooden stick till smooth, shape into balls with wet hands."], "ragi mudde recipe"],
  soppusaaru: ["Soppu saaru / bassaru", ["Cook toor dal with greens (keerai / dill / spinach).", "Strain the water. Grind some greens with onion, coconut, chilli, garlic.", "Boil the water with the paste and salt. Eat the greens as palya."], "soppu saaru recipe"],
  rasam: ["Rasam", ["Boil tamarind water with tomato, crushed pepper, cumin, garlic.", "Add rasam powder and salt, take off when frothy.", "Temper with mustard, add coriander."], "pepper rasam recipe"],
  morkuzhambu: ["Mor kuzhambu", ["Grind coconut, green chilli, ginger, soaked chana dal.", "Mix with 200 g whisked curd and turmeric.", "Warm on low heat with cooked ash gourd or okra. Don't boil. Temper mustard."], "mor kuzhambu recipe"],
  usili: ["Paruppu usili", ["Soak toor + chana dal 1 hour, grind coarse with red chilli. Steam 10 minutes.", "Crumble it.", "Saute with mustard, curry leaves and chopped cooked beans."], "beans paruppu usili"],
  avial: ["Avial", ["Cook carrot, beans, drumstick, raw banana pieces in little water with turmeric.", "Grind coconut, green chilli, cumin. Add with a little curd.", "Finish with curry leaves and 1 tsp coconut oil."], "avial recipe"],
  kootu: ["Vegetable kootu", ["Cook chow chow / snake gourd with 30 g moong dal.", "Grind coconut, cumin, green chilli, add.", "Boil 3 minutes, temper mustard and curry leaves."], "chow chow kootu"],
  sundal: ["Sundal (chana / kollu)", ["Soak chana or kollu overnight, pressure cook with salt (kollu 6 whistles).", "Temper mustard, urad dal, curry leaves, green chilli.", "Toss in the dal, add grated coconut and lemon."], "chana sundal recipe"],
  sprouts: ["Sprouted moong salad / chaat", ["Soak green moong overnight, drain, keep in a cloth 1 day till sprouted.", "Mix with onion, tomato, cucumber, lemon, salt, pepper.", "Steam 3 minutes if raw upsets your tummy."], "moong sprouts salad"],
  paneer: ["Paneer bhurji / tawa paneer", ["Saute onion, capsicum, tomato in 1 tsp oil with turmeric and chilli.", "Bhurji: crumble 150 g paneer in. Tawa paneer: add cubes and toss.", "Cook 3 minutes, add pepper and coriander."], "paneer bhurji recipe"],
  buttermilk: ["Buttermilk (neer mor)", ["Whisk 100 g curd with 2 glasses water.", "Add salt, crushed ginger, curry leaves, coriander."], "neer mor recipe"],
  chilla: ["Paneer moong dal chilla", ["Soak 60 g yellow moong dal overnight.", "Grind with ginger, green chilli, salt into thick batter.", "Spread on a tawa like dosa, top with 50 g grated paneer and onion, cook both sides. Makes 2."], "moong dal paneer chilla"],
  oats: ["Protein oats (overnight)", ["Night before: mix 50 g rolled oats, 100 g thick curd, 100 ml water or milk, 1 tbsp chia, 1 scoop plain whey.", "Keep in the fridge.", "Morning: stir, top with 100 g chopped guava or apple. No sugar."], "overnight protein oats curd"]
};

// ---------- menus ----------
// Each meal: { n: name with portions, p: approx protein (g), s: swap, r: recipe keys, i: ingredients }
const M = (n, p, s, r, i) => ({ n, p, s, r, i: I(i) });

// Non-veg menu by weekday (0 = Sunday). Tuesday and Saturday are always veg (null here).
GUT.NONVEG = [
  { B: M("2 ragi dosa + 2-egg podimas + tomato chutney", 18, "2 plain dosa instead of ragi", ["ragidosa", "podimas", "chutney"], "Ragi flour|80|g|g,Eggs|2|pcs|m,Tomato & onion|150|g|v"),
    L: M("1 cup rice + 1 katori Chettinad chicken kuzhambu + keerai poriyal + 1 katori curd", 38, "Half the rice, double the poriyal", ["chettinad", "keerai"], "Rice|80|g|g,Chicken|150|g|m,Keerai (spinach / arai keerai)|1|bunch|v,Curd|150|g|d"),
    D: M("1 big bowl nati koli saaru + 1 cup beans palya", 40, "Broiler chicken instead of country chicken", ["natikoli", "poriyal"], "Country chicken (nattu kozhi)|200|g|m,Beans|200|g|v,Tomato & onion|150|g|v") },
  { B: M("3 idli + 1 katori sambar + 2-egg podimas", 22, "3 ragi idli instead of rice idli", ["idli", "sambar", "podimas"], "Idli batter|250|g|g,Eggs|2|pcs|m,Toor dal|30|g|g,Drumstick & brinjal|100|g|v"),
    L: M("1 cup rice + mathi meen kuzhambu (2 to 3 pieces) + cabbage poriyal + 1 katori curd", 35, "Bangda (mackerel) if mathi is not there", ["meenkuzhambu", "poriyal"], "Rice|80|g|g,Mathi (sardine)|200|g|m,Cabbage|200|g|v,Tamarind|10|g|p,Curd|150|g|d"),
    D: M("Pepper chicken varuval (1 cup) + 1 cup carrot-beans poriyal", 45, "Grilled chicken pieces instead of varuval", ["pepperchicken", "poriyal"], "Chicken|200|g|m,Carrot|100|g|v,Beans|100|g|v") },
  null,
  { B: M("2 pesarattu + 2 boiled eggs + ginger chutney", 30, "Moong dal chilla instead of pesarattu", ["pesarattu", "chutney"], "Green moong|80|g|g,Eggs|2|pcs|m,Ginger|20|g|v"),
    L: M("1 cup rice + Andhra kodi kura (1 katori) + 1 katori tomato pappu + curd", 42, "Thinai (foxtail millet) rice instead of white rice", ["kodikura", "pappu"], "Rice|80|g|g,Chicken|150|g|m,Toor dal|30|g|g,Tomato & onion|200|g|v,Curd|150|g|d"),
    D: M("Tawa fish fry (2 pieces) + 1 cup chana sundal + cucumber salad", 45, "Fish curry instead of fry", ["fishfry", "sundal"], "Bangda or vanjaram fish|200|g|m,White chana|40|g|g,Cucumber & carrot|200|g|v") },
  { B: M("2 egg dosa + coconut chutney", 18, "Egg podimas with 2 plain dosa", ["dosa", "chutney"], "Dosa batter|200|g|g,Eggs|2|pcs|m,Coconut|50|g|v"),
    L: M("1 ragi mudde + kori saaru (1 katori chicken) + palya + 1 glass buttermilk", 36, "1 cup rice instead of mudde", ["ragimudde", "natikoli", "poriyal", "buttermilk"], "Ragi flour|100|g|g,Chicken|150|g|m,Beans or cabbage|150|g|v,Curd|150|g|d"),
    D: M("Muttai kuzhambu (3 eggs) + 1 cup avarakkai poriyal", 22, "Egg podimas (3 eggs) instead of curry", ["eggcurry", "poriyal"], "Eggs|3|pcs|m,Avarakkai (broad beans)|200|g|v,Tomato & onion|150|g|v") },
  { B: M("2 adai + 2 boiled eggs + avial", 25, "2 pesarattu instead of adai", ["adai", "avial"], "Adai mix (rice + chana + toor + urad)|100|g|g,Eggs|2|pcs|m,Avial veg (carrot, beans, drumstick)|150|g|v"),
    L: M("1 cup rice + chepala pulusu (2 pieces) + beetroot poriyal + 1 katori curd", 40, "Meen kuzhambu instead of pulusu", ["pulusu", "poriyal"], "Rice|80|g|g,Fish (rohu or bangda)|200|g|m,Beetroot|150|g|v,Tamarind|10|g|p,Curd|150|g|d"),
    D: M("1 big bowl nattu kozhi soup + keerai poriyal + 2 boiled eggs", 40, "Broiler chicken soup", ["chickensoup", "keerai"], "Country chicken (nattu kozhi)|200|g|m,Eggs|2|pcs|m,Keerai (spinach / arai keerai)|1|bunch|v") },
  null
];

// Veg menu by weekday. Used on Tue, Sat, Amavasai, Kiruthigai and any day you mark veg. No meat, fish or eggs.
GUT.VEG = [
  { B: M("1 cup ven pongal + 1 katori sambar + 1 cup sprouts", 18, "3 idli instead of pongal", ["pongal", "sambar", "sprouts"], "Raw rice + moong dal|60|g|g,Toor dal|30|g|g,Sprouted moong|50|g|g,Drumstick & brinjal|100|g|v"),
    L: M("1 cup rice + 1 katori sambar + keerai kootu + 1 katori curd", 16, "Ragi mudde instead of rice", ["sambar", "keerai"], "Rice|80|g|g,Toor dal|40|g|g,Keerai (spinach / arai keerai)|1|bunch|v,Moong dal|30|g|g,Curd|150|g|d"),
    D: M("Paruppu usili (1 cup) + keerai masiyal + 1 katori curd", 18, "Paneer bhurji instead of usili", ["usili", "keerai"], "Beans|200|g|v,Toor + chana dal|60|g|g,Keerai (spinach / arai keerai)|1|bunch|v,Curd|150|g|d") },
  { B: M("3 ragi idli + 1 katori sambar + peanut chutney", 15, "Plain idli instead of ragi", ["ragiidli", "sambar", "chutney"], "Idli batter|200|g|g,Ragi flour|50|g|g,Toor dal|30|g|g,Groundnuts|30|g|p,Drumstick & brinjal|100|g|v"),
    L: M("1 cup bisi bele bath + palya + 1 katori curd", 16, "Sambar rice with extra dal", ["bisibele", "poriyal"], "Rice|60|g|g,Toor dal|40|g|g,Mixed veg (carrot, beans, peas)|150|g|v,Curd|150|g|d"),
    D: M("2 pesarattu (moong only) + ginger chutney + 1 katori curd", 25, "Paneer moong dal chilla", ["pesarattu", "chutney"], "Green moong|100|g|g,Ginger|20|g|v,Curd|150|g|d") },
  { B: M("2 adai + avial", 18, "2 pesarattu instead of adai", ["adai", "avial"], "Adai mix (rice + chana + toor + urad)|100|g|g,Avial veg (carrot, beans, drumstick)|150|g|v,Curd|50|g|d"),
    L: M("1 cup rice + 1 katori tomato pappu + bendakaya (okra) fry + 1 katori curd", 16, "Gongura pappu instead of tomato", ["pappu", "poriyal"], "Rice|80|g|g,Toor dal|40|g|g,Tomato & onion|150|g|v,Ladies finger|200|g|v,Curd|150|g|d"),
    D: M("Paneer bhurji (150 g) + capsicum poriyal + half cup sundal", 32, "Tawa paneer instead of bhurji", ["paneer", "sundal"], "Paneer|150|g|d,Capsicum|150|g|v,White chana|40|g|g") },
  { B: M("2 pesarattu + peanut chutney", 20, "Paneer moong dal chilla", ["pesarattu", "chutney"], "Green moong|80|g|g,Groundnuts|30|g|p"),
    L: M("1 ragi mudde + soppu saaru + 1 katori curd", 15, "1 cup rice instead of mudde", ["ragimudde", "soppusaaru"], "Ragi flour|100|g|g,Toor dal|40|g|g,Keerai (spinach / arai keerai)|1|bunch|v,Curd|150|g|d"),
    D: M("1 cup kollu sundal + vegetable kootu + 1 glass buttermilk", 20, "Chana sundal instead of kollu", ["sundal", "kootu", "buttermilk"], "Horse gram (kollu)|50|g|g,Moong dal|30|g|g,Chow chow or snake gourd|200|g|v,Curd|150|g|d") },
  { B: M("3 idli + 1 katori sambar + 1 cup sprouts salad", 20, "3 ragi idli", ["idli", "sambar", "sprouts"], "Idli batter|250|g|g,Toor dal|30|g|g,Sprouted moong|60|g|g,Drumstick & brinjal|100|g|v"),
    L: M("1 cup rice + mor kuzhambu + paruppu usili + rasam", 16, "Thinai rice instead of white rice", ["morkuzhambu", "usili", "rasam"], "Rice|80|g|g,Curd|200|g|d,Toor + chana dal|50|g|g,Beans|150|g|v"),
    D: M("Tawa paneer (150 g) + 1 cup beans palya", 30, "Paneer bhurji", ["paneer", "poriyal"], "Paneer|150|g|d,Beans|200|g|v") },
  { B: M("2 ragi dosa + peanut chutney + 1 cup sprouts", 18, "2 plain dosa", ["ragidosa", "chutney", "sprouts"], "Ragi flour|80|g|g,Groundnuts|30|g|p,Sprouted moong|50|g|g"),
    L: M("1 cup rice + keerai kootu + 1 katori pappu + 1 katori curd", 16, "Thinai rice instead of white rice", ["keerai", "pappu"], "Rice|80|g|g,Keerai (spinach / arai keerai)|1|bunch|v,Toor dal|40|g|g,Curd|150|g|d"),
    D: M("1 cup chana sundal + avial + 1 katori curd", 20, "Kollu sundal", ["sundal", "avial"], "White chana|60|g|g,Avial veg (carrot, beans, drumstick)|200|g|v,Coconut|50|g|v,Curd|150|g|d") },
  { B: M("3 idli + 1 katori sambar + 1 cup sprouts salad", 20, "1 cup pongal (small)", ["idli", "sambar", "sprouts"], "Idli batter|250|g|g,Toor dal|30|g|g,Sprouted moong|60|g|g,Drumstick & brinjal|100|g|v"),
    L: M("1 cup rice + 1 katori sambar + avarakkai poriyal + 1 katori curd", 16, "Ragi mudde instead of rice", ["sambar", "poriyal"], "Rice|80|g|g,Toor dal|40|g|g,Avarakkai (broad beans)|200|g|v,Curd|150|g|d"),
    D: M("Paneer bhurji (150 g) + keerai poriyal", 28, "Tawa paneer", ["paneer", "keerai"], "Paneer|150|g|d,Keerai (spinach / arai keerai)|1|bunch|v,Tomato & onion|100|g|v") }
];

// Evening snack by weekday (always veg). With caffeine-free tea.
GUT.SNACKS = [
  M("1 guava + 1 handful roasted chana", 6, "Orange instead of guava", [], "Guava|1|pcs|v,Roasted chana|30|g|p"),
  M("1 glass buttermilk + 1 cup papaya", 4, "Tender coconut water", ["buttermilk"], "Curd|100|g|d,Papaya|200|g|v"),
  M("1 cup white chana sundal", 8, "1 handful roasted chana", ["sundal"], "White chana|40|g|g"),
  M("1 banana + 1 handful boiled groundnuts", 6, "Guava instead of banana", [], "Banana|1|pcs|v,Groundnuts|30|g|p"),
  M("1 cup sprouts chaat (onion, tomato, lemon)", 7, "Buttermilk + fruit", ["sprouts"], "Sprouted moong|50|g|g,Tomato & onion|50|g|v"),
  M("1 guava + 1 glass buttermilk", 4, "Papaya instead of guava", ["buttermilk"], "Guava|1|pcs|v,Curd|100|g|d"),
  M("1 cup boiled groundnuts + 1 orange", 8, "Roasted chana", [], "Groundnuts|30|g|p,Orange|1|pcs|v")
];

// Breakfast choice (Settings). "rotate" uses the daily menu above.
GUT.BREAKFASTS = {
  rotate: { name: "South Indian menu (changes daily)" },
  oats: { name: "Protein oats (same every day)", meal: M("Protein oats: 50 g oats + 1 scoop whey + 100 g curd + 100 g guava/apple + 1 tbsp chia", 32, "Paneer moong dal chilla", ["oats"], "Rolled oats|50|g|g,Whey protein (plain)|1|scoop|p,Curd|100|g|d,Guava or apple|100|g|v,Chia seeds|1|tbsp|p"),
    note: "The video uses 2 scoops; start with 1. Kidney disease: ask your doctor how much protein is right." },
  chilla: { name: "Paneer moong dal chilla (same every day)", meal: M("2 paneer moong dal chillas + 1 katori curd", 28, "2 pesarattu", ["chilla"], "Moong dal|60|g|g,Paneer|50|g|d,Curd|150|g|d,Onion & coriander|50|g|v") }
};

// Bought every day
GUT.DAILY = I("Ginger & tulsi (for tea)|10|g|v,Curry leaves & coriander|1|bunch|v");

// ---------- eating out in Bengaluru (darshini / mess) ----------
GUT.EATOUT = {
  B: { veg: ["2 idli + extra sambar (skip the vada)", "Small pongal + extra sambar", "Set dosa or plain dosa, no butter", "Pesarattu at an Andhra place"],
       nv: ["Add an omelette or 2 boiled eggs if they have it"], skip: "Puri, kesari bath, bonda, vada, coffee with sugar" },
  L: { veg: ["South Indian meals: small rice, more sambar, rasam, palya and curd", "Ragi mudde + soppu saaru at a mess", "Small curd rice + extra palya"],
       nv: ["Andhra mess: half rice + chicken curry + extra palya", "Military hotel: ragi mudde + nati koli saaru", "Fish meals (Mangalore style): fish curry + small rice + tawa fish fry"], skip: "Biryani, ghee rice, chicken 65, extra papad" },
  S: { veg: ["Tender coconut", "Buttermilk / neer mor", "Sundal from a stall", "Cut fruit (guava, papaya)"],
       nv: [], skip: "Bajji, samosa, biscuits, puffs, sugary juice, tea or coffee after noon" },
  D: { veg: ["Paneer tikka (tandoor) + salad", "Pesarattu (no upma inside) + chutney", "Sundal + buttermilk"],
       nv: ["Tandoori or pepper chicken (not fried) + salad", "Omelette or egg bhurji (2 to 3 eggs), no bread", "Grilled fish + salad"], skip: "Parotta, fried rice, noodles, chicken 65, gobi manchurian" }
};

// ---------- approximate prices (₹), Bengaluru / Hosur, Dec 2026 ----------
// Per kg for grams, per piece, per bunch, per scoop, per tbsp. Rough numbers; check your shop.
GUT.PRICES = {
  "Rice": 60, "Ragi flour": 60, "Idli batter": 80, "Dosa batter": 80, "Toor dal": 160, "Moong dal": 130, "Green moong": 120,
  "Sprouted moong": 120, "White chana": 100, "Roasted chana": 140, "Horse gram (kollu)": 110, "Raw rice + moong dal": 90, "Toor + chana dal": 140,
  "Adai mix (rice + chana + toor + urad)": 120, "Rolled oats": 220, "Eggs": 8, "Chicken": 300, "Country chicken (nattu kozhi)": 550,
  "Mathi (sardine)": 200, "Bangda or vanjaram fish": 400, "Fish (rohu or bangda)": 250, "Paneer": 440, "Curd": 70,
  "Keerai (spinach / arai keerai)": 20, "Curry leaves & coriander": 15, "Tomato & onion": 40, "Coconut": 100, "Ginger": 150,
  "Ginger & tulsi (for tea)": 150, "Drumstick & brinjal": 70, "Beans": 80, "Carrot": 60, "Cabbage": 40, "Beetroot": 50, "Capsicum": 80,
  "Ladies finger": 60, "Avarakkai (broad beans)": 80, "Beans or cabbage": 60, "Cucumber & carrot": 50, "Chow chow or snake gourd": 40,
  "Mixed veg (carrot, beans, peas)": 70, "Avial veg (carrot, beans, drumstick)": 70, "Onion & coriander": 50, "Tamarind": 200,
  "Groundnuts": 160, "Guava": 15, "Banana": 8, "Orange": 15, "Papaya": 40, "Guava or apple": 150, "Whey protein (plain)": 75, "Chia seeds": 8
};

// ---------- Amavasai and Kiruthigai (veg days) ----------
// Source: livechennai.com and dailycalendartamil.com, checked Dec 2026. Add more years when published.
GUT.SPECIAL = {
  "2026-12-08": "Amavasai", "2026-12-21": "Kiruthigai",
  "2027-01-07": "Amavasai", "2027-02-06": "Amavasai", "2027-03-08": "Amavasai", "2027-04-06": "Amavasai",
  "2027-05-06": "Amavasai", "2027-06-04": "Amavasai", "2027-07-04": "Amavasai", "2027-08-02": "Amavasai",
  "2027-08-31": "Amavasai", "2027-09-30": "Amavasai", "2027-10-29": "Amavasai", "2027-11-28": "Amavasai",
  "2027-12-27": "Amavasai",
  "2027-01-18": "Kiruthigai", "2027-02-14": "Kiruthigai", "2027-03-13": "Kiruthigai", "2027-04-09": "Kiruthigai",
  "2027-05-07": "Kiruthigai", "2027-06-03": "Kiruthigai", "2027-07-01": "Kiruthigai", "2027-07-28": "Kiruthigai",
  "2027-08-24": "Kiruthigai", "2027-09-21": "Kiruthigai", "2027-10-18": "Kiruthigai", "2027-11-14": "Kiruthigai",
  "2027-12-11": "Kiruthigai"
};
GUT.SPECIAL_UNTIL = "2027-12-31";
