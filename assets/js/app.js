const app = document.querySelector("#app");
const progressKey = "pasti-revised-v1";
let content = { topics: [] };
let revised = readProgress();
let gameSession = null;
let wordMatchSession = null;
let wordMatchAudio = null;
let wordMatchAudioButton = null;
let currentAudio = null;
let audioToken = 0;

// Only one sound at a time: every new playback stops whatever is already playing.
function stopAllAudio() {
  audioToken += 1;
  if (currentAudio) {
    currentAudio.pause();
    currentAudio = null;
  }
  if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  stopWordMatchAudio();
  document.querySelectorAll(".audio-card.is-playing").forEach((card) => card.classList.remove("is-playing"));
}

function createAudio(source) {
  const audio = new Audio(source);
  currentAudio = audio;
  return audio;
}

function isSpeechInterrupted(event) {
  return event?.error === "interrupted" || event?.error === "canceled";
}
let activeRoute = "";
let activeHomeTab = "learn";
let activeGameTab = "quiz";

function readProgress() {
  try {
    return JSON.parse(localStorage.getItem(progressKey) || "{}");
  } catch {
    return {};
  }
}

function saveProgress() {
  localStorage.setItem(progressKey, JSON.stringify(revised));
}

function getTopic(topicId) {
  return content.topics.find((topic) => topic.id === topicId);
}

function getLesson(topic, lessonId) {
  return topic?.items.find((item) => item.id === lessonId);
}

function isRevised(lessonId) {
  return revised[lessonId] === true;
}

function topicProgress(topic) {
  return topic.items.filter((item) => isRevised(item.id)).length;
}

function escapeHtml(value = "") {
  return String(value).replace(/[&<>'"]/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;"
  }[character]));
}

function shuffle(values) {
  const shuffled = [...values];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[randomIndex]] = [shuffled[randomIndex], shuffled[index]];
  }
  return shuffled;
}

function chooseRandom(values) {
  return values[Math.floor(Math.random() * values.length)];
}

function selectGameOptions(correct, choices, amount = 4) {
  const distractors = choices.filter((choice) => choice.id !== correct.id);
  return shuffle([correct, ...shuffle(distractors).slice(0, amount - 1)]);
}

function textGameOptions(values, answer, attributes = {}) {
  const choices = values.map((value) => ({ id: String(value), label: String(value), ...attributes }));
  return selectGameOptions(choices.find((choice) => choice.id === String(answer)), choices);
}

function createSetOneQuestions() {
  const initialSounds = [
    { word: "bola", icon: "⚽", answer: "b" },
    { word: "roti", icon: "🍞", answer: "r" },
    { word: "pisang", icon: "🍌", answer: "p" },
    { word: "dadu", icon: "🎲", answer: "d" },
    { word: "kucing", icon: "🐱", answer: "k" },
    { word: "lampu", icon: "💡", answer: "l" }
  ];
  const vowelSounds = [
    { word: "ayam", icon: "🐔", answer: "a" },
    { word: "ikan", icon: "🐟", answer: "i" },
    { word: "ular", icon: "🐍", answer: "u" },
    { word: "epal", icon: "🍎", answer: "e" },
    { word: "orang", icon: "🧑", answer: "o" }
  ];
  const missingLetters = [
    { sequence: ["A", "B", "?", "D"], answer: "C" },
    { sequence: ["E", "?", "G", "H"], answer: "F" },
    { sequence: ["J", "K", "?", "M"], answer: "L" },
    { sequence: ["O", "?", "Q", "R"], answer: "P" },
    { sequence: ["T", "U", "?", "W"], answer: "V" },
    { sequence: ["X", "?", "Z"], answer: "Y" }
  ];
  const englishWords = [
    { word: "cap", icon: "🧢" },
    { word: "ball", icon: "⚽" },
    { word: "doll", icon: "🪆" },
    { word: "bus", icon: "🚌" },
    { word: "bag", icon: "🎒" },
    { word: "dog", icon: "🐶" },
    { word: "duck", icon: "🦆" },
    { word: "bug", icon: "🐞" },
    { word: "pen", icon: "🖊️" },
    { word: "cup", icon: "🥤" }
  ];
  const countingItems = [
    { count: 1, icon: "🍓" },
    { count: 2, icon: "⭐" },
    { count: 3, icon: "🍎" },
    { count: 4, icon: "🐟" },
    { count: 5, icon: "🌻" },
    { count: 6, icon: "🐞" },
    { count: 7, icon: "🍪" },
    { count: 8, icon: "🎈" },
    { count: 9, icon: "🟡" },
    { count: 10, icon: "🔵" }
  ];
  const additions = [
    { left: 5, right: 1 },
    { left: 2, right: 2 },
    { left: 3, right: 4 },
    { left: 0, right: 1 },
    { left: 4, right: 1 },
    { left: 3, right: 6 }
  ];
  const shapes = [
    { id: "circle", label: "Bulatan" },
    { id: "square", label: "Segi empat sama" },
    { id: "triangle", label: "Segi tiga" },
    { id: "rectangle", label: "Segi empat tepat" }
  ];
  const jawiVowels = [
    { letter: "ا", sound: "a" },
    { letter: "و", sound: "u" },
    { letter: "ي", sound: "i" }
  ];
  const jawiShoeLetters = ["ا", "د", "ذ", "ر", "ز", "و"];
  const bodyItems = getTopic("body")?.items.filter((item) => item.image) || [];
  const familyItems = getTopic("family")?.items.filter((item) => item.image) || [];

  const initial = chooseRandom(initialSounds);
  const vowel = chooseRandom(vowelSounds);
  const missingLetter = chooseRandom(missingLetters);
  const englishWord = chooseRandom(englishWords);
  const countItem = chooseRandom(countingItems);
  const addition = chooseRandom(additions);
  const shape = chooseRandom(shapes);
  const bodyItem = chooseRandom(bodyItems);
  const jawiVowel = chooseRandom(jawiVowels);
  const jawiShoeLetter = chooseRandom(jawiShoeLetters);
  const familyItem = chooseRandom(familyItems);
  const arabicBodyItem = chooseRandom(bodyItems);

  const bodyChoices = bodyItems.map((item) => ({ id: item.id, label: item.title }));
  const familyChoices = familyItems.map((item) => ({
    id: item.id,
    label: item.arabic,
    secondary: item.transliteration,
    lang: "ar",
    pronunciationItem: item
  }));
  const arabicBodyChoices = bodyItems.map((item) => ({
    id: item.id,
    label: item.arabic,
    secondary: item.transliteration,
    lang: "ar",
    pronunciationItem: item
  }));
  const shapeChoices = shapes.map((item) => ({ ...item, visual: { type: "shape", value: item.id } }));
  const jawiShoeChoices = [jawiShoeLetter, "ب", "ج", "س"].map((letter) => ({
    id: letter,
    label: letter,
    lang: "ms-Arab"
  }));

  return shuffle([
    {
      id: "bm-awalan",
      category: "Bahasa Melayu",
      activity: "Huruf awal",
      prompt: "Pilih huruf awal bagi gambar ini.",
      visual: { type: "emoji", value: initial.icon, label: initial.word },
      options: textGameOptions(["r", "b", "p", "d", "k", "l"], initial.answer, { uppercase: true }),
      answer: initial.answer
    },
    {
      id: "bm-vokal",
      category: "Bahasa Melayu",
      activity: "Huruf vokal",
      prompt: "Pilih huruf vokal awal bagi gambar ini.",
      visual: { type: "emoji", value: vowel.icon, label: vowel.word },
      options: textGameOptions(["a", "e", "i", "o", "u"], vowel.answer, { uppercase: true }),
      answer: vowel.answer
    },
    {
      id: "english-missing-letter",
      category: "English",
      activity: "Missing letter",
      prompt: "Complete the missing letter.",
      visual: { type: "sequence", values: missingLetter.sequence },
      options: textGameOptions(["C", "F", "L", "P", "V", "Y"], missingLetter.answer, { uppercase: true }),
      answer: missingLetter.answer
    },
    {
      id: "english-word",
      category: "English",
      activity: "Word match",
      prompt: "Choose the correct word for this picture.",
      visual: { type: "emoji", value: englishWord.icon, label: englishWord.word },
      options: textGameOptions(englishWords.map((item) => item.word), englishWord.word),
      answer: englishWord.word
    },
    {
      id: "math-count",
      category: "Matematik",
      activity: "Kira objek",
      prompt: "Kira objek dan pilih jawapan yang betul.",
      visual: { type: "count", value: countItem.icon, count: countItem.count },
      options: textGameOptions(Array.from({ length: 11 }, (_, index) => index), countItem.count),
      answer: String(countItem.count)
    },
    {
      id: "math-addition",
      category: "Matematik",
      activity: "Tambah",
      prompt: "Selesaikan tambah ini.",
      visual: { type: "equation", left: addition.left, right: addition.right },
      options: textGameOptions(Array.from({ length: 11 }, (_, index) => index), addition.left + addition.right),
      answer: String(addition.left + addition.right)
    },
    {
      id: "science-shapes",
      category: "Sains",
      activity: "Bentuk sama",
      prompt: "Pilih bentuk yang sama.",
      visual: { type: "shape", value: shape.id, label: shape.label },
      options: selectGameOptions(shapeChoices.find((item) => item.id === shape.id), shapeChoices),
      answer: shape.id
    },
    {
      id: "science-body",
      category: "Sains",
      activity: "Anggota badan",
      prompt: "Apakah nama anggota badan ini?",
      visual: { type: "image", src: bodyItem.image, alt: bodyItem.title },
      options: selectGameOptions(bodyChoices.find((item) => item.id === bodyItem.id), bodyChoices),
      answer: bodyItem.id
    },
    {
      id: "jawi-vowel",
      category: "Jawi",
      activity: "Huruf vokal",
      prompt: `Pilih huruf Jawi bagi bunyi ${jawiVowel.sound}.`,
      visual: { type: "script", value: jawiVowel.letter, lang: "ms-Arab" },
      options: selectGameOptions(
        { id: jawiVowel.letter, label: jawiVowel.letter, lang: "ms-Arab" },
        jawiVowels.map((item) => ({ id: item.letter, label: item.letter, lang: "ms-Arab" }))
      ),
      answer: jawiVowel.letter
    },
    {
      id: "jawi-shoe-letter",
      category: "Jawi",
      activity: "Huruf berkasut",
      prompt: "Pilih huruf Jawi yang berkasut.",
      visual: { type: "script", value: jawiShoeLetter, lang: "ms-Arab" },
      options: selectGameOptions(
        jawiShoeChoices.find((item) => item.id === jawiShoeLetter),
        jawiShoeChoices
      ),
      answer: jawiShoeLetter
    },
    {
      id: "arabic-family",
      category: "Bahasa Arab",
      activity: "Anggota keluarga",
      prompt: "Pilih perkataan Arab bagi gambar ini.",
      visual: { type: "image", src: familyItem.image, alt: familyItem.title },
      options: selectGameOptions(familyChoices.find((item) => item.id === familyItem.id), familyChoices),
      answer: familyItem.id
    },
    {
      id: "arabic-body",
      category: "Bahasa Arab",
      activity: "Anggota badan",
      prompt: "Pilih perkataan Arab bagi anggota badan ini.",
      visual: { type: "image", src: arabicBodyItem.image, alt: arabicBodyItem.title },
      options: selectGameOptions(arabicBodyChoices.find((item) => item.id === arabicBodyItem.id), arabicBodyChoices),
      answer: arabicBodyItem.id
    }
  ]);
}

function numberOptions(values) {
  return shuffle(values.map((value) => ({ id: String(value), label: String(value) })));
}

function createMathCountingQuestions() {
  const exercises = [
    { id: "apples", object: "epal", count: 4, options: [6, 4, 2] },
    { id: "balls", object: "bola sepak", count: 7, options: [7, 5, 8] },
    { id: "fish", object: "ikan", count: 2, options: [5, 3, 2] },
    { id: "flowers", object: "bunga", count: 6, options: [4, 6, 9] },
    { id: "books", object: "buku", count: 3, options: [3, 1, 5] },
    { id: "pencils", object: "pensel", count: 8, options: [6, 10, 8] },
    { id: "stars", object: "bintang", count: 5, options: [7, 5, 3] },
    { id: "cats", object: "kucing", count: 1, options: [1, 4, 2] }
  ];
  return shuffle(exercises.map((exercise) => ({
    id: `count-${exercise.id}`,
    category: "Matematik · Kira objek",
    activity: "Kira objek",
    prompt: `Ada berapa ${exercise.object}?`,
    visual: {
      type: "image",
      src: `assets/images/math/count-${exercise.id}.png`,
      alt: `${exercise.count} ${exercise.object}`
    },
    options: numberOptions(exercise.options),
    answer: String(exercise.count),
    showOptionAudio: false
  })));
}

