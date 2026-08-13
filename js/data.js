/* HAIYAKU! — original island-camp roster. Inspired by shonen volleyball
   energy and the classic anime beach-episode week, not any licensed cast. */
const TIMES = ["Morning", "Afternoon", "Evening"];
const SAVE_KEY = "haiyaku_save_v1";

const CHARS = {
  haya: {
    id: "haya", name: "Haya Kise", nick: "Sun Spike", role: "Opposite",
    club: "Hayate High", age: 19, h: 158,
    stats: { jump: 95, spike: 88, set: 60, receive: 72, block: 52, speed: 93, stam: 82 },
    color: "#ff6b4a", hair: "#1a1210", skin: "#c47a4a", accent: "#ffd76a",
    portrait: "assets/img/port_hana.jpg",
    bio: "Short, loud, and already in the air before you finish the toss. Came to the island to learn every skill — beach is 2v2 and nobody can hide.",
    lines: {
      greet: ["I'm HERE!", "Sand feels fast today!", "Toss it. I'll reach it."],
      win: ["Again! One more!", "That's the jump!", "Did you see that dump?!"],
      lose: ["Not enough. Again.", "My receive… I'll fix it.", "Don't you dare go easy."],
      beach: ["Watermelon first. Then we fly.", "This is training. Fun training."],
      night: ["The court is still out there.", "I can hear the waves counting."],
    },
  },
  kai: {
    id: "kai", name: "Kai Mahoe", nick: "The Floor", role: "Libero",
    club: "Kaimana Circuit", age: 22, h: 176,
    stats: { jump: 68, spike: 62, set: 78, receive: 96, block: 48, speed: 88, stam: 90 },
    color: "#1cb8a8", hair: "#2a1a12", skin: "#8d5a38", accent: "#7af0d8",
    portrait: "assets/img/port_kai.jpg",
    bio: "Island libero who digs balls that should be points. Treats every rally like a conversation with the sand.",
    lines: {
      greet: ["Easy, champ. Breathe.", "Ball's mine.", "Welcome to my floor."],
      win: ["That's a clean floor.", "See? The sand likes us."],
      lose: ["I should've had that.", "Next one's mine."],
      beach: ["Frisbee keeps the wrists honest.", "Don't skip water."],
      night: ["Night rallies hit different.", "Tiki Tom's punch is a trap."],
    },
  },
  luna: {
    id: "luna", name: "Luna Reyes", nick: "Court Queen", role: "Setter",
    club: "Hayate High", age: 20, h: 174,
    stats: { jump: 80, spike: 70, set: 98, receive: 80, block: 64, speed: 84, stam: 78 },
    color: "#c9c4ff", hair: "#b7a6d4", skin: "#c99572", accent: "#e8e6ff",
    portrait: "assets/img/port_luna.jpg",
    bio: "A setter who can put the ball anywhere you can imagine — and a few places you can't. Partnership is a language. She is fluent.",
    lines: {
      greet: ["Don't waste my toss.", "Are you ready, or just loud?", "Look at me when you jump."],
      win: ["That was the toss I wanted.", "We can go faster."],
      lose: ["My toss was late. Again.", "Don't apologize. Adjust."],
      beach: ["I don't do watermelon. Fine. I do."],
      night: ["The moon makes a good antenna.", "Sit. Then we talk tempo."],
    },
  },
  rio: {
    id: "rio", name: "Rio Alves", nick: "Sol", role: "Ace",
    club: "Rio Beach Club", age: 21, h: 181,
    stats: { jump: 86, spike: 96, set: 58, receive: 70, block: 74, speed: 80, stam: 84 },
    color: "#f2c14e", hair: "#2b160c", skin: "#9a5a32", accent: "#3d8b3d",
    portrait: "assets/img/port_rio.jpg",
    bio: "Local circuit ace. Hits like carnival fireworks. Invited the Hayate kids so they'd stop playing 'indoor on sand'.",
    lines: {
      greet: ["Vamos!", "This island eats indoor habits.", "Show me that jump."],
      win: ["That's beach.", "Feel that? That's the sand answering."],
      lose: ["Good. Now you're awake.", "Come back at dusk."],
      beach: ["Coconut bowling is sacred here."],
      night: ["After the cup we dance. After."],
    },
  },
  niko: {
    id: "niko", name: "Niko Hale", nick: "Visor", role: "All-rounder",
    club: "Hayate High", age: 19, h: 178,
    stats: { jump: 76, spike: 74, set: 80, receive: 82, block: 70, speed: 78, stam: 88 },
    color: "#3d5a80", hair: "#1c1c1c", skin: "#d4a07a", accent: "#f4f0e4",
    portrait: "assets/img/port_niko.jpg",
    bio: "The reliable one with the visor. Will set, receive, spike, and then ask if anyone wants shaved ice.",
    lines: {
      greet: ["I packed extra water.", "Coach said this is training. Sure."],
      win: ["Clean. Let's get ice.", "Hey, we actually flew."],
      lose: ["My bad on that tip.", "Visor stays on. Pride stays too."],
      beach: ["Suikawari. I will not miss."],
      night: ["Fireworks later. Don't spike them."],
    },
  },
  aya: {
    id: "aya", name: "Aya Voss", nick: "Wall", role: "Middle",
    club: "North Current", age: 21, h: 188,
    stats: { jump: 90, spike: 80, set: 55, receive: 66, block: 98, speed: 70, stam: 80 },
    color: "#6d7cff", hair: "#e8d9b0", skin: "#e0b494", accent: "#c5d4ff",
    portrait: "assets/img/port_aya.jpg",
    bio: "A tall, dry middle who came 'because the data on beach blocking is trash.' Stays because the sunsets are statistically significant.",
    lines: {
      greet: ["Try the line. I dare you.", "I'm not here for the tiki.", "Hn."],
      win: ["Predicted.", "Your tip was obvious."],
      lose: ["Fine. Recalculate.", "Don't smirk."],
      beach: ["Pool laps. Measurable."],
      night: ["The bar is loud. The ocean is not."],
    },
  },
};

