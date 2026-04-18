
const OPENAI_API_KEY = ''; // contoh: 'sk-xxxxxxxxxxxxxxxx'
const OPENAI_MODEL = 'gpt-3.5-turbo';

let curInput = '';    // Angka yang sedang diketik
let prevInput = '';    // Angka sebelum operator
let op = '';    // Operator aktif
let justCalc = false; // Flag: baru selesai tekan =

const calcPage = document.getElementById('calcPage');
const chatPage = document.getElementById('chatPage');
const dispResult = document.getElementById('displayResult');
const dispExpr = document.getElementById('displayExpr');
const chatMsgs = document.getElementById('chatMessages');
const chatInput = document.getElementById('chatInput');
const loadingRow = document.getElementById('loadingRow');

// ═════════════════════════════════════════════════════
//  NAVIGASI HALAMAN
// ═════════════════════════════════════════════════════

/** Buka halaman chat (kalkulator mundur, chat masuk dari kanan) */
function openChat() {
  calcPage.classList.add('slide-out');
  chatPage.classList.add('open');
  // Fokus ke input setelah transisi selesai
  setTimeout(() => chatInput.focus(), 380);
}

/** Kembali ke halaman kalkulator */
function closeChat() {
  chatPage.classList.remove('open');
  calcPage.classList.remove('slide-out');
}

// ═════════════════════════════════════════════════════
//  KALKULATOR — FUNGSI DISPLAY
// ═════════════════════════════════════════════════════

/**
 * Perbarui layar hasil, sesuaikan font size
 * @param {string|number} val
 */
function setDisplay(val) {
  dispResult.textContent = val;
  const len = String(val).length;
  dispResult.classList.remove('sm', 'xs');
  if (len > 12) dispResult.classList.add('xs');
  else if (len > 8) dispResult.classList.add('sm');
}

/**
 * Perbarui baris ekspresi kecil di atas
 * @param {string} text
 */
function setExpr(text) {
  dispExpr.textContent = text;
}

/**
 * Format angka untuk tampilan (koma sebagai desimal)
 * @param {number|string} v
 * @returns {string}
 */
function fmt(v) {
  if (v === 'Error') return 'Error';
  const n = parseFloat(v);
  if (isNaN(n)) return String(v);
  if (Math.abs(n) >= 1e15) return n.toExponential(4);
  return String(n).replace('.', ',');
}

// ═════════════════════════════════════════════════════
//  KALKULATOR — HANDLER TOMBOL
// ═════════════════════════════════════════════════════

/** Tekan angka 0–9 */
function calcNum(d) {
  if (justCalc) { curInput = ''; justCalc = false; }
  if (curInput.length >= 15) return;
  curInput += d;
  setDisplay(fmt(curInput));
}

/** Tekan koma/desimal */
function calcDot() {
  if (justCalc) { curInput = '0'; justCalc = false; }
  if (curInput.includes('.')) return;
  if (!curInput) curInput = '0';
  curInput += '.';
  setDisplay(curInput.replace('.', ','));
}

/** Tekan operator (+, −, ×, ÷) */
function calcOp(o) {
  if (!curInput && !prevInput) return;

  // Chaining: hitung dulu jika ada operasi sebelumnya
  if (curInput && prevInput && op) {
    const r = compute(parseFloat(prevInput), parseFloat(curInput), op);
    prevInput = String(r);
    setDisplay(fmt(prevInput));
    curInput = '';
  } else if (curInput) {
    prevInput = curInput;
    curInput = '';
  }

  op = o;
  justCalc = false;
  setExpr(`${fmt(prevInput)} ${o}`);
}

/** Tekan = */
function calcEquals() {
  if (!curInput || !prevInput || !op) return;

  const a = parseFloat(prevInput);
  const b = parseFloat(curInput);
  const r = compute(a, b, op);

  setExpr(`${fmt(a)} ${op} ${fmt(b)} =`);
  setDisplay(fmt(r));

  curInput = String(r);
  prevInput = '';
  op = '';
  justCalc = true;

  // Animasi flash tombol =
  const eq = document.getElementById('btnEq');
  eq.classList.add('flash');
  setTimeout(() => eq.classList.remove('flash'), 400);
}