function createMathAdditionQuestions() {
  const exercises = [
    { id: "apples", left: 10, right: 4, answer: 14 },
    { id: "ducks", left: 6, right: 7, answer: 13 },
    { id: "sharpeners", left: 9, right: 4, answer: 13 },
    { id: "candy", left: 7, right: 8, answer: 15 },
    { id: "bees", left: 5, right: 10, answer: 15 },
    { id: "rulers", left: 13, right: 7, answer: 20 }
  ];
  return shuffle(exercises.map((exercise) => ({
    id: `addition-${exercise.id}`,
    category: "Matematik · Tambah",
    activity: "Tambah",
    prompt: `Selesaikan: ${exercise.left} + ${exercise.right} = ?`,
    visual: {
      type: "image",
      src: `assets/images/math/addition-${exercise.id}.png`,
      alt: `Kumpulan objek untuk ${exercise.left} tambah ${exercise.right}`
    },
    options: numberOptions([exercise.answer, exercise.answer - 2, exercise.answer + 1]),
    answer: String(exercise.answer),
    showOptionAudio: false
  })));
}

// Jawi worksheets turned into quiz games.
const TABLE_SVG = '<svg class="game-svg-picture" viewBox="0 0 64 64" aria-hidden="true"><path d="M6 22h52l-4 7H10z" fill="#c98b5a" stroke="#2b2d42" stroke-width="2.5" stroke-linejoin="round"/><path d="M13 29v26M51 29v26M20 29v18M44 29v18" stroke="#2b2d42" stroke-width="4" stroke-linecap="round"/><path d="M13 29v26M51 29v26M20 29v18M44 29v18" stroke="#c98b5a" stroke-width="1.6" stroke-linecap="round"/></svg>';

function jawiQuestions(prefix, entries, build) {
  return shuffle(entries.map((entry, index) => ({
    id: `${prefix}-${index}`,
    category: "Jawi",
    showOptionAudio: false,
    ...build(entry)
  })));
}

function createJawiWordQuestions() {
  const picture = (name, value) => (value.startsWith("<svg")
    ? { id: name, label: name, picture: { svg: value } }
    : { id: name, label: name, picture: { emoji: value } });
  return jawiQuestions("jawi-word", [
    { jawi: "بولو", answer: picture("bulu", "🪶"), other: picture("baju", "👕") },
    { jawi: "ليڤس", answer: picture("lipas", "🪳"), other: picture("lapan", "8️⃣") },
    { jawi: "ساوي", answer: picture("sawi", "🥬"), other: picture("susu", "🥛") },
    { jawi: "توڤي", answer: picture("topi", "🧢"), other: picture("tali", "🪢") },
    { jawi: "ميجا", answer: picture("meja", TABLE_SVG), other: picture("mata", "👀") },
    { jawi: "كوڤي", answer: picture("kopi", "☕"), other: picture("kereta", "🚗") }
  ], (entry) => ({
    activity: "Baca perkataan Jawi",
    prompt: "Baca perkataan Jawi ini. Pilih gambar yang betul.",
    visual: { type: "script", value: entry.jawi, lang: "ms-Arab" },
    options: shuffle([entry.answer, entry.other]),
    answer: entry.answer.id
  }));
}

function createJawiRhymeQuestions() {
  const word = (jawi) => ({ id: jawi, label: jawi, lang: "ms-Arab" });
  return jawiQuestions("jawi-rhyme", [
    { target: "ساري", answer: "ڤاري", other: "ساتو" },
    { target: "لاكو", answer: "توكو", other: "كولا" },
    { target: "هاتي", answer: "تيتي", other: "تيرو" },
    { target: "موكا", answer: "چوكا", other: "كامو" },
    { target: "ساكو", answer: "ڤاكو", other: "ڤاسو" }
  ], (entry) => ({
    activity: "Suku kata akhir",
    prompt: "Pilih perkataan yang suku kata akhirnya sama.",
    visual: { type: "script", value: entry.target, lang: "ms-Arab" },
    options: shuffle([word(entry.answer), word(entry.other)]),
    answer: entry.answer
  }));
}

function createJawiVowelQuestions() {
  const vowels = ["ا", "اي", "او"].map((letter) => ({ id: letter, label: letter, lang: "ms-Arab" }));
  return jawiQuestions("jawi-vowel", [
    { word: "api", emoji: "🔥", answer: "ا" },
    { word: "awan", emoji: "☁️", answer: "ا" },
    { word: "ayam", emoji: "🐔", answer: "ا" },
    { word: "itik", emoji: "🦆", answer: "اي" },
    { word: "ikan", emoji: "🐟", answer: "اي" },
    { word: "ular", emoji: "🐍", answer: "او" },
    { word: "unta", emoji: "🐫", answer: "او" },
    { word: "ubi", emoji: "🍠", answer: "او" },
    { word: "ulat", emoji: "🐛", answer: "او" }
  ], (entry) => ({
    activity: "Vokal awal Jawi",
    prompt: `${entry.word[0].toUpperCase()}${entry.word.slice(1)}. Pilih huruf vokal awal Jawi.`,
    spokenPrompt: `${entry.word}. Apakah huruf vokal awal Jawi bagi ${entry.word}?`,
    visual: { type: "emoji", value: entry.emoji, label: entry.word },
    options: shuffle(vowels),
    answer: entry.answer
  }));
}

// Bahasa Melayu worksheets turned into quiz games.
const TORCH_SVG = '<svg class="game-svg-picture" viewBox="0 0 64 64" role="img" aria-label="obor"><path d="M32 6c6 7 9 11 9 16a9 9 0 0 1-18 0c0-4 3-8 5-10 1 4 3 5 4 5-1-4 0-8 0-11z" fill="#ff8a3d" stroke="#2b2d42" stroke-width="2.5" stroke-linejoin="round"/><path d="M32 18c2 3 3 5 3 7a3 3 0 0 1-6 0c0-2 1-4 3-7z" fill="#ffd23f"/><path d="M21 31h22l-3 7H24z" fill="#ffc93c" stroke="#2b2d42" stroke-width="2.5" stroke-linejoin="round"/><path d="M26 38h12l-3 21a3 3 0 0 1-6 0z" fill="#b5835a" stroke="#2b2d42" stroke-width="2.5" stroke-linejoin="round"/><path d="M27 45h10M28 51h8" stroke="#2b2d42" stroke-width="2" stroke-linecap="round"/></svg>';

function bmPicture(entry) {
  return entry.svg
    ? { type: "svg", markup: entry.svg, label: entry.word }
    : { type: "emoji", value: entry.emoji, label: entry.word };
}

function bmQuestions(prefix, entries, build) {
  return shuffle(entries.map((entry) => ({
    id: `${prefix}-${entry.word}`,
    category: "Bahasa Melayu",
    visual: bmPicture(entry),
    options: shuffle(entry.choices.map((choice) => ({ id: choice, label: choice }))),
    answer: entry.answer,
    ...build(entry)
  })));
}

function createBmWordChoiceQuestions() {
  return bmQuestions("bm-word", [
    { word: "buku", emoji: "📚", choices: ["baju", "buku"], answer: "buku" },
    { word: "susu", emoji: "🥛", choices: ["susu", "sudu"], answer: "susu" },
    { word: "keju", emoji: "🧀", choices: ["kera", "keju"], answer: "keju" },
    { word: "ceri", emoji: "🍒", choices: ["curi", "ceri"], answer: "ceri" },
    { word: "labu", emoji: "🎃", choices: ["labu", "lari"], answer: "labu" },
    { word: "tiga", emoji: "3️⃣", choices: ["titi", "tiga"], answer: "tiga" }
  ], () => ({
    activity: "Baca perkataan",
    prompt: "Pilih perkataan yang betul bagi gambar ini."
  }));
}

function createBmInitialSoundQuestions() {
  return bmQuestions("bm-initial", [
    { word: "ayam", emoji: "🐔", choices: ["m", "a", "s"], answer: "a" },
    { word: "bola", emoji: "⚽", choices: ["b", "t", "k"], answer: "b" },
    { word: "cawan", emoji: "☕", choices: ["l", "p", "c"], answer: "c" },
    { word: "dadu", emoji: "🎲", choices: ["r", "d", "n"], answer: "d" },
    { word: "epal", emoji: "🍎", choices: ["w", "h", "e"], answer: "e" },
    { word: "ikan", emoji: "🐟", choices: ["i", "z", "g"], answer: "i" },
    { word: "obor", svg: TORCH_SVG, choices: ["y", "o", "f"], answer: "o" },
    { word: "ular", emoji: "🐍", choices: ["c", "b", "u"], answer: "u" }
  ], (entry) => ({
    activity: "Bunyi awal",
    prompt: `${entry.word[0].toUpperCase()}${entry.word.slice(1)}. Pilih huruf awal yang betul.`,
    spokenPrompt: `${entry.word}. Apakah huruf awal bagi ${entry.word}?`
  }));
}

function createBmVowelQuestions() {
  return bmQuestions("bm-vowel", [
    { word: "epal", emoji: "🍎", choices: ["e", "a"], answer: "e" },
    { word: "obor", svg: TORCH_SVG, choices: ["u", "o"], answer: "o" },
    { word: "unta", emoji: "🐫", choices: ["u", "i"], answer: "u" },
    { word: "itik", emoji: "🦆", choices: ["a", "i"], answer: "i" },
    { word: "arnab", emoji: "🐇", choices: ["a", "e"], answer: "a" },
    { word: "ikan", emoji: "🐠", choices: ["a", "i", "u"], answer: "i" },
    { word: "ayam", emoji: "🐓", choices: ["u", "e", "a"], answer: "a" },
    { word: "ular", emoji: "🐍", choices: ["i", "u", "e"], answer: "u" },
    { word: "otak", emoji: "🧠", choices: ["o", "a", "u"], answer: "o" },
    { word: "awan", emoji: "☁️", choices: ["a", "e", "i"], answer: "a" }
  ], (entry) => ({
    activity: "Vokal awal",
    prompt: `${entry.word[0].toUpperCase()}${entry.word.slice(1)}. Pilih huruf vokal awal.`,
    spokenPrompt: `${entry.word}. Apakah huruf vokal awal bagi ${entry.word}?`
  }));
}

function createBmSyllableQuestions() {
  return bmQuestions("bm-syllable", [
    { word: "sabun", emoji: "🧼", choices: ["si", "sa", "su"], answer: "sa" },
    { word: "kapal", emoji: "🚢", choices: ["ka", "ki", "ku"], answer: "ka" },
    { word: "bakul", emoji: "🧺", choices: ["bu", "bi", "ba"], answer: "ba" },
    { word: "loceng", emoji: "🔔", choices: ["la", "lo", "li"], answer: "lo" },
    { word: "labu", emoji: "🎃", choices: ["li", "lu", "la"], answer: "la" }
  ], (entry) => ({
    activity: "Suku kata awal",
    prompt: `${entry.word[0].toUpperCase()}${entry.word.slice(1)}. Pilih suku kata awal.`,
    spokenPrompt: `${entry.word}. Apakah suku kata awal bagi ${entry.word}?`
  }));
}

function renderGameVisual(visual) {
  if (visual.type === "svg") return visual.markup;
  if (visual.type === "image") {
    return `<img src="${escapeHtml(visual.src)}" alt="${escapeHtml(visual.alt)}" />`;
  }
  if (visual.type === "count") {
    return `<span class="game-count" role="img" aria-label="${visual.count} objek">${Array.from({ length: visual.count }, () => `<span>${escapeHtml(visual.value)}</span>`).join("")}</span>`;
  }
  if (visual.type === "sequence") {
    return `<span class="game-sequence" aria-label="Susunan huruf">${visual.values.map((value) => `<span>${escapeHtml(value)}</span>`).join("")}</span>`;
  }
  if (visual.type === "equation") {
    return `<span class="game-equation">${visual.left} + ${visual.right} = ?</span>`;
  }
  if (visual.type === "shape") {
    return `<span class="game-shape shape-${escapeHtml(visual.value)}" role="img" aria-label="${escapeHtml(visual.label)}"></span>`;
  }
  if (visual.type === "script") {
    return `<span class="game-script" lang="${escapeHtml(visual.lang)}">${escapeHtml(visual.value)}</span>`;
  }
  return `<span class="game-emoji" role="img" aria-label="${escapeHtml(visual.label)}">${escapeHtml(visual.value)}</span>`;
}

