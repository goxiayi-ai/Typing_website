const LEVELS = [
  { name: "1. Home keys", items: "a s d f j k l".split(" ") },
  { name: "2. All letters", items: "abcdefghijklmnopqrstuvwxyz".split("") },
  { name: "3. Short words", items: ["cat","dog","sun","hat","bee","cup","fox","pig","red","map"] },
  { name: "4. Long words", items: ["rocket","planet","banana","dragon","garden","monkey","castle","window"] },
  { name: "5. Sentences", items: ["I like my dog.","The sun is hot.","We can fly a kite.","A frog can jump.","My hat is red."] },
];
const STEPS = 8;
const $ = id => document.getElementById(id);
let level = 0, step = 0, mistakes = 0, word = "", last = "";

// Draw the ledges
const spot = i => ({ left: i % 2 ? 58 : 28, bottom: i * 44 });
for (let i = 1; i <= STEPS; i++) {
  const ledge = document.createElement("div");
  ledge.className = "ledge";
  ledge.style.left = spot(i).left + "%";
  ledge.style.bottom = spot(i).bottom - 16 + "px";
  $("stage").append(ledge);
}

LEVELS.forEach((l, i) => {
  const b = document.createElement("button");
  b.textContent = l.name;
  b.onclick = () => start(i);
  $("levels").append(b);
});

function moveHero() {
  $("hero").style.left = `calc(${spot(step).left}% + 27px)`;
  $("hero").style.bottom = spot(step).bottom + "px";
}

function draw(typed) {
  $("target").replaceChildren(...[...word].map((ch, i) => {
    const s = document.createElement("span");
    s.textContent = ch;
    if (i < typed.length) s.className = typed[i] === ch ? "ok" : "bad";
    return s;
  }));
}

function nextWord() {
  const items = LEVELS[level].items;
  let pick;
  do pick = items[Math.floor(Math.random() * items.length)]; while (pick === word);
  word = pick;
  last = $("typing").value = "";
  draw("");
}

function start(i) {
  level = i; step = 0; mistakes = 0;
  [...$("levels").children].forEach((b, n) => b.setAttribute("aria-pressed", n === i));
  $("typing").disabled = false;
  $("status").textContent = "Type it to jump!";
  moveHero(); nextWord(); $("typing").focus();
}

$("typing").addEventListener("input", e => {
  // Levels 1-4 ignore capitals, so Caps Lock doesn't frustrate kids
  const typed = level < 4 ? e.target.value.toLowerCase() : e.target.value;
  const i = typed.length - 1;
  if (typed.length > last.length && typed[i] !== word[i]) mistakes++;
  last = typed;
  draw(typed);
  if (typed !== word) return;
  step++;
  moveHero();
  if (step < STEPS) return nextWord();
  const stars = mistakes === 0 ? 3 : mistakes <= 3 ? 2 : 1;
  e.target.disabled = true;
  $("target").textContent = "⭐".repeat(stars);
  $("status").textContent = level < LEVELS.length - 1
    ? "You reached the top! Pick the next level."
    : "You beat every level!";
});

start(0);