/** Tekan % */
function calcPercent() {
  if (!curInput) return;
  const v = parseFloat(curInput) / 100;
  curInput = String(v);
  setDisplay(fmt(v));
}

/** Tekan ± (toggle tanda) */
function calcToggle() {
  if (!curInput || curInput === '0') return;
  curInput = String(parseFloat(curInput) * -1);
  setDisplay(fmt(curInput));
}

/** Tekan ⌫ (backspace) */
function calcBackspace() {
  if (justCalc) { calcClear(); return; }
  curInput = curInput.slice(0, -1);
  setDisplay(curInput ? fmt(curInput) : '0');
}

/** Tekan C (clear semua) */
function calcClear() {
  curInput = '';
  prevInput = '';
  op = '';
  justCalc = false;
  setDisplay('0');
  setExpr('');
}

// ─────────────────────────────────────────────────────
//  Kalkulasi inti
// ─────────────────────────────────────────────────────
/**
 * Lakukan operasi aritmetika
 * @param {number} a
 * @param {number} b
 * @param {string} operator
 * @returns {number|string}
 */
function compute(a, b, operator) {
  let res;
  switch (operator) {
    case '+': res = a + b; break;
    case '−': res = a - b; break;
    case '×': res = a * b; break;
    case '÷':
      if (b === 0) return 'Error';
      res = a / b;
      break;
    default: return b;
  }
  // Hilangkan floating point error kecil
  return Math.round(res * 1e10) / 1e10;
}

// ─────────────────────────────────────────────────────
//  Keyboard Fisik (di halaman kalkulator)
// ─────────────────────────────────────────────────────
document.addEventListener('keydown', (e) => {
  if (document.activeElement === chatInput) return;
  if (!chatPage.classList.contains('open')) {
    const k = e.key;
    if (k >= '0' && k <= '9') calcNum(k);
    else if (k === '+') calcOp('+');
    else if (k === '-') calcOp('−');
    else if (k === '*') calcOp('×');
    else if (k === '/') { e.preventDefault(); calcOp('÷'); }
    else if (k === 'Enter' || k === '=') calcEquals();
    else if (k === 'Backspace') calcBackspace();
    else if (k === 'Escape') calcClear();
    else if (k === '.' || k === ',') calcDot();
    else if (k === '%') calcPercent();
  }
});

// ═════════════════════════════════════════════════════
//  NLP — PARSER BAHASA INDONESIA
// ═════════════════════════════════════════════════════

/**
 * Pola kata operator dalam bahasa Indonesia
 */
const NLP_OPS = {
  '+': /tambah(?:kan)?|ditambah|plus|\+/i,
  '−': /kurang(?:i|kan)?|dikurang|dikurangi|minus|−|-/i,
  '×': /kali(?:kan)?|dikali|kali\s|perkalian|\*|×/i,
  '÷': /bagi(?:kan)?|dibagi|per\s|÷|\//i,
};

/** Kata-kata yang diabaikan sebelum parsing angka */
const STRIP = /berapa|hasil|hitung(?:kan)?|dari|adalah|sama\s*dengan|itu|coba|tolong|silakan|sebutkan|\?/gi;

/**
 * Coba parse ekspresi matematika sederhana dari teks
 * @param {string} text
 * @returns {{ expr:string, result:string }|null}
 */
function nlpSimple(text) {
  let s = text.replace(STRIP, '').trim();

  let foundOp = null;
  let foundSym = null;

  for (const [sym, rx] of Object.entries(NLP_OPS)) {
    if (rx.test(s)) { foundOp = rx; foundSym = sym; break; }
  }
  if (!foundOp) return null;

  const nums = s.match(/-?\d+([.,]\d+)?/g);
  if (!nums || nums.length < 2) return null;

  const a = parseFloat(nums[0].replace(',', '.'));
  const b = parseFloat(nums[1].replace(',', '.'));
  const r = compute(a, b, foundSym);

  if (r === 'Error') return { expr: `${a} ${foundSym} ${b}`, result: 'Error (bagi nol)' };
  return {
    expr: `${fmt(a)} ${foundSym} ${fmt(b)}`,
    result: fmt(r),
  };
}