function renderGameOption(option, question, isWrong) {
  const isCorrect = gameSession.status === "correct" && option.id === question.answer;
  const stateClass = isCorrect ? " is-correct" : isWrong ? " is-wrong" : "";
  const disabled = gameSession.status === "correct" || isWrong ? " disabled" : "";
  const shape = option.visual?.type === "shape"
    ? `<span class="game-answer-shape shape-${escapeHtml(option.visual.value)}" aria-hidden="true"></span>`
    : "";
  const label = option.uppercase ? option.label.toUpperCase() : option.label;
  const listenButton = question.showOptionAudio === false
    ? ""
    : `<button class="game-answer-listen" type="button" data-game-answer-listen="${escapeHtml(option.id)}" aria-label="Dengar jawapan ${escapeHtml(option.secondary || label)}">Dengar</button>`;
  if (option.picture) {
    const picture = option.picture.svg || `<span class="game-answer-emoji">${escapeHtml(option.picture.emoji)}</span>`;
    return `<div class="game-answer-choice is-single">
    <button class="game-answer is-picture${stateClass}" type="button" data-game-answer="${escapeHtml(option.id)}" aria-label="${escapeHtml(label)}"${disabled}>${picture}</button>
  </div>`;
  }
  return `<div class="game-answer-choice${listenButton ? "" : " is-single"}">
    <button class="game-answer${stateClass}" type="button" data-game-answer="${escapeHtml(option.id)}"${disabled}>
      ${shape}<span class="game-answer-label"${option.lang ? ` lang="${escapeHtml(option.lang)}"` : ""}>${escapeHtml(label)}</span>${option.secondary ? `<span class="game-answer-secondary">${escapeHtml(option.secondary)}</span>` : ""}
    </button>
    ${listenButton}
  </div>`;
}

function renderSetOneGame() {
  if (!gameSession) {
    gameSession = {
      id: "set-1",
      title: "Misi Pintar",
      eyebrow: "Set 1 · Main sambil belajar",
      completionLabel: "Set 1 selesai",
      questions: createSetOneQuestions(),
      index: 0,
      firstTryCorrect: 0,
      status: "answering",
      wrongAnswers: new Set(),
      finished: false
    };
  }

  if (gameSession.finished) {
    renderSetOneGameResult();
    return;
  }

  const question = gameSession.questions[gameSession.index];
  const completed = gameSession.index;
  const progress = Math.round((completed / gameSession.questions.length) * 100);
  const feedback = gameSession.status === "correct"
    ? "🎉 Bagus! Jawapan betul."
    : gameSession.wrongAnswers.size
      ? "💪 Hampir! Cuba jawapan lain."
      : "Pilih jawapan yang paling tepat.";
  const feedbackClass = gameSession.status === "correct" ? " is-correct" : gameSession.wrongAnswers.size ? " is-wrong" : "";

  app.innerHTML = `
    <a class="back-link" href="#home">← Kembali ke utama</a>
    <section class="game-page" aria-labelledby="game-title">
      <header class="game-header">
      <div><p class="eyebrow">${escapeHtml(gameSession.eyebrow)}</p><h1 id="game-title">${escapeHtml(gameSession.title)}</h1></div>
        <button class="button secondary game-restart" id="game-restart" type="button" aria-label="Main semula">↻<span class="restart-text"> Main semula</span></button>
      </header>
      <div class="game-progress" aria-label="Kemajuan permainan">
        <div><span>${escapeHtml(question.category)}</span><strong>${gameSession.index + 1} / ${gameSession.questions.length}</strong></div>
        <div class="game-progress-track" aria-hidden="true"><span style="width: ${progress}%"></span></div>
      </div>
      <article class="game-board${question.options.length === 3 ? " is-number-game" : ""}">
        <div class="game-board-heading"><span>${escapeHtml(question.activity)}</span><button class="game-listen" id="game-question-listen" type="button">Dengar soalan</button></div>
        <div class="game-visual game-visual-${escapeHtml(question.visual.type)}">${renderGameVisual(question.visual)}</div>
        <h2>${escapeHtml(question.prompt)}</h2>
        <div class="game-answer-grid" aria-label="Pilihan jawapan">
          ${question.options.map((option) => renderGameOption(option, question, gameSession.wrongAnswers.has(option.id))).join("")}
        </div>
        <p class="game-feedback${feedbackClass}" aria-live="polite">${feedback}</p>
        ${gameSession.status === "correct" ? '<button class="button game-next" id="game-next" type="button">Soalan seterusnya →</button>' : ""}
      </article>
    </section>`;

  document.querySelector("#game-restart")?.addEventListener("click", restartCurrentQuiz);
  document.querySelector("#game-question-listen")?.addEventListener("click", (event) => playGameQuestionAudio(question, event.currentTarget));
  document.querySelectorAll("[data-game-answer]").forEach((button) => {
    button.addEventListener("click", () => answerSetOneQuestion(button.dataset.gameAnswer));
  });
  document.querySelectorAll("[data-game-answer-listen]").forEach((button) => {
    button.addEventListener("click", () => {
      const option = question.options.find((entry) => entry.id === button.dataset.gameAnswerListen);
      playGameAnswerAudio(question, option, button);
    });
  });
  document.querySelector("#game-next")?.addEventListener("click", nextSetOneQuestion);
}

function renderSetOneGameResult() {
  const total = gameSession.questions.length;
  app.innerHTML = `
    <a class="back-link" href="#home">← Kembali ke utama</a>
    <section class="game-page" aria-labelledby="game-result-title">
      <article class="game-board game-result">
        <p class="eyebrow">${escapeHtml(gameSession.completionLabel)}</p>
        <div class="game-result-stars" aria-hidden="true">⭐ ⭐ ⭐</div>
        <h1 id="game-result-title">${escapeHtml(gameSession.resultTitle || "Hebat bermain!")}</h1>
        <p>${gameSession.firstTryCorrect} daripada ${total} jawapan tepat pada cubaan pertama.</p>
        <p class="game-result-note">${escapeHtml(gameSession.replayNote || "Main lagi untuk susunan dan soalan yang baru.")}</p>
        <button class="button" id="game-play-again" type="button">↻ Main lagi</button>
        ${renderGameSuggestions(gameSession.id === "set-1" ? "#set-1-game" : `#${gameSession.id}`)}
      </article>
    </section>`;
  document.querySelector("#game-play-again")?.addEventListener("click", restartCurrentQuiz);
  trackGameFinished(gameSession.id === "set-1" ? "#set-1-game" : `#${gameSession.id}`, gameSession.title || gameSession.id);
  celebrate();
}

function answerSetOneQuestion(answerId) {
  if (!gameSession || gameSession.status === "correct") return;
  const question = gameSession.questions[gameSession.index];
  if (answerId === question.answer) {
    if (!gameSession.wrongAnswers.size) gameSession.firstTryCorrect += 1;
    gameSession.status = "correct";
    playGameFeedback(true);
  } else {
    gameSession.wrongAnswers.add(answerId);
    playGameFeedback(false);
  }
  renderSetOneGame();
  if (gameSession.status === "correct") burstFrom(document.querySelector(".game-answer.is-correct"));
}

function nextSetOneQuestion() {
  if (!gameSession || gameSession.status !== "correct") return;
  gameSession.index += 1;
  gameSession.wrongAnswers = new Set();
  gameSession.status = "answering";
  if (gameSession.index >= gameSession.questions.length) gameSession.finished = true;
  renderSetOneGame();
}

function startSetOneGame() {
  gameSession = null;
  renderSetOneGame();
}

const bmQuizGames = {
  "bm-word-game": () => ({
    title: "Pilih Perkataan",
    eyebrow: "Bahasa Melayu · Baca perkataan",
    completionLabel: "Permainan selesai",
    replayNote: "Main lagi dan baca setiap perkataan perlahan-lahan.",
    questions: createBmWordChoiceQuestions()
  }),
  "bm-initial-game": () => ({
    title: "Bunyi Awal",
    eyebrow: "Bahasa Melayu · Huruf awal",
    completionLabel: "Permainan selesai",
    replayNote: "Main lagi dan sebut nama gambar dengan kuat.",
    questions: createBmInitialSoundQuestions()
  }),
  "bm-vowel-game": () => ({
    title: "Vokal Awal",
    eyebrow: "Bahasa Melayu · Huruf vokal",
    completionLabel: "Permainan selesai",
    replayNote: "Main lagi untuk berlatih huruf vokal a, e, i, o, u.",
    questions: createBmVowelQuestions()
  }),
  "jawi-word-game": () => ({
    title: "Baca Jawi",
    eyebrow: "Jawi · Baca perkataan",
    completionLabel: "Permainan selesai",
    replayNote: "Main lagi dan baca setiap huruf Jawi dari kanan ke kiri.",
    questions: createJawiWordQuestions()
  }),
  "jawi-rhyme-game": () => ({
    title: "Suku Kata Akhir",
    eyebrow: "Jawi · Suku kata akhir",
    completionLabel: "Permainan selesai",
    replayNote: "Main lagi dan lihat huruf di hujung perkataan.",
    questions: createJawiRhymeQuestions()
  }),
  "jawi-vowel-game": () => ({
    title: "Vokal Awal Jawi",
    eyebrow: "Jawi · Huruf vokal",
    completionLabel: "Permainan selesai",
    replayNote: "Main lagi untuk berlatih huruf vokal Jawi.",
    questions: createJawiVowelQuestions()
  }),
  "bm-syllable-game": () => ({
    title: "Suku Kata Awal",
    eyebrow: "Bahasa Melayu · Suku kata",
    completionLabel: "Permainan selesai",
    replayNote: "Main lagi dan tepuk setiap suku kata.",
    questions: createBmSyllableQuestions()
  })
};

function isQuizGameRoute(route) {
  return route === "math-counting-game" || route === "math-addition-game" || route in bmQuizGames;
}

function startMathGame(gameId) {
  const games = {
    "math-counting-game": {
      title: "Kira dan Pilih",
      eyebrow: "Matematik · Kira objek",
      completionLabel: "Permainan selesai",
      replayNote: "Main lagi dan cuba kira objek dengan teliti.",
      questions: createMathCountingQuestions()
    },
    "math-addition-game": {
      title: "Jom Tambah",
      eyebrow: "Matematik · Operasi tambah",
      completionLabel: "Permainan selesai",
      replayNote: "Main lagi untuk berlatih operasi tambah.",
      questions: createMathAdditionQuestions()
    }
  };
  const buildGame = games[gameId] ? () => games[gameId] : bmQuizGames[gameId];
  if (!buildGame) return;
  const game = buildGame();
  gameSession = {
    id: gameId,
    ...game,
    index: 0,
    firstTryCorrect: 0,
    status: "answering",
    wrongAnswers: new Set(),
    finished: false
  };
  renderSetOneGame();
}

function restartCurrentQuiz() {
  if (gameSession && isQuizGameRoute(gameSession.id)) {
    startMathGame(gameSession.id);
  } else {
    startSetOneGame();
  }
}

function getWordMatchExercise(exerciseId) {
  return content.exercises?.find((exercise) => exercise.id === exerciseId);
}

function startWordMatchGame(exerciseId = "arabic-word-picture") {
  const exercise = getWordMatchExercise(exerciseId);
  if (!exercise) {
    app.innerHTML = '<a class="back-link" href="#home">← Kembali ke utama</a><p class="empty-state">Aktiviti padanan belum tersedia.</p>';
    return;
  }
  stopWordMatchAudio();
  wordMatchSession = {
    exercise,
    categories: exercise.categories.map((category) => ({
      ...category,
      words: shuffle(category.items),
      pictures: shuffle(category.items)
    })),
    categoryIndex: 0,
    matches: {},
    selectedWord: null,
    feedback: "Pilih satu perkataan untuk bermula.",
    feedbackTone: ""
  };
  renderWordMatchGame();
}

