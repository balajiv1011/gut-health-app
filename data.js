// All the food data lives here, so menus are easy to change.
// Ingredient format: [name, quantity, unit, section]
// Sections: m = meat/fish/eggs, v = veg & fruit, d = dairy & paneer, g = grains & dals, p = pantry
window.GUT = {};

GUT.SECTIONS = { m: "Meat, fish & eggs", v: "Vegetables & fruit", d: "Curd, milk & paneer", g: "Rice, millets, dals & batter", p: "Pantry" };

GUT.CHALLENGES = [
  "Walk 10 min after each meal + 8k steps",
  "14:10 fast (eat only between breakfast and dinner)",
  "2 to 3 L water",
  "7+ hours sleep",
  "Anti-inflammatory foods (fruit, veg, fish/greens, turmeric, herbal tea)",
  "30 min exercise",
  "20 deep breaths: morning, evening, bedtime",
  "Protein in every meal",
  "One no-grain meal (dinner)"
];

const I = s => s.split(/,(?![^(]*\))/).map(x => { const [n, q, u, c] = x.split("|"); return [n.trim(), +q, u, c]; });

// Non-veg menu by weekday (0 = Sunday). Tuesday and Saturday are always veg, so they are null.
GUT.NONVEG = [
 {B:["Ragi dosa + egg podimas + tomato chutney",I("Ragi flour|80|g|g,Eggs|2|pcs|m,Tomato & onion|150|g|v")],
  L:["Rice + Chettinad chicken kuzhambu + keerai poriyal + curd",I("Rice|80|g|g,Chicken|150|g|m,Keerai (spinach / arai keerai)|1|bunch|v,Curd|150|g|d")],
  D:["Nati koli saaru (Karnataka style) + beans palya",I("Country chicken (nattu kozhi)|200|g|m,Beans|200|g|v,Tomato & onion|150|g|v")]},
 {B:["2 idli + egg podimas + sambar",I("Idli batter|250|g|g,Eggs|2|pcs|m,Toor dal|30|g|g,Drumstick & brinjal|100|g|v")],
  L:["Rice + mathi meen kuzhambu + cabbage poriyal + curd",I("Rice|80|g|g,Mathi (sardine)|200|g|m,Cabbage|200|g|v,Tamarind|10|g|p,Curd|150|g|d")],
  D:["Pepper chicken varuval + carrot-beans poriyal",I("Chicken|200|g|m,Carrot|100|g|v,Beans|100|g|v")]},
 null,
 {B:["Pesarattu (Andhra) + 2 boiled eggs + ginger chutney",I("Green moong|80|g|g,Eggs|2|pcs|m,Ginger|20|g|v")],
  L:["Rice + Andhra kodi kura + tomato pappu + curd",I("Rice|80|g|g,Chicken|150|g|m,Toor dal|30|g|g,Tomato & onion|200|g|v,Curd|150|g|d")],
  D:["Tawa fish fry (vanjaram or bangda) + sundal + cucumber salad",I("Vanjaram or bangda fish|200|g|m,White chana (sundal)|40|g|g,Cucumber & carrot|200|g|v")]},
 {B:["2 egg dosa + coconut chutney",I("Dosa batter|200|g|g,Eggs|2|pcs|m,Coconut|50|g|v")],
  L:["Ragi mudde + kori saaru (Karnataka) + palya + buttermilk",I("Ragi flour|100|g|g,Chicken|150|g|m,Beans or cabbage|150|g|v,Curd (for buttermilk)|150|g|d")],
  D:["Muttai kuzhambu (3 eggs) + avarakkai poriyal",I("Eggs|3|pcs|m,Avarakkai (broad beans)|200|g|v,Tomato & onion|150|g|v")]},
 {B:["Adai (mixed dal dosa) + 2 boiled eggs + avial",I("Adai mix (rice + chana + toor + urad)|100|g|g,Eggs|2|pcs|m,Avial veg (carrot, beans, drumstick)|150|g|v")],
  L:["Rice + chepala pulusu (Andhra fish) + beetroot poriyal + curd",I("Rice|80|g|g,Fish (rohu, mackerel or seer)|200|g|m,Beetroot|150|g|v,Tamarind|10|g|p,Curd|150|g|d")],
  D:["Nattu kozhi soup + keerai poriyal + 2 boiled eggs",I("Country chicken (nattu kozhi)|200|g|m,Eggs|2|pcs|m,Keerai (spinach / arai keerai)|1|bunch|v")]},
 null
];