/**
 * Coba selesaikan soal geometri sederhana
 * @param {string} text
 * @returns {string|null} - Teks jawaban atau null
 */
function nlpGeometry(text) {
  const t = text.toLowerCase();
  const nums = text.match(/-?\d+([.,]\d+)?/g);
  if (!nums) return null;
  const n = parseFloat(nums[0].replace(',', '.'));

  // Luas lingkaran
  if (/luas.*(lingkaran|circle)|lingkaran.*luas/i.test(t) && /jari.?jari|radius|r\s*=?\s*\d/i.test(t)) {
    const luas = Math.round(Math.PI * n * n * 1e6) / 1e6;
    return `🔵 Luas lingkaran dengan jari-jari **${n}**:\nL = π × r² = π × ${n}² ≈ **${fmt(luas)}**`;
  }

  // Keliling lingkaran
  if (/keliling.*(lingkaran|circle)/i.test(t)) {
    const k = Math.round(2 * Math.PI * n * 1e6) / 1e6;
    return `🔵 Keliling lingkaran dengan jari-jari **${n}**:\nK = 2 × π × r ≈ **${fmt(k)}**`;
  }

  // Luas persegi panjang
  if (/luas.*(persegi panjang|rectangle)/i.test(t) && nums.length >= 2) {
    const m = parseFloat(nums[1].replace(',', '.'));
    const l = n * m;
    return `📐 Luas persegi panjang **${n} × ${m}** = **${fmt(l)}**`;
  }

  // Luas persegi / bujur sangkar
  if (/luas.*(persegi\b|bujur sangkar)/i.test(t)) {
    const l = n * n;
    return `📐 Luas persegi dengan sisi **${n}** = **${fmt(l)}**`;
  }

  // Luas segitiga
  if (/luas.*segitiga/i.test(t) && nums.length >= 2) {
    const m = parseFloat(nums[1].replace(',', '.'));
    const l = 0.5 * n * m;
    return `📐 Luas segitiga alas **${n}**, tinggi **${m}** = **${fmt(l)}**`;
  }

  // Phytagoras
  if (/pythagoras|sisi miring|hipotenusa/i.test(t) && nums.length >= 2) {
    const m = parseFloat(nums[1].replace(',', '.'));
    const h = Math.round(Math.sqrt(n * n + m * m) * 1e6) / 1e6;
    return `📐 Sisi miring (Pythagoras) dengan **${n}** dan **${m}** = **${fmt(h)}**`;
  }

  return null;
}

/**
 * Coba selesaikan soal persen
 * @param {string} text
 * @returns {string|null}
 */
function nlpPercent(text) {
  const t = text.toLowerCase();
  const nums = text.match(/-?\d+([.,]\d+)?/g);
  if (!nums || nums.length < 2) return null;

  const a = parseFloat(nums[0].replace(',', '.'));
  const b = parseFloat(nums[1].replace(',', '.'));

  // "berapa X% dari Y"
  if (/(\d+)\s*%\s*(dari|of)/i.test(text)) {
    const res = Math.round((a / 100) * b * 1e8) / 1e8;
    return `📊 **${a}%** dari **${b}** = **${fmt(res)}**`;
  }

  // "X persen dari Y"
  if (/persen\s*(dari)?/i.test(t)) {
    const res = Math.round((a / 100) * b * 1e8) / 1e8;
    return `📊 **${a}%** dari **${b}** = **${fmt(res)}**`;
  }

  return null;
}

/**
 * Coba selesaikan soal cerita sederhana (kata kunci)
 * @param {string} text
 * @returns {string|null}
 */