function renderWordMatchGame() {
  if (!wordMatchSession) return;
  const { exercise, categories } = wordMatchSession;
  const total = categories.reduce((count, category) => count + category.items.length, 0);
  const category = categories[wordMatchSession.categoryIndex];
  if (!category) {
    renderWordMatchResult();
    return;
  }
  const completedBefore = categories
    .slice(0, wordMatchSession.categoryIndex)
    .reduce((count, entry) => count + entry.items.length, 0);
  const matched = Object.keys(wordMatchSession.matches).length;
  if (matched === category.items.length) {
    renderWordMatchCategoryComplete();
    return;
  }
  const progress = Math.round(((completedBefore + matched) / total) * 100);

  app.innerHTML = `
    <a class="back-link" href="#home">← Kembali ke utama</a>
    <section class="match-game-page" aria-labelledby="word-match-game-title">
      <header class="game-header">
        <div><p class="eyebrow">${escapeHtml(exercise.subject || "Bahasa Arab · Aktiviti padanan")}</p><h1 id="word-match-game-title">${escapeHtml(exercise.title)}</h1></div>
        <button class="button secondary game-restart" id="word-match-restart" type="button" aria-label="Mula semula">↻<span class="restart-text"> Mula semula</span></button>
      </header>
      <p class="match-instructions">${escapeHtml(exercise.instructions || "Klik perkataan untuk dengar sebutannya, kemudian seret ke gambar yang betul. Pada telefon, sentuh perkataan kemudian sentuh gambarnya.")}</p>
      <div class="game-progress" aria-label="Kemajuan aktiviti">
        <div><span>${escapeHtml(category.title)} · ${matched} / ${category.items.length}</span><strong>${completedBefore + matched} / ${total}</strong></div>
        <div class="game-progress-track" aria-hidden="true"><span style="width: ${progress}%"></span></div>
      </div>
      <p class="match-feedback${wordMatchSession.feedbackTone ? ` is-${wordMatchSession.feedbackTone}` : ""}" id="word-match-feedback" role="status" aria-live="polite">${escapeHtml(wordMatchSession.feedback)}</p>
      <div class="match-category-grid match-category-grid-single${exercise.largePictures ? " match-category-grid-illustrated" : ""}">
        ${renderWordMatchCategory(category)}
      </div>
    </section>`;

  document.querySelector("#word-match-restart")?.addEventListener("click", () => startWordMatchGame(exercise.id));
  document.querySelectorAll("[data-match-word]").forEach((button) => {
    button.addEventListener("click", () => {
      const item = getWordMatchItem(button.dataset.categoryId, button.dataset.matchWord);
      selectWordMatch(button.dataset.categoryId, button.dataset.matchWord);
      if (item?.audio) playWordMatchAudio(item, button);
      else if (item?.word && wordMatchSession.exercise.language && wordMatchSession.exercise.language !== "ar") {
        speakGameText(item.word, wordMatchSession.exercise.language === "en" ? "en-US" : "ms-MY", null, "");
      }
    });
    button.addEventListener("dragstart", (event) => {
      if (wordMatchSession.matches[button.dataset.matchWord]) {
        event.preventDefault();
        return;
      }
      event.dataTransfer.setData("text/plain", `${button.dataset.categoryId}:${button.dataset.matchWord}`);
      event.dataTransfer.effectAllowed = "move";
      wordMatchSession.selectedWord = {
        categoryId: button.dataset.categoryId,
        itemId: button.dataset.matchWord
      };
    });
  });
  document.querySelectorAll("[data-match-target]").forEach((button) => {
    button.addEventListener("click", () => tryWordMatch(button.dataset.categoryId, button.dataset.matchTarget));
    button.addEventListener("dragover", (event) => {
      if (!wordMatchSession.matches[button.dataset.matchTarget]) {
        event.preventDefault();
        event.dataTransfer.dropEffect = "move";
      }
    });
    button.addEventListener("drop", (event) => {
      event.preventDefault();
      const [categoryId, itemId] = event.dataTransfer.getData("text/plain").split(":");
      if (categoryId && itemId) tryWordMatch(button.dataset.categoryId, button.dataset.matchTarget, { categoryId, itemId });
    });
  });
  window.requestAnimationFrame(drawWordMatchConnections);
}

function getWordMatchItem(categoryId, itemId) {
  return wordMatchSession.exercise.categories
    .find((category) => category.id === categoryId)
    ?.items.find((item) => item.id === itemId);
}

function playWordMatchAudio(item, button) {
  if (!item?.audio) {
    wordMatchSession.feedback = "Audio sebutan belum tersedia.";
    wordMatchSession.feedbackTone = "wrong";
    updateWordMatchFeedback();
    console.error(`No pronunciation audio is configured for ${item?.id || "the selected word"}.`);
    return;
  }

  stopAllAudio();
  const audio = createAudio(item.audio);
  wordMatchAudio = audio;
  wordMatchAudioButton = button;
  button.classList.add("is-speaking");
  const finish = () => {
    button.classList.remove("is-speaking");
    if (wordMatchAudio === audio) {
      wordMatchAudio = null;
      wordMatchAudioButton = null;
    }
  };
  let errorReported = false;
  const reportError = (error) => {
    if (errorReported || wordMatchAudio !== audio) return;
    errorReported = true;
    finish();
    wordMatchSession.feedback = "Audio sebutan tidak dapat dimainkan. Cuba lagi.";
    wordMatchSession.feedbackTone = "wrong";
    updateWordMatchFeedback();
    console.error(`Could not play pronunciation audio for ${item.id}.`, error);
  };
  audio.addEventListener("ended", finish, { once: true });
  audio.addEventListener("error", () => reportError(new Error(`Failed to load ${item.audio}`)), { once: true });
  audio.play().catch(reportError);
}

function stopWordMatchAudio() {
  if (wordMatchAudio) {
    wordMatchAudio.pause();
    wordMatchAudio.currentTime = 0;
    wordMatchAudio = null;
  }
  wordMatchAudioButton?.classList.remove("is-speaking");
  wordMatchAudioButton = null;
}

function renderWordMatchCategory(category) {
  const { exercise } = wordMatchSession;
  const language = exercise.language || "ar";
  const direction = language === "ar" ? "rtl" : "ltr";
  const wordLabel = exercise.wordLabel || "Perkataan";
  const pictureLabel = exercise.pictureLabel || "Gambar";
  return `<section class="match-category match-category-${escapeHtml(category.tone)}" data-match-category="${escapeHtml(category.id)}" aria-labelledby="match-category-${escapeHtml(category.id)}">
    <h2 id="match-category-${escapeHtml(category.id)}">${escapeHtml(category.title)}</h2>
    <div class="match-column-labels" aria-hidden="true"><span>${escapeHtml(wordLabel)}</span><span>${escapeHtml(pictureLabel)}</span></div>
    <div class="match-board-stage">
      <svg class="match-connections" aria-hidden="true"></svg>
      <div class="match-columns">
        <div class="match-word-list" role="group" aria-label="${escapeHtml(wordLabel)} ${escapeHtml(category.title)}">
          ${category.words.map((item) => {
            const matched = Boolean(wordMatchSession.matches[item.id]);
            const selected = wordMatchSession.selectedWord?.itemId === item.id;
            const word = item.word || item.arabic;
            return `<button class="match-word${selected ? " is-selected" : ""}${matched ? " is-matched" : ""}${item.wordImage ? " has-image" : ""}" type="button" data-category-id="${escapeHtml(category.id)}" data-match-word="${escapeHtml(item.id)}" aria-pressed="${selected}" aria-label="Pilih ${escapeHtml(wordLabel.toLowerCase())}: ${escapeHtml(word)}" lang="${escapeHtml(language)}" dir="${direction}" draggable="${!matched}">
              <span class="match-word-label">${item.wordImage ? `<img class="match-word-image" src="${escapeHtml(item.wordImage)}" alt="" width="96" height="58" /><span class="match-word-caption">${escapeHtml(word)}</span>` : escapeHtml(word)}</span><span class="match-word-dot" aria-hidden="true"></span>
            </button>`;
          }).join("")}
        </div>
        <div class="match-picture-list" role="group" aria-label="${escapeHtml(pictureLabel)} ${escapeHtml(category.title)}">
          ${category.pictures.map((item) => {
            const matched = Boolean(wordMatchSession.matches[item.id]);
            const picture = item.emoji
              ? `<span class="match-picture-emoji" aria-hidden="true">${escapeHtml(item.emoji)}</span>`
              : `<img src="${escapeHtml(item.image)}" alt="" width="112" height="66" />`;
            return `<button class="match-picture${matched ? " is-matched" : ""}" type="button" data-category-id="${escapeHtml(category.id)}" data-match-target="${escapeHtml(item.id)}" aria-label="${escapeHtml(pictureLabel)}: ${escapeHtml(item.meaning)}"${matched ? " disabled" : ""}>
              <span class="match-picture-dot" aria-hidden="true"></span>${picture}
            </button>`;
          }).join("")}
        </div>
      </div>
    </div>
  </section>`;
}