// Veg menu by weekday. Used on Tue, Sat, Amavasai, Kiruthigai and any day you mark as veg. No meat, fish or eggs.
GUT.VEG = [
 {B:["Small ven pongal + sambar + sprouts",I("Raw rice + moong dal|60|g|g,Toor dal|30|g|g,Sprouted moong|50|g|g,Drumstick & brinjal|100|g|v")],
  L:["Rice + vathal kuzhambu + keerai kootu + curd",I("Rice|80|g|g,Keerai (spinach / arai keerai)|1|bunch|v,Moong dal|30|g|g,Tamarind|10|g|p,Curd|150|g|d")],
  D:["Paruppu usili (beans) + keerai masiyal + curd",I("Beans|200|g|v,Toor + chana dal|60|g|g,Keerai (spinach / arai keerai)|1|bunch|v,Curd|150|g|d")]},
 {B:["Ragi idli + sambar + peanut chutney",I("Ragi idli batter|250|g|g,Toor dal|30|g|g,Groundnuts|30|g|p,Drumstick & brinjal|100|g|v")],
  L:["Small bisi bele bath (Karnataka) + palya + curd",I("Rice|60|g|g,Toor dal|40|g|g,Mixed veg (carrot, beans, peas)|150|g|v,Curd|150|g|d")],
  D:["Moong-only pesarattu + ginger chutney + curd",I("Green moong|100|g|g,Ginger|20|g|v,Curd|150|g|d")]},
 {B:["Adai + avial",I("Adai mix (rice + chana + toor + urad)|100|g|g,Avial veg (carrot, beans, drumstick)|150|g|v,Curd|50|g|d")],
  L:["Rice + Andhra tomato pappu + bendakaya (ladies finger) fry + curd",I("Rice|80|g|g,Toor dal|40|g|g,Tomato & onion|150|g|v,Ladies finger|200|g|v,Curd|150|g|d")],
  D:["Paneer bhurji + capsicum poriyal + sundal",I("Paneer|150|g|d,Capsicum|150|g|v,White chana (sundal)|40|g|g")]},
 {B:["Pesarattu + peanut chutney",I("Green moong|80|g|g,Groundnuts|30|g|p")],
  L:["Ragi mudde + soppu saaru (Karnataka greens dal) + curd",I("Ragi flour|100|g|g,Toor dal|40|g|g,Keerai (spinach / arai keerai)|1|bunch|v,Curd|150|g|d")],
  D:["Kollu (horse gram) sundal + vegetable kootu + buttermilk",I("Horse gram (kollu)|50|g|g,Moong dal|30|g|g,Chow chow or snake gourd|200|g|v,Curd (for buttermilk)|150|g|d")]},
 {B:["Idli + sambar + sprouted moong salad",I("Idli batter|250|g|g,Toor dal|30|g|g,Sprouted moong|60|g|g,Drumstick & brinjal|100|g|v")],
  L:["Rice + mor kuzhambu + paruppu usili + rasam",I("Rice|80|g|g,Curd|200|g|d,Toor + chana dal|50|g|g,Beans|150|g|v")],
  D:["Tawa paneer + beans palya",I("Paneer|150|g|d,Beans|200|g|v")]},
 {B:["Ragi dosa + peanut chutney + sprouts",I("Ragi flour|80|g|g,Groundnuts|30|g|p,Sprouted moong|50|g|g")],
  L:["Rice + keerai kootu + pappu + curd",I("Rice|80|g|g,Keerai (spinach / arai keerai)|1|bunch|v,Toor dal|40|g|g,Curd|150|g|d")],
  D:["Chana sundal + avial + curd",I("White chana (sundal)|60|g|g,Avial veg (carrot, beans, drumstick)|200|g|v,Coconut|50|g|v,Curd|150|g|d")]},
 {B:["Idli + sambar + sprouted moong salad",I("Idli batter|250|g|g,Toor dal|30|g|g,Sprouted moong|60|g|g,Drumstick & brinjal|100|g|v")],
  L:["Rice + sambar + avarakkai poriyal + curd",I("Rice|80|g|g,Toor dal|40|g|g,Avarakkai (broad beans)|200|g|v,Curd|150|g|d")],
  D:["Paneer bhurji + keerai poriyal",I("Paneer|150|g|d,Keerai (spinach / arai keerai)|1|bunch|v,Tomato & onion|100|g|v")]}
];