function nlpStory(text) {
  const t = text.toLowerCase();
  const nums = text.match(/-?\d+([.,]\d+)?/g);
  if (!nums) return null;

  const values = nums.map(n => parseFloat(n.replace(',', '.')));
  let total;

  // Pola: "punya X … beli/tambah Y"
  if (/punya|memiliki/.test(t) && /beli|tambah|lagi|membeli|mendapat|menerima/.test(t) && values.length >= 2) {
    total = values[0] + values[1];
    return `🛒 Total: **${fmt(values[0])}** + **${fmt(values[1])}** = **${fmt(total)}**`;
  }

  // Pola: "ada X … dibagi Y orang"
  if (/dibagi|bagikan/.test(t) && /orang|anak|kelompok|bagian/.test(t) && values.length >= 2) {
    if (values[1] === 0) return 'Tidak bisa dibagi dengan nol!';
    total = Math.round((values[0] / values[1]) * 1e8) / 1e8;
    return `➗ **${fmt(values[0])}** ÷ **${fmt(values[1])}** = **${fmt(total)}** per orang`;
  }

  // Pola: "X kali perjalanan, setiap Y km"
  if (/perjalanan|km|kilometer|jarak/.test(t) && /kali|setiap|masing/.test(t) && values.length >= 2) {
    total = values[0] * values[1];
    return `🚗 Total jarak: **${fmt(values[0])}** × **${fmt(values[1])}** = **${fmt(total)} km**`;
  }

  return null;
}

// ═════════════════════════════════════════════════════
//  CHAT — KIRIM & PROSES PESAN
// ═════════════════════════════════════════════════════

/**
 * Proses dan kirim pesan dari input chat
 */
async function sendChat() {
  const text = chatInput.value.trim();
  if (!text) return;

  appendMsg(text, 'user');
  chatInput.value = '';

  showLoading(true);

  // ── Langkah 1: Coba persen ──────────────────────
  const pct = nlpPercent(text);
  if (pct) {
    await pause(500);
    showLoading(false);
    appendMsg(pct, 'ai', true);
    return;
  }

  // ── Langkah 2: Coba geometri ─────────────────────
  const geo = nlpGeometry(text);
  if (geo) {
    await pause(600);
    showLoading(false);
    appendMsg(geo, 'ai', true);
    return;
  }

  // ── Langkah 3: Coba soal cerita ──────────────────
  const story = nlpStory(text);
  if (story) {
    await pause(600);
    showLoading(false);
    appendMsg(story, 'ai', true);
    return;
  }

  // ── Langkah 4: Coba ekspresi sederhana (NLP) ─────
  const simple = nlpSimple(text);
  if (simple) {
    await pause(450);
    showLoading(false);
    const reply = `🔢 **${simple.expr} = ${simple.result}**`;
    appendMsg(reply, 'ai', true);
    // Sync dengan layar kalkulator
    setExpr(simple.expr + ' =');
    setDisplay(simple.result);
    return;
  }

  // ── Langkah 5: Kirim ke OpenAI API ───────────────
  if (OPENAI_API_KEY) {
    try {
      const aiReply = await callOpenAI(text);
      showLoading(false);
      appendMsg(aiReply, 'ai');
      return;
    } catch (err) {
      console.warn('[OpenAI]', err.message);
      // Lanjut ke fallback
    }
  }

  // ── Langkah 6: Fallback ───────────────────────────
  await pause(700);
  showLoading(false);
  appendMsg(buildFallback(text), 'ai');
}

// ─────────────────────────────────────────────────────
//  OPENAI API
// ─────────────────────────────────────────────────────
/**
 * Kirim pesan ke OpenAI Chat Completions
 * @param {string} msg - Pesan pengguna
 * @returns {Promise<string>}
 */