function selectWordMatch(categoryId, itemId) {
  if (wordMatchSession.matches[itemId]) return;
  if (wordMatchSession.selectedWord?.itemId === itemId) {
    wordMatchSession.selectedWord = null;
    wordMatchSession.feedback = "Pilihan dibatalkan. Pilih satu perkataan untuk bermula.";
    wordMatchSession.feedbackTone = "";
  } else {
    const item = wordMatchSession.exercise.categories
      .find((category) => category.id === categoryId)
      ?.items.find((entry) => entry.id === itemId);
    wordMatchSession.selectedWord = { categoryId, itemId };
    wordMatchSession.feedback = `Dipilih: ${item.word || item.arabic}. Sekarang pilih gambar yang sepadan.`;
    wordMatchSession.feedbackTone = "";
  }
  updateWordMatchFeedback();
  document.querySelectorAll("[data-match-word]").forEach((button) => {
    const selected = button.dataset.matchWord === wordMatchSession.selectedWord?.itemId;
    button.classList.toggle("is-selected", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
}

function tryWordMatch(categoryId, targetId, draggedWord = null) {
  const selectedWord = draggedWord || wordMatchSession.selectedWord;
  if (!selectedWord) {
    wordMatchSession.feedback = `Pilih dahulu satu ${wordMatchSession.exercise.wordLabel?.toLowerCase() || "perkataan"}.`;
    wordMatchSession.feedbackTone = "wrong";
    updateWordMatchFeedback();
    return;
  }
  if (selectedWord.categoryId !== categoryId) {
    wordMatchSession.feedback = "Padankan pilihan dengan gambar dalam bahagian yang sama.";
    wordMatchSession.feedbackTone = "wrong";
    updateWordMatchFeedback();
    return;
  }
  if (selectedWord.itemId !== targetId) {
    wordMatchSession.feedback = "💪 Hampir! Cuba padanan lain.";
    wordMatchSession.feedbackTone = "wrong";
    playGameFeedback(false);
    updateWordMatchFeedback();
    return;
  }

  wordMatchSession.matches[targetId] = true;
  wordMatchSession.selectedWord = null;
  const item = wordMatchSession.exercise.categories
    .find((category) => category.id === categoryId)
    .items.find((entry) => entry.id === targetId);
  const matchedWord = item.word || item.arabic;
  wordMatchSession.feedback = item.meaning && item.meaning !== matchedWord
    ? `🎉 Bagus! Padanan betul: ${matchedWord} — ${item.meaning}.`
    : `🎉 Bagus! Padanan betul: ${matchedWord}.`;
  wordMatchSession.feedbackTone = "correct";
  playGameFeedback(true);
  renderWordMatchGame();
  burstFrom(document.querySelector(`[data-category-id="${categoryId}"][data-match-target="${targetId}"]`), 28);
}

function updateWordMatchFeedback() {
  const feedback = document.querySelector("#word-match-feedback");
  if (!feedback) return;
  feedback.textContent = wordMatchSession.feedback;
  feedback.className = `match-feedback${wordMatchSession.feedbackTone ? ` is-${wordMatchSession.feedbackTone}` : ""}`;
}

function drawWordMatchConnections() {
  if (!wordMatchSession) return;
  const namespace = "http://www.w3.org/2000/svg";
  wordMatchSession.categories.forEach((category) => {
    const panel = document.querySelector(`[data-match-category="${category.id}"]`);
    const svg = panel?.querySelector(".match-connections");
    if (!panel || !svg) return;
    const stageRect = svg.parentElement.getBoundingClientRect();
    svg.setAttribute("viewBox", `0 0 ${stageRect.width} ${stageRect.height}`);
    svg.replaceChildren();
    category.items.forEach((item) => {
      if (!wordMatchSession.matches[item.id]) return;
      const source = panel.querySelector(`[data-match-word="${item.id}"] .match-word-dot`);
      const target = panel.querySelector(`[data-match-target="${item.id}"] .match-picture-dot`);
      if (!source || !target) return;
      const sourceRect = source.getBoundingClientRect();
      const targetRect = target.getBoundingClientRect();
      const line = document.createElementNS(namespace, "line");
      line.setAttribute("x1", String(sourceRect.left + sourceRect.width / 2 - stageRect.left));
      line.setAttribute("y1", String(sourceRect.top + sourceRect.height / 2 - stageRect.top));
      line.setAttribute("x2", String(targetRect.left + targetRect.width / 2 - stageRect.left));
      line.setAttribute("y2", String(targetRect.top + targetRect.height / 2 - stageRect.top));
      line.classList.add("match-connection");
      svg.append(line);
    });
  });
}

function renderWordMatchCategoryComplete() {
  const { exercise, categories, categoryIndex } = wordMatchSession;
  const category = categories[categoryIndex];
  const isLastCategory = categoryIndex === categories.length - 1;
  app.innerHTML = `
    <a class="back-link" href="#home">← Kembali ke utama</a>
    <section class="match-game-page" aria-labelledby="word-match-section-title">
      <article class="game-board game-result match-category-result">
        <p class="eyebrow">Bahagian ${categoryIndex + 1} selesai</p>
        <div class="game-result-stars" aria-hidden="true">⭐ ⭐ ⭐</div>
        <h1 id="word-match-section-title">${escapeHtml(category.title)} selesai!</h1>
        <p>Semua ${category.items.length} perkataan sudah dipadankan dengan betul.</p>
        <p class="game-result-note">${isLastCategory ? "Hebat! Semua bahagian sudah selesai." : "Bagus! Bersedia untuk bahagian seterusnya."}</p>
        <button class="button" id="word-match-next-category" type="button">${isLastCategory ? "Selesai semua bahagian" : "Bahagian seterusnya →"}</button>
      </article>
    </section>`;
  document.querySelector("#word-match-next-category")?.addEventListener("click", () => {
    wordMatchSession.categoryIndex += 1;
    wordMatchSession.matches = {};
    wordMatchSession.selectedWord = null;
    if (wordMatchSession.categoryIndex >= categories.length) {
      renderWordMatchResult();
      return;
    }
    wordMatchSession.feedback = "Pilih satu perkataan untuk bermula.";
    wordMatchSession.feedbackTone = "";
    renderWordMatchGame();
  });
  celebrate();
}

function renderWordMatchResult() {
  const exercise = wordMatchSession.exercise;
  const total = exercise.categories.reduce((count, category) => count + category.items.length, 0);
  app.innerHTML = `
    <a class="back-link" href="#home">← Kembali ke utama</a>
    <section class="match-game-page" aria-labelledby="word-match-result-title">
      <article class="game-board game-result">
        <p class="eyebrow">Aktiviti selesai</p>
        <div class="game-result-stars" aria-hidden="true">⭐ ⭐ ⭐</div>
        <h1 id="word-match-result-title">Syabas, semua sepadan!</h1>
        <p>Semua ${total} perkataan dalam ${exercise.categories.length} bahagian berjaya dipadankan.</p>
        <p class="game-result-note">Main lagi untuk cuba susunan yang baharu.</p>
        <button class="button" id="word-match-play-again" type="button">↻ Main lagi</button>
        ${renderGameSuggestions(`#word-match/${exercise.id}`)}
      </article>
    </section>`;
  document.querySelector("#word-match-play-again")?.addEventListener("click", () => startWordMatchGame(exercise.id));
  trackGameFinished(`#word-match/${exercise.id}`, exercise.title || exercise.id);
  celebrate();
}

function playGameQuestionAudio(question, button) {
  const language = question.category === "English" ? "en-US" : "ms-MY";
  speakGameText(question.spokenPrompt || question.prompt, language, button, "Dengar soalan");
}

function playGameAnswerAudio(question, option, button) {
  if (!option) return;
  if (option.pronunciationItem?.audio) {
    const item = option.pronunciationItem;
    playGameAudioFile(item.audio, button);
    return;
  }
  if (option.pronunciationItem?.pronunciation) {
    const item = option.pronunciationItem;
    speakArabic(item.arabic, item.title, item.pronunciation, button, "Dengar");
    return;
  }
  const language = question.category === "English" ? "en-US" : "ms-MY";
  speakGameText(option.label, language, button, "Dengar");
}

function playGameAudioFile(source, button) {
  stopAllAudio();
  const audio = createAudio(source);
  if (button) button.textContent = "Mendengar";
  audio.addEventListener("ended", () => {
    if (button) button.textContent = "Dengar";
  }, { once: true });
  audio.addEventListener("error", () => {
    if (currentAudio === audio) showAudioError(button);
  }, { once: true });
  audio.play().catch(() => {
    if (currentAudio === audio) showAudioError(button);
  });
}

function speakGameText(text, language, button, idleLabel) {
  if (!("speechSynthesis" in window)) {
    showAudioError(button);
    return;
  }
  stopAllAudio();
  const utterance = new SpeechSynthesisUtterance(text);
  const voice = language.startsWith("ms") ? getMalayVoice() : getVoice(language);
  if (voice) utterance.voice = voice;
  utterance.lang = language;
  utterance.rate = 0.78;
  utterance.pitch = 1;
  utterance.onstart = () => { if (button) button.textContent = "Mendengar"; };
  utterance.onend = () => { if (button) button.textContent = idleLabel; };
  utterance.onerror = (event) => {
    if (isSpeechInterrupted(event)) { if (button) button.textContent = idleLabel; return; }
    showAudioError(button, idleLabel);
  };
  window.speechSynthesis.speak(utterance);
}

function showAudioError(button, idleLabel = "Dengar") {
  if (!button) return;
  button.textContent = "Suara tidak tersedia";
  button.title = "Semak kelantangan telefon dan cuba lagi.";
  window.setTimeout(() => {
    button.textContent = idleLabel;
    button.title = "";
  }, 2200);
}

// ---------- Sound effects & confetti ----------
const soundKey = "pasti-sound-v1";
let soundOn = readSoundSetting();
let sharedAudioContext = null;

function readSoundSetting() {
  try {
    return localStorage.getItem(soundKey) !== "off";
  } catch {
    return true;
  }
}

function setSoundOn(value) {
  soundOn = value;
  try { localStorage.setItem(soundKey, value ? "on" : "off"); } catch { /* storage unavailable */ }
  updateSoundToggle();
}

function getAudioContext() {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return null;
  if (!sharedAudioContext) sharedAudioContext = new AudioContextClass();
  if (sharedAudioContext.state === "suspended") sharedAudioContext.resume();
  return sharedAudioContext;
}

// notes: [frequency, startOffsetSeconds, durationSeconds]
function playTones(notes, { type = "sine", volume = 0.12 } = {}) {
  if (!soundOn) return;
  const audioContext = getAudioContext();
  if (!audioContext) return;
  const start = audioContext.currentTime + 0.01;
  notes.forEach(([frequency, offset, duration = 0.2]) => {
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, start + offset);
    gain.gain.setValueAtTime(0.0001, start + offset);
    gain.gain.exponentialRampToValueAtTime(volume, start + offset + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + offset + duration);
    oscillator.connect(gain).connect(audioContext.destination);
    oscillator.start(start + offset);
    oscillator.stop(start + offset + duration + 0.02);
  });
}

function playGameFeedback(isCorrect) {
  if (isCorrect) {
    // Bright "ding-ding-ding" (C6, E6, G6) with a soft sparkle on top.
    playTones([[1047, 0, 0.18], [1319, 0.08, 0.18], [1568, 0.16, 0.3]], { type: "sine", volume: 0.13 });
    playTones([[3136, 0.2, 0.12], [2637, 0.26, 0.14]], { type: "sine", volume: 0.035 });
  } else {
    // Gentle, friendly "boo-oop" — never harsh.
    playTones([[392, 0, 0.16], [330, 0.13, 0.24]], { type: "triangle", volume: 0.09 });
  }
}

function playCelebration() {
  // Little fanfare: C5 E5 G5 C6, then a happy chord.
  playTones([[523, 0, 0.16], [659, 0.12, 0.16], [784, 0.24, 0.16], [1047, 0.36, 0.3]], { type: "triangle", volume: 0.14 });
  playTones([[523, 0.62, 0.7], [659, 0.62, 0.7], [784, 0.62, 0.7], [1047, 0.62, 0.8]], { type: "sine", volume: 0.07 });
  playTones([[2093, 0.7, 0.12], [2637, 0.8, 0.12], [3136, 0.9, 0.16]], { type: "sine", volume: 0.03 });
}

const confettiColors = ["#ff6b8b", "#ffc93c", "#4cc9f0", "#34c47c", "#9b5de5", "#ff9f80"];
let confettiCanvas = null;
let confettiPieces = [];
let confettiFrame = null;

function prefersReducedMotion() {
  return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
}

function launchConfetti({ x = window.innerWidth / 2, y = window.innerHeight / 3, count = 40, spread = Math.PI * 0.9, power = 9, fromTop = false } = {}) {
  if (prefersReducedMotion()) return;
  if (!confettiCanvas) {
    confettiCanvas = document.createElement("canvas");
    confettiCanvas.className = "confetti-canvas";
    confettiCanvas.setAttribute("aria-hidden", "true");
    document.body.appendChild(confettiCanvas);
  }
  const ratio = window.devicePixelRatio || 1;
  confettiCanvas.width = window.innerWidth * ratio;
  confettiCanvas.height = window.innerHeight * ratio;
  for (let index = 0; index < count; index += 1) {
    const angle = -Math.PI / 2 + (Math.random() - 0.5) * spread;
    const speed = power * (0.55 + Math.random() * 0.6);
    confettiPieces.push({
      x: fromTop ? Math.random() * window.innerWidth : x,
      y: fromTop ? -20 - Math.random() * window.innerHeight * 0.4 : y,
      vx: fromTop ? (Math.random() - 0.5) * 3 : Math.cos(angle) * speed,
      vy: fromTop ? 2 + Math.random() * 3 : Math.sin(angle) * speed,
      size: 6 + Math.random() * 6,
      color: confettiColors[Math.floor(Math.random() * confettiColors.length)],
      rotation: Math.random() * Math.PI,
      spin: (Math.random() - 0.5) * 0.3,
      shape: Math.random() < 0.3 ? "circle" : "rect",
      life: 0
    });
  }
  if (!confettiFrame) confettiFrame = requestAnimationFrame(drawConfetti);
}

function drawConfetti() {
  const context = confettiCanvas.getContext("2d");
  const ratio = window.devicePixelRatio || 1;
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  context.clearRect(0, 0, window.innerWidth, window.innerHeight);
  confettiPieces.forEach((piece) => {
    piece.life += 1;
    piece.vy += 0.22;
    piece.vx *= 0.985;
    piece.vy = Math.min(piece.vy, 6);
    piece.x += piece.vx + Math.sin(piece.life / 9) * 0.6;
    piece.y += piece.vy;
    piece.rotation += piece.spin;
    context.save();
    context.translate(piece.x, piece.y);
    context.rotate(piece.rotation);
    context.fillStyle = piece.color;
    if (piece.shape === "circle") {
      context.beginPath();
      context.arc(0, 0, piece.size / 2.4, 0, Math.PI * 2);
      context.fill();
    } else {
      context.fillRect(-piece.size / 2, -piece.size / 4, piece.size, piece.size / 2);
    }
    context.restore();
  });
  confettiPieces = confettiPieces.filter((piece) => piece.y < window.innerHeight + 30 && piece.life < 420);
  if (confettiPieces.length) {
    confettiFrame = requestAnimationFrame(drawConfetti);
  } else {
    confettiFrame = null;
    context.clearRect(0, 0, window.innerWidth, window.innerHeight);
  }
}

function burstFrom(element, count = 36) {
  const rect = element?.getBoundingClientRect();
  if (!rect) {
    launchConfetti({ count });
    return;
  }
  launchConfetti({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2, count });
}

function celebrate() {
  playCelebration();
  launchConfetti({ count: 160, fromTop: true });
  launchConfetti({ x: window.innerWidth * 0.2, y: window.innerHeight * 0.75, count: 50, spread: Math.PI * 0.5, power: 15 });
  launchConfetti({ x: window.innerWidth * 0.8, y: window.innerHeight * 0.75, count: 50, spread: Math.PI * 0.5, power: 15 });
}

function updateSoundToggle() {
  const button = document.querySelector("#sound-toggle");
  if (!button) return;
  button.setAttribute("aria-pressed", String(soundOn));
  button.setAttribute("aria-label", soundOn ? "Bunyi permainan: hidup. Tekan untuk senyap." : "Bunyi permainan: senyap. Tekan untuk hidupkan.");
  button.innerHTML = soundOn
    ? '<svg viewBox="0 0 32 32" aria-hidden="true"><path class="a" d="M5 12h5l7-6v20l-7-6H5z"/><path d="M21.5 11.5a6 6 0 0 1 0 9M24.5 8a11 11 0 0 1 0 16"/></svg>'
    : '<svg viewBox="0 0 32 32" aria-hidden="true"><path class="a" d="M5 12h5l7-6v20l-7-6H5z"/><path d="M21 12l7 8M28 12l-7 8"/></svg>';
}

function setupSoundToggle() {
  const button = document.querySelector("#sound-toggle");
  if (!button) return;
  updateSoundToggle();
  button.addEventListener("click", () => {
    setSoundOn(!soundOn);
    if (soundOn) playGameFeedback(true);
  });
}

// Hand-drawn SVG icons (no emoji): consistent on every device and works offline.
// Strokes use currentColor; parts with class "a" are filled with the icon's accent colour.
const ICONS = {
  rocket: ["#ff6b8b", '<path class="a" d="M16 3c5 3 7.5 8 7 13.5L20 21h-8l-3-4.5C8.5 11 11 6 16 3z"/><circle cx="16" cy="12" r="2.6" fill="#fff"/><path d="M12 19l-4.5 3.5 1-6.5M20 19l4.5 3.5-1-6.5"/><path d="M13.5 24.5c0 2 1.2 3.5 2.5 4.5 1.3-1 2.5-2.5 2.5-4.5" stroke="#f59f00"/>'],
  count: ["#4cc9f0", '<rect class="a" x="4" y="4" width="24" height="24" rx="6"/><circle class="s" cx="10.5" cy="10.5" r="2.2"/><circle class="s" cx="16" cy="10.5" r="2.2"/><circle class="s" cx="21.5" cy="10.5" r="2.2"/><circle class="s" cx="10.5" cy="16" r="2.2"/><circle class="s" cx="16" cy="16" r="2.2"/><circle class="s" cx="10.5" cy="21.5" r="2.2"/>'],
  plus: ["#34c47c", '<rect class="a" x="4" y="4" width="24" height="24" rx="8"/><path d="M16 10v12M10 16h12" stroke-width="3.2"/>'],
  picture: ["#ffc93c", '<rect x="4" y="6" width="24" height="20" rx="4"/><circle class="a" cx="11" cy="12.5" r="2.6"/><path class="a" d="M5 24l7-7 5 5 3.5-3.5L27 25"/>'],
  family: ["#ff9f80", '<circle class="a" cx="10" cy="9" r="3.6"/><circle class="a" cx="22" cy="9" r="3.6"/><circle class="a" cx="16" cy="17.5" r="2.8"/><path d="M4 25c0-4 2.6-7 6-7 1.4 0 2.6.4 3.5 1.2M28 25c0-4-2.6-7-6-7-1.4 0-2.6.4-3.5 1.2M11 28.5c0-3 2.2-5 5-5s5 2 5 5"/>'],
  hand: ["#ffc93c", '<path class="a" d="M10 17V8a2 2 0 0 1 4 0v6.5M14 14V5.5a2 2 0 0 1 4 0V14M18 14V7a2 2 0 0 1 4 0v9.5c0 6-3 10.5-8 10.5-3.5 0-5.5-2-7-4.5l-3.2-5.6a2 2 0 0 1 3.4-2.1L10 17"/>'],
  paw: ["#9b5de5", '<ellipse class="a" cx="16" cy="21.5" rx="6" ry="5"/><circle class="a" cx="7.5" cy="14" r="2.6"/><circle class="a" cx="12.5" cy="8.5" r="2.6"/><circle class="a" cx="19.5" cy="8.5" r="2.6"/><circle class="a" cx="24.5" cy="14" r="2.6"/>'],
  shapes: ["#ff6b8b", '<circle class="a" cx="10" cy="10.5" r="5.5"/><rect x="17.5" y="5" width="10" height="10" rx="2" fill="#4cc9f0"/><path d="M16 18l6.5 10h-13z" fill="#ffc93c"/>'],
  letters: ["#4cc9f0", '<rect class="a" x="3" y="5" width="26" height="22" rx="5"/><path d="M7.5 22l4.5-12 4.5 12M9 18h6" stroke-width="2.6"/><circle cx="22" cy="18.5" r="3.2" stroke-width="2.6"/><path d="M25.2 15v7" stroke-width="2.6"/>'],
  quiz: ["#ffc93c", '<path class="a" d="M7 5h18a3 3 0 0 1 3 3v11a3 3 0 0 1-3 3H15l-6 5v-5H7a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3z"/><path d="M13 11a3 3 0 1 1 4.2 2.8c-.8.3-1.2 1-1.2 1.8" stroke-width="2.6"/><circle class="s" cx="16" cy="18.6" r="1.3"/>'],
  match: ["#34c47c", '<path d="M10 10l12 12M10 22l12-12" stroke-dasharray="2.5 3"/><circle class="a" cx="7" cy="10" r="3.4"/><circle class="a" cx="7" cy="22" r="3.4"/><circle cx="25" cy="10" r="3.4" fill="#4cc9f0"/><circle cx="25" cy="22" r="3.4" fill="#4cc9f0"/>'],
  scroll: ["#ffc93c", '<rect class="a" x="7" y="4" width="18" height="24" rx="3"/><path d="M11 10.5h10M11 15.5h10M11 20.5h6"/>'],
  book: ["#34c47c", '<path class="a" d="M16 8c-3-2-7-2.3-12-1.3v18c5-1 9-.7 12 1.3 3-2 7-2.3 12-1.3v-18C23 5.7 19 6 16 8z"/><path d="M16 8v18"/>'],
  palette: ["#ff9f80", '<path class="a" d="M16 4C9 4 4 9 4 15.5S9 28 15 28c2 0 2.6-1.5 2-3s0-3 2-3h3c3.5 0 6-2.5 6-6C28 9 22.5 4 16 4z"/><circle cx="10" cy="13.5" r="1.9" fill="#ff6b8b"/><circle cx="14.5" cy="9" r="1.9" fill="#ffc93c"/><circle cx="20.5" cy="9.5" r="1.9" fill="#4cc9f0"/><circle cx="10.5" cy="19.5" r="1.9" fill="#34c47c"/>'],
  vowel: ["#ff6b8b", '<circle class="a" cx="16" cy="16" r="12.5"/><text x="16" y="22" text-anchor="middle" font-family="Baloo 2, sans-serif" font-size="19" font-weight="800" fill="#2b2d42" stroke="none">a</text>'],
  syllable: ["#4cc9f0", '<rect class="a" x="2.5" y="7" width="13.5" height="18" rx="4"/><rect x="16" y="7" width="13.5" height="18" rx="4" fill="#ffc93c"/><text x="9.25" y="21.5" text-anchor="middle" font-family="Baloo 2, sans-serif" font-size="15" font-weight="800" fill="#2b2d42" stroke="none">b</text><text x="22.75" y="21.5" text-anchor="middle" font-family="Baloo 2, sans-serif" font-size="15" font-weight="800" fill="#2b2d42" stroke="none">a</text>'],
  pencil: ["#ffc93c", '<path class="a" d="M21 4.5l6.5 6.5L12 26.5 4 28l1.5-8z"/><path d="M18 7.5l6.5 6.5M5.5 20l6.5 6.5"/>'],
  jawi: ["#9b5de5", '<rect class="a" x="3" y="5" width="26" height="22" rx="6"/><text x="16" y="21" text-anchor="middle" font-family="Geeza Pro, Noto Naskh Arabic, Georgia, serif" font-size="14" font-weight="700" fill="#fff" stroke="none">جاوي</text>'],
  rhyme: ["#ff9f80", '<path class="a" d="M9 4l7 4v8l-7 4-7-4V8z"/><path d="M23 12l7 4v8l-7 4-7-4v-8z" fill="#ffc93c"/><path d="M14 18l4 2" stroke-width="2.6"/>'],
  jawiVowel: ["#34c47c", '<circle class="a" cx="16" cy="16" r="12.5"/><text x="16" y="22.5" text-anchor="middle" font-family="Geeza Pro, Noto Naskh Arabic, Georgia, serif" font-size="17" font-weight="700" fill="#2b2d42" stroke="none">او</text>'],
  letterMatch: ["#4cc9f0", '<rect class="a" x="2.5" y="6" width="11" height="13" rx="3"/><rect x="18.5" y="13" width="11" height="13" rx="3" fill="#ffc93c"/><text x="8" y="16.5" text-anchor="middle" font-family="Geeza Pro, Noto Naskh Arabic, Georgia, serif" font-size="10" font-weight="700" fill="#2b2d42" stroke="none">ب</text><text x="24" y="23.5" text-anchor="middle" font-family="Geeza Pro, Noto Naskh Arabic, Georgia, serif" font-size="10" font-weight="700" fill="#2b2d42" stroke="none">ب</text><path d="M13.5 12.5l5 7" stroke-dasharray="2 2.5"/>'],
  gamepad: ["#9b5de5", '<path class="a" d="M9 9.5h14a6 6 0 0 1 6 6v1.5a5 5 0 0 1-9 3l-1.2-1.5h-5.6L12 20a5 5 0 0 1-9-3v-1.5a6 6 0 0 1 6-6z"/><path d="M9.5 13v5.5M6.8 15.8h5.4"/><circle class="s" cx="21" cy="14" r="1.4"/><circle class="s" cx="24" cy="17" r="1.4"/>']
};

function icon(name, extraClass = "") {
  const [accent, body] = ICONS[name] || ICONS.picture;
  return `<svg class="ui-icon${extraClass ? ` ${extraClass}` : ""}" viewBox="0 0 32 32" aria-hidden="true" focusable="false" style="--icon-accent: ${accent}">${body}</svg>`;
}

const matchGameIcons = {
  "arabic-word-picture": "picture",
  "family-color-fruits": "family",
  "body-actions-animals": "hand",
  "animal-movement": "paw",
  "shape-object": "shapes",
  "english-word-picture": "letters",
  "bm-word-picture": "pencil",
  "jawi-letter-match": "letterMatch"
};

const quizGames = [
  { href: "#set-1-game", subject: "Campuran", icon: "rocket", title: "Misi Set 1", description: "12 cabaran ringkas Bahasa Melayu, English, Matematik, Sains, Jawi dan Bahasa Arab." },
  { href: "#math-counting-game", subject: "Matematik", icon: "count", title: "Kira dan Pilih", description: "Kira gambar dan pilih jawapan yang betul daripada tiga pilihan." },
  { href: "#math-addition-game", subject: "Matematik", icon: "plus", title: "Jom Tambah", description: "Tambah kumpulan objek dan pilih jawapan yang betul daripada tiga pilihan." },
  { href: "#bm-word-game", subject: "Bahasa Melayu", icon: "book", title: "Pilih Perkataan", description: "Baca dua perkataan dan pilih yang betul bagi gambar." },
  { href: "#bm-initial-game", subject: "Bahasa Melayu", icon: "letters", title: "Bunyi Awal", description: "Lihat gambar dan pilih huruf awal yang betul." },
  { href: "#bm-vowel-game", subject: "Bahasa Melayu", icon: "vowel", title: "Vokal Awal", description: "Pilih huruf vokal a, e, i, o atau u di awal perkataan." },
  { href: "#bm-syllable-game", subject: "Bahasa Melayu", icon: "syllable", title: "Suku Kata Awal", description: "Pilih suku kata awal seperti sa, ka, ba bagi gambar." },
  { href: "#jawi-word-game", subject: "Jawi", icon: "jawi", title: "Baca Jawi", description: "Baca perkataan Jawi dan pilih gambar yang betul." },
  { href: "#jawi-rhyme-game", subject: "Jawi", icon: "rhyme", title: "Suku Kata Akhir", description: "Cari perkataan Jawi yang berakhir dengan suku kata sama." },
  { href: "#jawi-vowel-game", subject: "Jawi", icon: "jawiVowel", title: "Vokal Awal Jawi", description: "Pilih huruf vokal Jawi yang betul bagi setiap gambar." }
];

function getAllGames() {
  const quiz = quizGames.map((game) => ({ ...game, type: "Kuiz" }));
  const match = (content.exercises || []).map((exercise) => ({
    href: `#word-match/${exercise.id}`,
    icon: matchGameIcons[exercise.id] || "picture",
    title: exercise.title,
    subject: (exercise.subject || "Bahasa Arab").split("·")[0].trim(),
    type: "Padanan"
  }));
  return [...quiz, ...match];
}

// Two other games to try next: same subject first, then same game type.
function suggestGames(currentHref, amount = 2) {
  const games = getAllGames();
  const index = games.findIndex((game) => game.href === currentHref);
  if (index < 0) return [];
  const current = games[index];
  const ordered = [...games.slice(index + 1), ...games.slice(0, index)];
  const picks = ordered.filter((game) => game.subject === current.subject);
  ordered.forEach((game) => {
    if (game.type === current.type && !picks.includes(game)) picks.push(game);
  });
  return picks.slice(0, amount);
}

function renderGameSuggestions(currentHref) {
  const games = suggestGames(currentHref);
  if (!games.length) return "";
  return `<nav class="game-suggestions" aria-label="Permainan lain">
    <p class="game-suggestions-title">Cuba juga</p>
    <div class="game-suggestions-list">
      ${games.map((game, index) => `<a class="game-suggestion ${["sky", "sage"][index % 2]}" href="${escapeHtml(game.href)}">
        <span class="game-suggestion-icon" aria-hidden="true">${icon(game.icon)}</span>
        <span class="game-suggestion-text"><strong>${escapeHtml(game.title)}</strong><small>${escapeHtml(game.subject)} · ${escapeHtml(game.type)}</small></span>
        <span class="game-suggestion-arrow" aria-hidden="true">→</span>
      </a>`).join("")}
    </div>
  </nav>`;
}

function renderGameLaunch(game, index) {
  const tone = ["peach", "sky", "sage"][index % 3];
  return `<a class="game-launch ${tone}" href="${escapeHtml(game.href)}">
    <span class="game-launch-icon" aria-hidden="true">${icon(game.icon)}</span>
    <h2>${escapeHtml(game.title)}</h2>
    <p>${escapeHtml(game.description)}</p>
    <span class="game-launch-arrow" aria-hidden="true">→</span>
  </a>`;
}

function renderHome() {
  const totalDone = content.topics.reduce((total, topic) => total + topicProgress(topic), 0);
  const totalItems = content.topics.reduce((total, topic) => total + topic.items.length, 0);
  app.innerHTML = `
    <section class="home-hero">
      <div>
        <p class="eyebrow">Selamat datang ke Pasti</p>
        <h1>Belajar sedikit,<br />ingat lebih lama.</h1>
        <p class="intro">Ruang kecil untuk anak mengulang Hadis, Quran, dan bahasa Arab bersama ibu atau ayah.</p>
        <div class="install-slot" id="install-slot"></div>
      </div>
      <button class="hero-note audio-card" id="home-quote-audio" type="button" aria-label="Dengar doa dan terjemahan">
        <span aria-hidden="true">رَبِّ زِدْنِي عِلْمًا</span>
        <p>Ya Tuhanku, tambahkanlah kepadaku ilmu pengetahuan.</p>
      </button>
    </section>
    <div class="home-tabs" role="tablist" aria-label="Pilih bahagian utama">
      <button class="home-tab" id="home-tab-learn" type="button" role="tab" aria-controls="home-panel-learn" data-home-tab="learn">${icon("book", "tab-icon")} Belajar</button>
      <button class="home-tab" id="home-tab-games" type="button" role="tab" aria-controls="home-panel-games" data-home-tab="games">${icon("gamepad", "tab-icon")} Jom Main</button>
    </div>
    <section class="home-tab-panel" id="home-panel-learn" role="tabpanel" aria-labelledby="home-tab-learn">
      <div class="section-heading">
        <h2 id="topics-title">Mari belajar</h2>
        <span class="progress-summary">${totalDone} daripada ${totalItems} sudah diulang</span>
      </div>
      <div class="topic-grid">
        ${content.topics.map(renderTopicCard).join("")}
      </div>
    </section>
    <section class="home-tab-panel" id="home-panel-games" role="tabpanel" aria-labelledby="home-tab-games" aria-label="Jom main">
      <div class="section-heading"><h2>Jom main!</h2></div>
      <div class="games-layout">
        <div class="games-side-tabs" role="tablist" aria-label="Pilih jenis permainan" aria-orientation="vertical">
          <button class="games-side-tab" id="game-tab-quiz" type="button" role="tab" aria-controls="game-panel-quiz" data-game-tab="quiz">
            <span class="games-side-icon" aria-hidden="true">${icon("quiz")}</span><span><strong>Kuiz</strong><small>${quizGames.length} permainan</small></span>
          </button>
          <button class="games-side-tab" id="game-tab-match" type="button" role="tab" aria-controls="game-panel-match" data-game-tab="match">
            <span class="games-side-icon" aria-hidden="true">${icon("match")}</span><span><strong>Padanan</strong><small>${content.exercises.length} permainan</small></span>
          </button>
        </div>
        <div class="games-side-panels">
          <div class="game-launch-list" id="game-panel-quiz" role="tabpanel" aria-labelledby="game-tab-quiz">
            ${quizGames.map((game, index) => renderGameLaunch(game, index)).join("")}
          </div>
          <div class="game-launch-list" id="game-panel-match" role="tabpanel" aria-labelledby="game-tab-match">
            ${content.exercises.map((exercise, index) => renderGameLaunch({
              href: `#word-match/${exercise.id}`,
              icon: matchGameIcons[exercise.id] || "picture",
              title: exercise.title,
              description: exercise.description
            }, index)).join("")}
          </div>
        </div>
      </div>
    </section>`;
  const homeTabs = [...document.querySelectorAll("[data-home-tab]")];
  const activateHomeTab = (tab, focus = false) => {
    activeHomeTab = tab;
    homeTabs.forEach((button) => {
      const selected = button.dataset.homeTab === tab;
      button.setAttribute("aria-selected", String(selected));
      button.tabIndex = selected ? 0 : -1;
    });
    document.querySelector("#home-panel-learn").hidden = tab !== "learn";
    document.querySelector("#home-panel-games").hidden = tab !== "games";
    if (focus) document.querySelector(`[data-home-tab="${tab}"]`)?.focus();
  };
  homeTabs.forEach((button, index) => {
    button.addEventListener("click", () => activateHomeTab(button.dataset.homeTab));
    button.addEventListener("keydown", (event) => {
      if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
      event.preventDefault();
      const nextIndex = event.key === "Home" ? 0 : event.key === "End" ? homeTabs.length - 1 : (index + (event.key === "ArrowRight" ? 1 : homeTabs.length - 1)) % homeTabs.length;
      activateHomeTab(homeTabs[nextIndex].dataset.homeTab, true);
    });
  });
  activateHomeTab(activeHomeTab);
  const gameTabs = [...document.querySelectorAll("[data-game-tab]")];
  const activateGameTab = (tab, focus = false) => {
    activeGameTab = tab;
    gameTabs.forEach((button) => {
      const selected = button.dataset.gameTab === tab;
      button.setAttribute("aria-selected", String(selected));
      button.tabIndex = selected ? 0 : -1;
      document.querySelector(`#game-panel-${button.dataset.gameTab}`).hidden = !selected;
    });
    if (focus) document.querySelector(`[data-game-tab="${tab}"]`)?.focus();
  };
  gameTabs.forEach((button, index) => {
    button.addEventListener("click", () => activateGameTab(button.dataset.gameTab));
    button.addEventListener("keydown", (event) => {
      if (!["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(event.key)) return;
      event.preventDefault();
      activateGameTab(gameTabs[(index + 1) % gameTabs.length].dataset.gameTab, true);
    });
  });
  activateGameTab(activeGameTab);
  document.querySelector("#home-quote-audio")?.addEventListener("click", playHomeQuote);
  updateInstallSlot();
}

function renderTopicCard(topic) {
  const done = topicProgress(topic);
  return `<a class="topic-card ${escapeHtml(topic.tone)}" href="#${escapeHtml(topic.id)}">
    <div>
      <span class="topic-icon" aria-hidden="true">${icon(topic.icon)}</span>
      <h3>${escapeHtml(topic.title)}</h3>
      <p>${escapeHtml(topic.description)}</p>
    </div>
    <div class="topic-meta"><span>${done} / ${topic.items.length} diulang</span><span aria-hidden="true">→</span></div>
  </a>`;
}

function renderTopic(topic) {
  if (topic.id === "colors") {
    renderColorsTopic(topic, topic.items[0]);
    return;
  }
  app.innerHTML = `
    <a class="back-link" href="#home">← Kembali ke utama</a>
    <section class="topic-header">
      <div><p class="eyebrow">${escapeHtml(topic.eyebrow)}</p><h1>${escapeHtml(topic.title)}</h1><p class="intro">${escapeHtml(topic.description)}</p></div>
      <span class="topic-count">${topicProgress(topic)} / ${topic.items.length} sudah diulang</span>
    </section>
    <section class="lesson-grid" aria-label="Senarai ${escapeHtml(topic.title)}">
      ${topic.items.map((item) => renderLessonCard(topic, item)).join("")}
    </section>`;
}

function renderColorsTopic(topic, selectedItem) {
  app.innerHTML = `
    <a class="back-link" href="#home">← Kembali ke utama</a>
    <section class="topic-header">
      <div><p class="eyebrow">${escapeHtml(topic.eyebrow)}</p><h1>${escapeHtml(topic.title)}</h1><p class="intro">${escapeHtml(topic.description)}</p></div>
      <span class="topic-count">${topicProgress(topic)} / ${topic.items.length} sudah diulang</span>
    </section>
    <div class="color-picker" aria-label="Pilih warna">
      ${topic.items.map((item) => `<button class="color-picker-button${item.id === selectedItem.id ? " is-selected" : ""}" type="button" aria-label="Pilih ${escapeHtml(item.title)}" aria-pressed="${item.id === selectedItem.id}" style="--picker-color: ${escapeHtml(item.accent)}"></button>`).join("")}
    </div>
    <section class="color-detail-panel" id="color-detail" aria-live="polite"></section>
    <section class="lesson-grid color-grid" aria-label="Senarai ${escapeHtml(topic.title)}">
      ${topic.items.map((item) => renderLessonCard(topic, item)).join("")}
    </section>`;
  renderColorPanel(topic, selectedItem);
  document.querySelectorAll(".color-picker-button").forEach((button, index) => {
    button.addEventListener("click", () => renderColorsTopic(topic, topic.items[index]));
  });
  document.querySelectorAll(".color-grid .lesson-card").forEach((card, index) => {
    card.href = "#colors";
    card.addEventListener("click", (event) => {
      event.preventDefault();
      renderColorPanel(topic, topic.items[index]);
      document.querySelector("#color-detail")?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });
}

function renderColorPanel(topic, item) {
  const done = isRevised(item.id);
  const panel = document.querySelector("#color-detail");
  if (!panel) return;
  panel.innerHTML = `
    <div class="color-panel-swatch" style="--color-accent: ${escapeHtml(item.accent)}"><div class="color-swatch"></div></div>
    <div class="color-panel-copy">
      <p class="eyebrow">Warna · ${String(item.number).padStart(2, "0")}</p>
      <h2>${escapeHtml(item.title)}</h2>
      <p class="arabic-text" lang="ar">${escapeHtml(item.arabic)}</p>
      <p class="transliteration">${escapeHtml(item.transliteration)}</p>
      <div class="detail-actions">
        <button class="button" id="speak-button" type="button">◖ Dengar sebutan</button>
        <button class="button secondary" id="revised-button" type="button" aria-pressed="${done}">${done ? "✓ Sudah diulang" : "Tanda sudah diulang"}</button>
      </div>
    </div>`;
  document.querySelector("#revised-button").addEventListener("click", () => {
    revised[item.id] = !isRevised(item.id);
    saveProgress();
    renderColorPanel(topic, item);
    renderColorsTopic(topic, item);
  });
  document.querySelector("#speak-button").addEventListener("click", () => playArabic(item));
}

function renderLessonCard(topic, item) {
  const done = isRevised(item.id);
  const href = topic.id === "colors" ? "#colors" : `#${escapeHtml(topic.id)}/${escapeHtml(item.id)}`;
  return `<a class="lesson-card" href="${href}">
    <div class="lesson-number"><span>${String(item.number).padStart(2, "0")}</span>${done ? '<span class="done-mark" title="Sudah diulang">✓</span>' : ""}</div>
    <div>${item.arabic ? `<div class="arabic-mini" lang="ar">${escapeHtml(item.arabic)}</div>` : ""}<h3>${escapeHtml(item.title)}</h3><p>${escapeHtml(item.translation || item.transliteration || "Tekan untuk belajar")}</p></div>
  </a>`;
}

function renderLesson(topic, item) {
  const itemIndex = topic.items.findIndex((entry) => entry.id === item.id);
  const previous = topic.items[itemIndex - 1];
  const next = topic.items[itemIndex + 1];
  const done = isRevised(item.id);
  const imageMarkup = item.image
    ? `<div class="detail-visual has-image${topic.id === "family" || topic.id === "body" ? " family-visual" : ""}"><img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.title)}" width="768" height="960" /></div>`
    : item.accent
      ? `<div class="detail-visual" style="background: ${escapeHtml(item.accent)}"><div class="color-swatch" style="background: ${escapeHtml(item.accent)}"></div></div>`
      : `<div class="detail-visual"><div class="visual-placeholder"><div class="large-arabic" lang="ar">${escapeHtml(item.arabic || "")}</div><p>Baca perlahan-lahan bersama ibu atau ayah. 🌟</p></div></div>`;
  const arabicMarkup = item.audio
    ? `<button class="arabic-audio" id="arabic-audio-button" type="button" lang="ar" aria-label="Dengar bacaan ${escapeHtml(item.title)}">${escapeHtml(item.arabic || "")}</button>`
    : `<p class="arabic-text" lang="ar">${escapeHtml(item.arabic || "")}</p>`;
  app.innerHTML = `
    <a class="back-link" href="#${escapeHtml(topic.id)}">← Semua ${escapeHtml(topic.title)}</a>
    <article class="detail-layout">
      ${imageMarkup}
      <div class="detail-copy">
        <p class="eyebrow">${escapeHtml(topic.title)} · ${String(item.number).padStart(2, "0")}</p>
        <h1>${escapeHtml(item.title)}</h1>
        ${arabicMarkup}
        ${item.transliteration ? `<p class="transliteration">${escapeHtml(item.transliteration)}</p>` : ""}
        <p class="translation">${escapeHtml(item.translation || "Baca dengan perlahan dan ulang bersama ibu atau ayah.")}</p>
        <div class="detail-actions">
          ${topic.id === "colors" ? '<button class="button" id="speak-button" type="button">◖ Dengar sebutan</button>' : topic.id === "hadis" ? '<button class="button" id="speak-button" type="button">◖ Dengar Hadis</button>' : item.pronunciation ? '<button class="button" id="speak-button" type="button">◖ Dengar sebutan</button>' : item.audio ? '<button class="button" id="speak-button" type="button">◖ Dengar audio</button>' : ""}
          <button class="button secondary" id="revised-button" type="button" aria-pressed="${done}">${done ? "✓ Sudah diulang" : "Tanda sudah diulang"}</button>
        </div>
        <nav class="detail-nav" aria-label="Navigasi pelajaran">
          ${previous ? `<a href="#${escapeHtml(topic.id)}/${escapeHtml(previous.id)}">← Sebelum</a>` : "<span></span>"}
          ${next ? `<a href="#${escapeHtml(topic.id)}/${escapeHtml(next.id)}">Seterusnya →</a>` : "<span></span>"}
        </nav>
      </div>
    </article>`;
  const lessonImage = document.querySelector(".detail-visual img");
  lessonImage?.addEventListener("error", () => {
    const visual = lessonImage.closest(".detail-visual");
    visual.classList.remove("has-image");
    visual.innerHTML = `<div class="visual-placeholder"><div class="large-arabic" lang="ar">${escapeHtml(item.arabic || "")}</div></div>`;
  }, { once: true });
  document.querySelector("#revised-button").addEventListener("click", () => toggleRevised(item.id, topic));
  document.querySelector("#speak-button")?.addEventListener("click", () => playArabic(item));
  document.querySelector("#arabic-audio-button")?.addEventListener("click", () => playArabic(item));
}

function toggleRevised(itemId, topic) {
  revised[itemId] = !isRevised(itemId);
  saveProgress();
  const hash = window.location.hash.slice(1).split("/");
  renderLesson(topic, getLesson(topic, hash[1]));
}

function speakArabic(text, label, fallbackText = text, button = document.querySelector("#speak-button"), idleLabel = "◖ Dengar sebutan") {
  if (!("speechSynthesis" in window)) {
    showAudioError(button, idleLabel);
    return;
  }
  stopAllAudio();
  const arabicVoice = getArabicVoice();
  const utterance = new SpeechSynthesisUtterance(arabicVoice ? text : fallbackText);
  if (arabicVoice) {
    utterance.voice = arabicVoice;
    utterance.lang = "ar-SA";
  } else {
    const malayVoice = getMalayVoice();
    if (malayVoice) utterance.voice = malayVoice;
    utterance.lang = "ms-MY";
  }
  utterance.rate = 0.72;
  utterance.pitch = 1;
  utterance.onstart = () => { if (button) button.textContent = `◖ Mendengar ${label}`; };
  utterance.onend = () => { if (button) button.textContent = idleLabel; };
  utterance.onerror = (event) => {
    if (isSpeechInterrupted(event)) { if (button) button.textContent = idleLabel; return; }
    showAudioError(button, idleLabel);
  };
  window.speechSynthesis.speak(utterance);
}

function playHomeQuote() {
  const button = document.querySelector("#home-quote-audio");
  if (!button) return;
  const files = ["assets/audio/home/dua-ilmu-ar.mp3", "assets/audio/home/dua-ilmu-ms.mp3"];
  stopAllAudio();
  const token = audioToken;
  let index = 0;
  const playNext = () => {
    if (token !== audioToken) return;
    if (index >= files.length) {
      button.classList.remove("is-playing");
      return;
    }
    const audio = createAudio(files[index]);
    audio.playbackRate = 0.75;
    index += 1;
    button.classList.add("is-playing");
    audio.addEventListener("ended", playNext, { once: true });
    const fail = () => { if (token === audioToken) button.classList.remove("is-playing"); };
    audio.addEventListener("error", fail, { once: true });
    audio.play().catch(fail);
  };
  playNext();
}

function playArabic(item) {
  const button = document.querySelector("#speak-button");
  const idleLabel = item.id.startsWith("hadis-") ? "◖ Dengar Hadis" : item.pronunciation ? "◖ Dengar sebutan" : item.id.startsWith("family-") || item.id.startsWith("body-") ? "◖ Dengar audio" : "◖ Dengar sebutan";
  if (item.pronunciation) {
    speakArabic(item.arabic, item.title, item.pronunciation, button, idleLabel);
    return;
  }
  const audioFiles = [item.introAudio, item.audio].filter(Boolean);
  if (!audioFiles.length) {
    speakArabic(item.arabic, item.title);
    return;
  }
  stopAllAudio();
  const token = audioToken;
  let audioIndex = 0;
  const playNextAudio = () => {
    if (token !== audioToken) return;
    if (audioIndex >= audioFiles.length) {
      button.textContent = idleLabel;
      return;
    }
    const audio = createAudio(audioFiles[audioIndex]);
    audio.playbackRate = 0.75;
    button.textContent = `◖ Mendengar ${item.title}`;
    audioIndex += 1;
    audio.addEventListener("ended", playNextAudio, { once: true });
    const fail = () => {
      if (token !== audioToken) return;
      if (audioIndex < audioFiles.length) playNextAudio();
      else button.textContent = idleLabel;
    };
    audio.addEventListener("error", fail, { once: true });
    audio.play().catch(fail);
  };
  playNextAudio();
}

function getArabicVoice() {
  const voices = window.speechSynthesis.getVoices();
  return voices.find((voice) => voice.lang.toLowerCase() === "ar-sa")
    || voices.find((voice) => voice.lang.toLowerCase().startsWith("ar"));
}

function getMalayVoice() {
  return getVoice("ms-MY")
    || getVoice("ms")
    || getVoice("id-ID")
    || getVoice("id");
}

function getVoice(language) {
  const voices = window.speechSynthesis.getVoices();
  const normalizedLanguage = language.toLowerCase();
  return voices.find((voice) => voice.lang.toLowerCase() === normalizedLanguage)
    || voices.find((voice) => voice.lang.toLowerCase().startsWith(`${normalizedLanguage}-`))
    || voices.find((voice) => voice.lang.toLowerCase().startsWith(normalizedLanguage));
}

if ("speechSynthesis" in window) {
  window.speechSynthesis.addEventListener("voiceschanged", () => {
    window.speechSynthesis.getVoices();
  });
}

// Visit counting (GoatCounter). The app switches screens with "#" links,
// so each screen is sent as its own page and finished games as events.
let pendingAnalytics = [];
let lastTrackedPath = "";

function sendAnalytics(payload) {
  if (window.goatcounter?.count) window.goatcounter.count(payload);
  else pendingAnalytics.push(payload);
}

function flushAnalytics() {
  if (!window.goatcounter?.count) return;
  const queued = pendingAnalytics;
  pendingAnalytics = [];
  queued.forEach((payload) => window.goatcounter.count(payload));
}

document.getElementById("goatcounter-script")?.addEventListener("load", flushAnalytics);

function trackScreen() {
  const path = `${window.location.pathname}${window.location.hash || "#home"}`;
  if (path === lastTrackedPath) return;
  lastTrackedPath = path;
  const isHome = !window.location.hash || window.location.hash === "#home";
  const heading = isHome ? "Utama" : app.querySelector("h1")?.textContent?.trim();
  sendAnalytics({ path, title: heading ? `${heading} | Pasti` : document.title });
}

function trackGameFinished(gameHref, title) {
  sendAnalytics({ path: `selesai-${gameHref.replace(/^#/, "").replace(/\//g, "-")}`, title: `Selesai: ${title}`, event: true });
}

function renderRoute() {
  const [topicId, lessonId] = window.location.hash.slice(1).split("/");
  const route = topicId || "home";
  const requestedWordMatchExerciseId = topicId === "word-match" ? lessonId || "arabic-word-picture" : null;
  const isMathGame = isQuizGameRoute(topicId);
  const enteringGame = (route === "set-1-game" || isMathGame) && activeRoute !== route;
  const enteringWordMatch = route === "word-match" && activeRoute !== route;
  activeRoute = route;
  document.body.classList.toggle("in-game", route === "set-1-game" || isMathGame || route === "word-match");
  stopAllAudio();
  if (enteringGame) gameSession = null;
  if (enteringWordMatch) wordMatchSession = null;
  if (topicId === "set-1-game") {
    renderSetOneGame();
  } else if (isMathGame) {
    if (!gameSession || gameSession.id !== topicId) startMathGame(topicId);
    else renderSetOneGame();
  } else if (topicId === "word-match") {
    if (!wordMatchSession || wordMatchSession.exercise.id !== requestedWordMatchExerciseId) {
      startWordMatchGame(requestedWordMatchExerciseId);
    } else {
      renderWordMatchGame();
    }
  } else if (!topicId || topicId === "home") {
    renderHome();
  } else {
    const topic = getTopic(topicId);
    const lesson = getLesson(topic, lessonId);
    if (!topic) renderHome();
    else if (topic.id === "colors") {
      if (lessonId) history.replaceState(null, "", `${window.location.pathname}${window.location.search}#colors`);
      renderTopic(topic);
    } else if (!lessonId || !lesson) renderTopic(topic);
    else renderLesson(topic, lesson);
  }
  app.focus({ preventScroll: true });
  window.scrollTo({ top: 0, behavior: "smooth" });
  trackScreen();
}

// Install on phone: Android/Chrome gives an install prompt we can trigger;
// iPhone/iPad Safari needs Share → Add to Home Screen, so we show a hint.
let installPrompt = null;

function isInstalledApp() {
  return window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
}

function isAppleMobile() {
  return /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
}

function updateInstallSlot() {
  const slot = document.querySelector("#install-slot");
  if (!slot) return;
  if (isInstalledApp() || (!installPrompt && !isAppleMobile())) {
    slot.innerHTML = "";
    return;
  }
  slot.innerHTML = `
    <button class="button install-button" id="install-app" type="button">📲 Pasang di telefon</button>
    <p class="install-hint" id="install-hint" hidden>Tekan butang <strong>Kongsi</strong> <span aria-hidden="true">⬆️</span> di Safari, kemudian pilih <strong>Tambah ke Skrin Utama</strong>.</p>`;
  slot.querySelector("#install-app").addEventListener("click", async () => {
    if (installPrompt) {
      const prompt = installPrompt;
      installPrompt = null;
      prompt.prompt();
      await prompt.userChoice.catch(() => null);
      updateInstallSlot();
      return;
    }
    const hint = slot.querySelector("#install-hint");
    hint.hidden = !hint.hidden;
  });
}

function setupInstall() {
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    installPrompt = event;
    updateInstallSlot();
  });
  window.addEventListener("appinstalled", () => {
    installPrompt = null;
    updateInstallSlot();
    sendAnalytics({ path: "dipasang", title: "App dipasang", event: true });
  });
  if ("serviceWorker" in navigator && window.isSecureContext) {
    navigator.serviceWorker.register("sw.js").catch((error) => console.warn("Service worker", error));
  }
}

async function start() {
  try {
    const response = await fetch("assets/data/content.json");
    if (!response.ok) throw new Error("Content could not be loaded");
    content = await response.json();
    setupSoundToggle();
    setupInstall();
    window.addEventListener("hashchange", renderRoute);
    window.addEventListener("resize", drawWordMatchConnections);
    renderRoute();
  } catch (error) {
    app.innerHTML = `<div class="empty-state"><div class="empty-emoji" aria-hidden="true">🙈</div><h2>Alamak, belum dapat dibuka</h2><p>Minta ibu atau ayah cuba sekali lagi.</p><button class="button" type="button" onclick="location.reload()">↻ Cuba lagi</button></div>`;
    console.error(error);
  }
}

start();