// Bought every day
GUT.DAILY = I("Fruit (guava, papaya, orange or banana)|1|pcs|v,Groundnuts or badam|30|g|p,Ginger & tulsi (for tea)|10|g|v,Curry leaves & coriander|1|bunch|v");

// Amavasai and Kiruthigai dates (source: livechennai.com and dailycalendartamil.com, checked Dec 2026).
// Add more years here when they are published.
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

// ---- Tips from Dr Rohini Patil's visceral-fat video (added Dec 2026) ----
// Same high-protein breakfast every day (about 30 g protein). Chosen in Settings.
GUT.BREAKFASTS = {
  oats: { name: "Protein oats (same every day)",
    meal: ["Protein oats: oats + whey + curd + guava/apple + chia", I("Rolled oats|50|g|g,Whey protein (plain)|1|scoop|p,Thick curd|100|g|d,Guava or apple|100|g|v,Chia seeds|1|tbsp|p")],
    recipe: [
      "Night before: put 50 g rolled oats in a bowl or jar.",
      "Add 100 g thick curd (hung curd is best) and about 100 ml water or milk. Stir in 1 tbsp chia seeds.",
      "Add 1 scoop plain whey protein and mix until smooth. Cover and keep in the fridge overnight.",
      "Morning: stir, top with 100 g chopped guava or apple. Eat cold, no sugar.",
      "No time the night before? Soak oats and chia in hot water for 10 minutes, then mix in curd and whey."
    ],
    note: "About 30 to 35 g protein with 1 scoop. The video uses 2 scoops; start with 1. If you have kidney disease, ask your doctor how much protein is right." },
  chilla: { name: "Paneer moong dal chilla (same every day)",
    meal: ["Paneer moong dal chilla (2) + a katori of curd", I("Moong dal|60|g|g,Paneer|50|g|d,Curd|150|g|d,Onion & coriander|50|g|v")],
    recipe: [
      "Night before: soak 60 g moong dal (yellow) in water.",
      "Morning: grind with a little ginger, green chilli and salt into a thick batter.",
      "Spread on a hot tawa like a dosa, sprinkle 50 g grated paneer, onion and coriander on top. A few drops of oil.",
      "Cook both sides. Makes 2 chillas. Eat with a katori of curd."
    ],
    note: "About 25 to 30 g protein. Veg, so fine on every day including veg days." },
  rotate: { name: "South Indian menu (changes daily)" }
};

// Extra daily habits from the video, ticked separately (your score stays out of 9).
GUT.HABITS = [
  ["protein", "30 g protein breakfast"],
  ["noliquid", "No liquid calories (only water, chaas, lemon water, green tea, black coffee; no sugar)"],
  ["nocaf", "No tea or coffee after 12 noon"],
  ["nosnack", "Nothing to eat after dinner"],
  ["phone", "Phone away 30 min before bed, charged outside the bedroom"],
  ["bedtime", "Slept at my usual bedtime (within 30 min)"]
];