async function callOpenAI(msg) {
  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      model: OPENAI_MODEL,
      messages: [
        {
          role: 'system',
          content:
            'Kamu adalah asisten kalkulator cerdas berbahasa Indonesia. ' +
            'Jawab singkat dan ramah. Jika ada soal matematik, tampilkan langkah ' +
            'penyelesaian dan hasil akhirnya. Gunakan emoji yang sesuai.',
        },
        { role: 'user', content: msg },
      ],
      max_tokens: 400,
      temperature: 0.7,
    }),
  });

  if (!res.ok) {
    const e = await res.json().catch(() => ({}));
    throw new Error(e.error?.message || `HTTP ${res.status}`);
  }

  const data = await res.json();
  return data.choices?.[0]?.message?.content?.trim() ??
    'Maaf, tidak ada respons dari AI.';
}

// ─────────────────────────────────────────────────────
//  FALLBACK RESPONSES
// ─────────────────────────────────────────────────────
const FALLBACKS = [
  'Hmm, saya belum bisa memahami pertanyaan itu. Coba tulis seperti:\n"berapa 7 kali 8?" atau "luas lingkaran jari-jari 5" 😊',
  'Saya spesialis matematika! Untuk pertanyaan umum silakan aktifkan OpenAI API. Untuk hitung-hitungan, saya siap! 🧮',
  'Coba tulis ulang dengan angka ya, misalnya:\n"25 persen dari 400" atau "berapa 100 dibagi 4?" 🔢',
  'Pertanyaan menarik! Sayangnya saya butuh API AI untuk menjawab itu. Tapi untuk matematika, ketik saja! ✨',
];
let fbIdx = 0;

/**
 * Hasilkan pesan fallback kontekstual
 * @param {string} text
 * @returns {string}
 */
function buildFallback(text) {
  if (/^(halo|hai|hi|hei|hello|selamat)/i.test(text))
    return 'Halo! 👋 Saya Smart Assistant. Tanya soal matematika atau hitung apa saja!';
  if (/terima kasih|makasih|thanks/i.test(text))
    return 'Sama-sama! 😊 Ada yang bisa saya bantu lagi?';
  if (/kamu siapa|kamu apa|who are you/i.test(text))
    return 'Saya Smart Assistant, asisten kalkulator AI Anda! 🤖\nSaya bisa menghitung, menyelesaikan soal cerita, dan menjawab pertanyaan matematika.';

  const reply = FALLBACKS[fbIdx % FALLBACKS.length];
  fbIdx++;
  return reply;
}

// ═════════════════════════════════════════════════════
//  HELPER CHAT UI
// ═════════════════════════════════════════════════════

/**
 * Tambahkan bubble pesan ke chat
 * @param {string}  text   - Konten pesan
 * @param {string}  sender - 'user' | 'ai'
 * @param {boolean} bold   - Render markdown **bold** sederhana
 */
function appendMsg(text, sender, bold = false) {
  const wrap = document.createElement('div');
  wrap.className = `msg ${sender === 'ai' ? 'ai-msg' : 'usr-msg'}`;

  const ava = document.createElement('div');
  ava.className = `msg-avatar ${sender === 'ai' ? 'ai-ava' : 'usr-ava'}`;
  ava.textContent = sender === 'ai' ? '✦' : 'U';

  const bubble = document.createElement('div');
  bubble.className = `msg-bubble ${sender === 'ai' ? 'ai-bubble' : 'usr-bubble'}`;

  if (bold) {
    // Render **teks** menjadi <strong>
    bubble.innerHTML = text
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\n/g, '<br>');
  } else {
    bubble.textContent = text;
  }

  wrap.appendChild(ava);
  wrap.appendChild(bubble);
  chatMsgs.appendChild(wrap);
  scrollBottom();
}

/** Tampilkan / sembunyikan loading indicator */
function showLoading(show) {
  loadingRow.hidden = !show;
  if (show) scrollBottom();
}

/** Scroll chat ke bawah */
function scrollBottom() {
  requestAnimationFrame(() => {
    chatMsgs.scrollTop = chatMsgs.scrollHeight;
  });
}

/** Delay promise */
function pause(ms) {
  return new Promise(r => setTimeout(r, ms));
}

// ─────────────────────────────────────────────────────
//  INISIALISASI
// ─────────────────────────────────────────────────────
setDisplay('0');