const COACH = {
  id: "tiki", name: "Coach Tiki", nick: "Captain",
  portrait: "assets/img/port_tiki.jpg",
  lines: [
    "This is a TRAINING camp. The tiki is cross-training.",
    "Beach is two people covering a whole sky. Learn everything.",
    "Drink water. Then drink the punch. Then drink water again.",
    "If you can laugh on a match point, you can fly on one.",
    "Hayaku! Faster feet. Softer hands. Bigger heart.",
  ],
};

const OUTFITS = [
  { id: "default", name: "Club Colors", cost: 0, bonus: {}, blurb: "The suit you arrived in." },
  { id: "flame", name: "Flame Ace", cost: 180, bonus: { spike: 6, jump: 3 }, blurb: "Sunset panels. Hits hotter." },
  { id: "tide", name: "Tide Guard", cost: 160, bonus: { block: 6, receive: 3 }, blurb: "Deep teal. A wall that moves." },
  { id: "bloom", name: "Night Bloom", cost: 140, bonus: { set: 4 }, charm: 1, blurb: "Moonflower print. Conversations last." },
  { id: "gold", name: "Champion Gold", cost: 400, bonus: { spike: 4, set: 4, receive: 4, jump: 4 }, blurb: "Unlocks after the Beach Cup — or buy it if you're extra." },
];

const DRINKS = [
  { id: "water", name: "Cold Water", cost: 0, stam: 12, talk: "That's the real secret technique." },
  { id: "ice", name: "Kakigori", cost: 15, stam: 8, bond: 4, talk: "Shaved ice. Official beach-episode fuel." },
  { id: "ramune", name: "Ramune", cost: 20, stam: 6, bond: 5, talk: "The marble always wins." },
  { id: "colada", name: "Sunset Colada", cost: 25, stam: 10, bond: 8, talk: "Sweet. Dangerous. Approved by Coach." },
  { id: "punch", name: "Spike Punch", cost: 30, buff: { spike: 8 }, talk: "Illegal in spirit. Legal in camp." },
  { id: "moon", name: "Moon Cooler", cost: 28, buff: { set: 8 }, talk: "Setter juice. Luna pretends she invented it." },
  { id: "thunder", name: "Tiki Thunder", cost: 40, buff: { spike: 4, jump: 4, speed: 4 }, stam: -8, talk: "You will jump higher and regret it later." },
];

const MATCHES = [
  { id: "scrim", name: "Sand Scrim", score: 7, purse: 40, stam: 12, diff: 0.72, cup: false },
  { id: "circuit", name: "Circuit Match", score: 11, purse: 90, stam: 18, diff: 0.92, cup: false },
  { id: "cup", name: "Beach Cup Heat", score: 11, purse: 140, stam: 22, diff: 1.05, cup: true },
  { id: "final", name: "Beach Cup Final", score: 15, purse: 260, stam: 28, diff: 1.18, cup: true },
];

function defaultSave() {
  return {
    name: "Ace",
    me: "haya",
    partner: "luna",
    day: 1,
    slot: 0,
    shells: 80,
    stam: 100,
    maxStam: 100,
    bond: { haya: 0, kai: 0, luna: 10, rio: 0, niko: 4, aya: 0 },
    outfits: ["default"],
    worn: "default",
    buff: null,
    cupWins: 0,
    matches: 0,
    wins: 0,
    flags: { intro: false, fireworks: false, ending: false },
    statsPlus: { jump: 0, spike: 0, set: 0, receive: 0, block: 0, speed: 0, stam: 0 },
  };
}

function charList() { return Object.values(CHARS); }

function liveStats(id, save) {
  const base = { ...CHARS[id].stats };
  const plus = save.statsPlus || {};
  for (const k of Object.keys(base)) base[k] += plus[k] || 0;
  const fit = OUTFITS.find((o) => o.id === save.worn) || OUTFITS[0];
  for (const [k, v] of Object.entries(fit.bonus || {})) base[k] = (base[k] || 0) + v;
  if (save.buff) for (const [k, v] of Object.entries(save.buff)) base[k] = (base[k] || 0) + v;
  if (id === save.me || id === save.partner) {
    const b = Math.min(100, save.bond[id] || 0);
    base.sync = 40 + b * 0.6;
  } else base.sync = 30;
  return base;
}

function bondWord(n) {
  if (n >= 80) return "Soulmate";
  if (n >= 60) return "Bestie";
  if (n >= 40) return "Partner";
  if (n >= 20) return "Pal";
  return "Rookie";
}

function others(save) {
  return charList().filter((c) => c.id !== save.me);
}
