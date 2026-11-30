// Here Is Your Bus — voice-first pickup coordination (browser call simulator)
// All spoken replies are generated from the active trip's data.
'use strict';
const $ = s => document.querySelector(s);
const LANGS = { en: ['en-IN', 'English'], hi: ['hi-IN', 'Hindi'], ml: ['ml-IN', 'Malayalam'], kn: ['kn-IN', 'Kannada'], ta: ['ta-IN', 'Tamil'], te: ['te-IN', 'Telugu'], mr: ['mr-IN', 'Marathi'], bn: ['bn-IN', 'Bengali'] };

// ---------- spoken templates ----------
const T = {
  en: {
    confirm: (p) => `Hello ${p.name}. Your bus to ${p.dest} is expected at ${p.stop} at ${p.time}${p.diff}. Can you be there by then?`,
    dir: (p) => `Wait near ${p.landmark}, on ${p.side}.`,
    ready: (p) => `Confirmed. ${p.stop} at ${p.time}. Have a safe journey.`,
    onway: (p) => `Noted, you are on the way. The bus reaches ${p.stop} at ${p.time}.`,
    askMin: () => `How many minutes do you need to reach the stop?`,
    lateConfirm: (p) => `So you expect to reach ${p.stop} at ${p.t}. Is that right?`,
    lateAck: () => `I am asking the attendant now. I will call you back with the answer.`,
    clarify: () => `Sorry, I did not catch that. Are you ready, on the way, or running late?`,
    clarifyNum: (p) => `Did you say ${p.a} minutes or ${p.b}?`,
    callback: () => `I could not understand clearly. The attendant will call you back shortly.`,
    wait: (p) => `Good news. The bus will wait for you at ${p.stop} until ${p.t}. Please hurry.`,
    nowait: (p) => `Sorry, the bus cannot wait at ${p.stop}. The attendant will call you about another option.`,
    where: (p) => `Your bus to ${p.dest} is now expected at ${p.stop} at ${p.time}.`,
    stale: (p) => `The bus location was last updated ${p.n} minutes ago, so this time may change. I have asked the attendant for an update.`,
    missing: () => `I don't have the exact spot saved. I have asked the attendant to confirm it and will call you back.`,
    which: () => `I found more than one booking on this number. Please tell me your seat number or destination.`,
    gone: (p) => `The bus has already left ${p.stop}. The attendant will call you.`,
  },
  hi: {
    confirm: (p) => `नमस्ते ${p.name}. ${p.dest} जाने वाली आपकी बस ${p.stop} पर ${p.time} बजे पहुँचेगी. क्या आप तब तक वहाँ पहुँच जाएँगे?`,
    dir: (p) => `${p.landmark} के पास, ${p.side} पर रुकिए.`,
    ready: (p) => `पक्का. ${p.stop}, ${p.time} बजे. शुभ यात्रा.`,
    onway: (p) => `ठीक है, आप रास्ते में हैं. बस ${p.stop} पर ${p.time} बजे पहुँचेगी.`,
    askMin: () => `स्टॉप तक पहुँचने में आपको कितने मिनट लगेंगे?`,
    lateConfirm: (p) => `तो आप ${p.stop} पर ${p.t} बजे पहुँचेंगे. सही है?`,
    lateAck: () => `मैं अभी अटेंडेंट से पूछ रहा हूँ. जवाब के साथ आपको वापस कॉल करूँगा.`,
    clarify: () => `माफ़ कीजिए, समझ नहीं आया. आप तैयार हैं, रास्ते में हैं, या देर हो रही है?`,
    clarifyNum: (p) => `आपने ${p.a} मिनट कहा या ${p.b}?`,
    callback: () => `साफ़ समझ नहीं आया. अटेंडेंट आपको जल्द कॉल करेंगे.`,
    wait: (p) => `अच्छी खबर. बस ${p.stop} पर ${p.t} बजे तक आपका इंतज़ार करेगी.`,
    nowait: (p) => `माफ़ कीजिए, बस ${p.stop} पर रुक नहीं सकती. अटेंडेंट आपको कॉल करेंगे.`,
    where: (p) => `${p.dest} की आपकी बस अब ${p.stop} पर ${p.time} बजे पहुँचेगी.`,
    stale: (p) => `बस की लोकेशन ${p.n} मिनट पहले अपडेट हुई थी, समय बदल सकता है. मैंने अटेंडेंट से अपडेट माँगा है.`,
  },
  ml: {
    confirm: (p) => `നമസ്കാരം ${p.name}. ${p.dest} ബസ് ${p.time} ന് ${p.stop} എത്തും. അപ്പോഴേക്കും അവിടെ എത്താൻ പറ്റുമോ?`,
    dir: (p) => `${p.landmark} ന്റെ അടുത്ത്, ${p.side} നിൽക്കുക.`,
    ready: (p) => `ശരി, ഉറപ്പിച്ചു. ${p.stop}, ${p.time}. നല്ല യാത്ര.`,
    onway: (p) => `ശരി, നിങ്ങൾ വരുന്നുണ്ട്. ബസ് ${p.time} ന് ${p.stop} എത്തും.`,
    askMin: () => `സ്റ്റോപ്പിൽ എത്താൻ എത്ര മിനിറ്റ് വേണം?`,
    lateConfirm: (p) => `അപ്പോൾ നിങ്ങൾ ${p.t} ന് ${p.stop} എത്തും. ശരിയാണോ?`,
    lateAck: () => `ഞാൻ ഇപ്പോൾ അറ്റൻഡറോട് ചോദിക്കുന്നു. മറുപടിയുമായി തിരികെ വിളിക്കാം.`,
    clarify: () => `ക്ഷമിക്കണം, മനസ്സിലായില്ല. നിങ്ങൾ റെഡിയാണോ, വരുന്നുണ്ടോ, അതോ ലേറ്റ് ആണോ?`,
    clarifyNum: (p) => `${p.a} മിനിറ്റ് ആണോ ${p.b} ആണോ പറഞ്ഞത്?`,
    callback: () => `വ്യക്തമായി മനസ്സിലായില്ല. അറ്റൻഡർ ഉടൻ തിരികെ വിളിക്കും.`,
    wait: (p) => `ബസ് ${p.t} വരെ ${p.stop} ൽ കാത്തുനിൽക്കും. വേഗം വരൂ.`,
    nowait: (p) => `ക്ഷമിക്കണം, ബസിന് ${p.stop} ൽ കാത്തുനിൽക്കാൻ പറ്റില്ല. അറ്റൻഡർ വിളിക്കും.`,
    where: (p) => `നിങ്ങളുടെ ${p.dest} ബസ് ഇപ്പോൾ ${p.time} ന് ${p.stop} എത്തും.`,
    stale: (p) => `ബസിന്റെ ലൊക്കേഷൻ ${p.n} മിനിറ്റ് മുമ്പാണ് അപ്ഡേറ്റ് ചെയ്തത്. സമയം മാറാം. അറ്റൻഡറോട് അപ്ഡേറ്റ് ചോദിച്ചിട്ടുണ്ട്.`,
  },
  kn: {
    confirm: (p) => `ನಮಸ್ಕಾರ ${p.name}. ${p.dest} ಬಸ್ ${p.time} ಕ್ಕೆ ${p.stop} ತಲುಪುತ್ತದೆ. ಅಷ್ಟರೊಳಗೆ ನೀವು ಅಲ್ಲಿರುತ್ತೀರಾ?`,
    dir: (p) => `${p.landmark} ಹತ್ತಿರ, ${p.side} ನಿಲ್ಲಿ.`,
    ready: (p) => `ಸರಿ, ಖಚಿತವಾಯಿತು. ${p.stop}, ${p.time}. ಶುಭ ಪ್ರಯಾಣ.`,
    onway: (p) => `ಸರಿ, ನೀವು ಬರುತ್ತಿದ್ದೀರಿ. ಬಸ್ ${p.time} ಕ್ಕೆ ${p.stop} ತಲುಪುತ್ತದೆ.`,
    askMin: () => `ಸ್ಟಾಪ್ ತಲುಪಲು ಎಷ್ಟು ನಿಮಿಷ ಬೇಕು?`,
    lateConfirm: (p) => `ಅಂದರೆ ನೀವು ${p.t} ಕ್ಕೆ ${p.stop} ತಲುಪುತ್ತೀರಿ. ಸರಿಯೇ?`,
    lateAck: () => `ನಾನು ಈಗ ಅಟೆಂಡರ್ ಅವರನ್ನು ಕೇಳುತ್ತೇನೆ. ಉತ್ತರದೊಂದಿಗೆ ಮತ್ತೆ ಕರೆ ಮಾಡುತ್ತೇನೆ.`,
    clarify: () => `ಕ್ಷಮಿಸಿ, ಅರ್ಥವಾಗಲಿಲ್ಲ. ನೀವು ರೆಡಿ ಇದ್ದೀರಾ, ಬರುತ್ತಿದ್ದೀರಾ, ಅಥವಾ ತಡವಾಗುತ್ತಿದೆಯಾ?`,
    clarifyNum: (p) => `${p.a} ನಿಮಿಷ ಅಂದಿರಾ ಅಥವಾ ${p.b}?`,
    callback: () => `ಸ್ಪಷ್ಟವಾಗಿ ಅರ್ಥವಾಗಲಿಲ್ಲ. ಅಟೆಂಡರ್ ಶೀಘ್ರದಲ್ಲೇ ಕರೆ ಮಾಡುತ್ತಾರೆ.`,
    wait: (p) => `ಬಸ್ ${p.t} ವರೆಗೆ ${p.stop} ನಲ್ಲಿ ಕಾಯುತ್ತದೆ. ಬೇಗ ಬನ್ನಿ.`,
    nowait: (p) => `ಕ್ಷಮಿಸಿ, ಬಸ್ ${p.stop} ನಲ್ಲಿ ಕಾಯಲು ಸಾಧ್ಯವಿಲ್ಲ. ಅಟೆಂಡರ್ ಕರೆ ಮಾಡುತ್ತಾರೆ.`,
    where: (p) => `ನಿಮ್ಮ ${p.dest} ಬಸ್ ಈಗ ${p.time} ಕ್ಕೆ ${p.stop} ತಲುಪುತ್ತದೆ.`,
  },
  ta: {
    confirm: (p) => `வணக்கம் ${p.name}. ${p.dest} பேருந்து ${p.time} மணிக்கு ${p.stop} வரும். அதற்குள் அங்கே வர முடியுமா?`,
    dir: (p) => `${p.landmark} அருகில், ${p.side} நில்லுங்கள்.`,
    ready: (p) => `சரி, உறுதி செய்யப்பட்டது. ${p.stop}, ${p.time}. இனிய பயணம்.`,
    onway: (p) => `சரி, நீங்கள் வந்துகொண்டிருக்கிறீர்கள். பேருந்து ${p.time} மணிக்கு ${p.stop} வரும்.`,
    askMin: () => `நிறுத்தத்தை அடைய எத்தனை நிமிடம் வேண்டும்?`,
    lateConfirm: (p) => `அப்படியென்றால் நீங்கள் ${p.t} மணிக்கு ${p.stop} வருவீர்கள். சரியா?`,
    lateAck: () => `நான் இப்போது உதவியாளரிடம் கேட்கிறேன். பதிலுடன் திரும்ப அழைக்கிறேன்.`,
    clarify: () => `மன்னிக்கவும், புரியவில்லை. நீங்கள் தயாரா, வந்துகொண்டிருக்கிறீர்களா, அல்லது தாமதமா?`,
    clarifyNum: (p) => `${p.a} நிமிடமா அல்லது ${p.b} நிமிடமா?`,
    callback: () => `தெளிவாகப் புரியவில்லை. உதவியாளர் விரைவில் அழைப்பார்.`,
    wait: (p) => `பேருந்து ${p.t} வரை ${p.stop} இல் காத்திருக்கும். விரைவாக வாருங்கள்.`,
    nowait: (p) => `மன்னிக்கவும், பேருந்து ${p.stop} இல் காத்திருக்க முடியாது. உதவியாளர் அழைப்பார்.`,
    where: (p) => `உங்கள் ${p.dest} பேருந்து இப்போது ${p.time} மணிக்கு ${p.stop} வரும்.`,
  },
};
const say = (lang, key, p = {}) => (T[lang] && T[lang][key] ? T[lang][key] : T.en[key])(p);

// ---------- seed data ----------
function seed() {
  return {
    sim: 21 * 60, running: false, gpsLive: true, lastFix: 21 * 60,
    verified: {},
    routes: [{ id: 'R1', from: 'Bengaluru', to: 'Kozhikode', langs: ['ml', 'kn', 'ta', 'hi', 'en'], stops: [
      { name: 'Madiwala', aliases: ['madivala', 'madiwala', 'madi wala', 'mad wala', 'മടിവാള', 'അടിവാള', 'മടിവാല', 'ಮಡಿವಾಳ', 'ಮಡಿವಾಲ', 'மடிவாலா', 'மடிவாளா', 'मडीवाला', 'मदी वाला', 'मदीवाला', 'मडिवाला'], time: 21 * 60 + 40, landmark: 'the Indian Oil petrol pump', side: 'the Hosur Road side, facing Silk Board' },
      { name: 'Satellite Bus Stand', aliases: ['satellite', 'mysore road', 'സാറ്റലൈറ്റ്', 'ಸ್ಯಾಟಲೈಟ್'], time: 22 * 60 + 5, landmark: 'gate 2 of the bus stand', side: 'the Mysore Road side' },
      { name: 'Kengeri', aliases: ['kengeri', 'ಕೆಂಗೇರಿ', 'കെങ്കേരി'], time: 22 * 60 + 25, landmark: '', side: '' },
      { name: 'Mysuru', aliases: ['mysore', 'mysuru', 'ಮೈಸೂರು', 'മൈസൂർ'], time: 24 * 60 + 30, landmark: 'Hotel Southern Star', side: 'the Ring Road side' },
    ] }],
    trips: [{ id: 'T1', routeId: 'R1', date: 'Tonight', attendant: 'Suresh', status: 'running', delay: -20, stopDelay: {} }],
    active: 'T1',
    bookings: [
      { id: 'B1', tripId: 'T1', name: 'Anoop', phone: '+919000000014', seat: 14, stop: 'Madiwala', lang: 'ml', status: 'pending', attempts: 0 },
      { id: 'B2', tripId: 'T1', name: 'Kavya', phone: '+919000000009', seat: 9, stop: 'Madiwala', lang: 'kn', status: 'pending', attempts: 0 },
      { id: 'B3', tripId: 'T1', name: 'Priya', phone: '+919000000011', seat: 11, stop: 'Madiwala', lang: 'ta', status: 'pending', attempts: 0 },
      { id: 'B4', tripId: 'T1', name: 'Rahul', phone: '+919000000003', seat: 3, stop: 'Satellite Bus Stand', lang: 'hi', status: 'pending', attempts: 0 },
      { id: 'B5', tripId: 'T1', name: 'Meera', phone: '+919000000007', seat: 7, stop: 'Satellite Bus Stand', lang: 'en', status: 'pending', attempts: 0 },
      { id: 'B6', tripId: 'T1', name: 'Meera', phone: '+919000000007', seat: 8, stop: 'Kengeri', lang: 'en', status: 'pending', attempts: 0 },
      { id: 'B7', tripId: 'T1', name: 'Srinivas', phone: '+919000000020', seat: 20, stop: 'Kengeri', lang: 'te', status: 'pending', attempts: 0 },
    ],
    requests: [], incoming: [], log: [], seq: 100,
  };
}
let S;
// State lives on the Node server when present; on static hosting (e.g. Cloudflare Pages) it falls back to this browser.
let API = true;
const LS = 'hiyb-state';
const save = () => {
  const j = JSON.stringify(S);
  if (!API) { try { localStorage.setItem(LS, j); } catch (e) {} return Promise.resolve(); }
  return fetch('/api/state', { method: 'POST', body: j }).then(r => { if (!r.ok) throw 0; }).catch(() => { API = false; try { localStorage.setItem(LS, j); } catch (e) {} });
};
const uid = p => p + (++S.seq);
const fmt = m => { m = ((Math.round(m) % 1440) + 1440) % 1440; let h = Math.floor(m / 60), mm = m % 60, ap = h >= 12 ? 'PM' : 'AM'; h = h % 12 || 12; return `${h}:${String(mm).padStart(2, '0')} ${ap}`; };
const log = t => { S.log.unshift(`[${fmt(S.sim)}] ${t}`); S.log = S.log.slice(0, 200); };
const trip = (id = S.active) => S.trips.find(t => t.id === id);
const route = t => S.routes.find(r => r.id === (t || trip()).routeId);
const stopOf = (t, name) => route(t).stops.find(s => s.name === name);
const eta = (t, s) => s.time + (t.delay || 0) + ((t.stopDelay || {})[s.name] || 0);
const staleMin = () => Math.round(S.sim - S.lastFix);
const langOK = (r, l) => r.langs.includes(l) && S.verified[l] && S.verified[l].tts && S.verified[l].asr;

// ---------- text understanding ----------
const norm = s => (s || '').toLowerCase().replace(/[,.!?।]/g, ' ').replace(/\s+/g, ' ').trim();
const has = (s, arr) => arr.some(w => (/^[a-z ]+$/.test(w) ? new RegExp('(^|\\s)' + w + '(\\s|$)').test(s) : s.includes(w)));
const NUMW = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, twelve: 12, fifteen: 15, twenty: 20, 'twenty five': 25, thirty: 30, forty: 40, fifty: 50, sixty: 60,
  ek: 1, do: 2, teen: 3, char: 4, paanch: 5, panch: 5, das: 10, pandrah: 15, bees: 20, 'पाँच': 5, 'पांच': 5, 'दस': 10, 'पंद्रह': 15, 'बीस': 20,
  anju: 5, pathu: 10, padinanju: 15, padinanchu: 15, irupathu: 20, 'അഞ്ച്': 5, 'പത്ത്': 10, 'പതിനഞ്ച്': 15, 'ഇരുപത്': 20,
  aidu: 5, hattu: 10, hadinaidu: 15, ippattu: 20, 'ಐದು': 5, 'ಹತ್ತು': 10, 'ಹದಿನೈದು': 15, 'ಇಪ್ಪತ್ತು': 20,
  ainthu: 5, padhu: 10, pattu: 10, padhinainthu: 15, 'ஐந்து': 5, 'பத்து': 10, 'பதினைந்து': 15, 'இருபது': 20 };
function nums(s) {
  const out = [];
  (s.match(/\d+/g) || []).forEach(n => out.push(+n));
  Object.keys(NUMW).sort((a, b) => b.length - a.length).forEach(w => { if (has(s, [w])) out.push(NUMW[w]); });
  return [...new Set(out)];
}
const W = {
  yes: ['yes', 'yeah', 'ready', 'ok', 'okay', 'sure', 'correct', 'right', 'confirm', 'i am there', 'reached', 'haan', 'han', 'ha', 'ji', 'theek', 'sari', 'seri', 'shari', 'athe', 'aathe', 'howdu', 'aama', 'hoon', 'हाँ', 'हां', 'ठीक', 'सही', 'ശരി', 'അതെ', 'റെഡി', 'ഉണ്ട്', 'ಹೌದು', 'ಸರಿ', 'ರೆಡಿ', 'ஆமா', 'ஆம்', 'சரி', 'ரெடி'],
  no: ['no', 'nope', 'cant', "can't", 'cannot', 'nahi', 'nahin', 'illa', 'venda', 'beda', 'vendam', 'नहीं', 'ഇല്ല', 'വേണ്ട', 'ಇಲ್ಲ', 'ಬೇಡ', 'இல்லை', 'வேண்டாம்'],
  onway: ['on the way', 'coming', 'on my way', 'leaving now', 'varunnu', 'varunnund', 'varuva', 'varen', 'bartha', 'barthini', 'bartini', 'aa raha', 'aa rahi', 'nikal', 'रास्ते', 'आ रहा', 'आ रही', 'വരുന്നു', 'വരുന്നുണ്ട്', 'ಬರುತ್ತಿದ್ದೇನೆ', 'ಬರ್ತಿದ್ದೀನಿ', 'வருகிறேன்', 'வந்துட்டு', 'வரேன்'],
  late: ['late', 'minutes', 'minute', 'mins', 'min', 'traffic', 'stuck', 'more time', 'wait', 'venam', 'venum', 'beku', 'chahiye', 'der', 'ruko', 'thamasam', 'late aagum', 'देर', 'मिनट', 'रुको', 'ലേറ്റ്', 'മിനിറ്റ്', 'വേണം', 'ട്രാഫിക്', 'ನಿಮಿಷ', 'ಬೇಕು', 'ಲೇಟ್', 'நிமிடம்', 'வேணும்', 'லேட்', 'தாமதம்'],
  dir: ['where exactly', 'where should i', 'where do i stand', 'which side', 'stand', 'landmark', 'evide nikkanam', 'evide nilkkanam', 'nikkanam', 'ellide nillabeku', 'nillabeku', 'enga nikkanum', 'nikkanum', 'kahan khada', 'khada', 'kidhar', 'कहाँ खड़ा', 'खड़ा', 'എവിടെ നിൽക്കണം', 'നിൽക്കണം', 'ಎಲ್ಲಿ ನಿಲ್ಲ', 'ನಿಲ್ಲಬೇಕು', 'எங்கே நிற்க', 'நிற்க'],
  where: ['where is my bus', "where's my bus", 'where is the bus', 'bus evide', 'bus ellide', 'bus enga', 'bus kahan', 'bus kidhar', 'when will the bus', 'eta', 'ബസ് എവിടെ', 'ಬಸ್ ಎಲ್ಲಿ', 'பேருந்து எங்கே', 'बस कहाँ', 'बस कहां'],
  callback: ['call back', 'callback', 'attendant', 'call me'],
};
const LANGWORDS = { en: ['english', 'इंग्लिश', 'ഇംഗ്ലീഷ്', 'ಇಂಗ್ಲಿಷ್', 'ஆங்கிலம்'], hi: ['hindi', 'हिंदी', 'हिन्दी'], ml: ['malayalam', 'മലയാളം'], kn: ['kannada', 'ಕನ್ನಡ'], ta: ['tamil', 'தமிழ்'] };
function intent(s) {
  s = norm(s);
  if (!s) return { i: 'none' };
  for (const [l, ws] of Object.entries(LANGWORDS)) if (has(s, ws) && s.split(' ').length <= 4) return { i: 'lang', lang: l };
  const n = nums(s);
  if (has(s, W.where)) return { i: 'where' };
  if (has(s, W.dir)) return { i: 'dir' };
  if (has(s, W.callback)) return { i: 'callback' };
  if (has(s, W.late) || (n.length && !has(s, W.yes))) return { i: 'late', n };
  if (has(s, W.onway)) return { i: 'onway' };
  if (has(s, W.no)) return { i: 'no' };
  if (has(s, W.yes)) return { i: 'yes' };
  return { i: 'unknown' };
}

// ---------- speech ----------
// Works on desktop Chrome/Edge and mobile Chrome (Android) / Safari (iOS 14.5+).
const IS_MOBILE = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Mac/.test(navigator.platform));
let voices = [];
const loadVoices = () => (voices = speechSynthesis.getVoices());
if ('speechSynthesis' in window) { speechSynthesis.onvoiceschanged = loadVoices; loadVoices(); }
const voiceFor = l => { if (!voices.length) loadVoices(); const tag = LANGS[l][0].toLowerCase(); return voices.find(v => v.lang.replace('_', '-').toLowerCase() === tag) || voices.find(v => v.lang.toLowerCase().startsWith(l)); };
// voice status bar
let vbarTimer = null;
function vbar(text, err, sticky) {
  const b = $('#vbar'); if (!b) return;
  clearTimeout(vbarTimer); b.classList.remove('hide'); b.classList.toggle('err', !!err); $('#vtext').textContent = text;
  if (!sticky) vbarTimer = setTimeout(() => b.classList.add('hide'), err ? 6000 : 2500);
}
let speaking = false, keepAlive = null;
function speak(text, l = 'en') {
  return new Promise(res => {
    if (!('speechSynthesis' in window)) return res(false);
    const go = () => {
      const u = new SpeechSynthesisUtterance(text);
      u.lang = LANGS[l] ? LANGS[l][0] : 'en-IN';
      const v = voiceFor(l); if (v) u.voice = v;
      u.rate = 0.95;
      let done = false; const fin = ok => { if (done) return; done = true; speaking = false; clearInterval(keepAlive); $('#vbar').classList.add('hide'); res(ok); };
      u.onend = () => fin(true); u.onerror = () => fin(false);
      speaking = true; vbar('🔊 ' + text, false, true);
      speechSynthesis.speak(u);
      // Chrome desktop stops long utterances after ~15 s; nudge it. (Not on Android: pause() ends speech there.)
      clearInterval(keepAlive); if (!IS_MOBILE) keepAlive = setInterval(() => { if (speechSynthesis.speaking) { speechSynthesis.pause(); speechSynthesis.resume(); } }, 10000);
      setTimeout(() => fin(true), 4000 + text.length * 110); // safety net if onend never fires
    };
    // Chrome drops an utterance queued in the same tick as cancel(); give it a moment.
    if (speechSynthesis.speaking || speechSynthesis.pending) { speechSynthesis.cancel(); setTimeout(go, 120); } else go();
  });
}
function hush() { if ('speechSynthesis' in window) speechSynthesis.cancel(); speaking = false; }
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
let rec = null, recRole = null;
// Ask for mic permission once, with noise suppression / echo cancellation / AGC.
// The stream is released right away: on Android an open getUserMedia stream starves SpeechRecognition.
let micReady = false;
async function prepMic() {
  if (micReady) return true;
  if (!window.isSecureContext) { vbar('🔒 Microphone needs HTTPS (or localhost). See README → phones.', true); return false; }
  try {
    const st = await navigator.mediaDevices.getUserMedia({ audio: { noiseSuppression: true, echoCancellation: true, autoGainControl: true } });
    if (!IS_MOBILE) startMeter(st); else st.getTracks().forEach(t => t.stop());
    micReady = true; return true;
  } catch (e) { vbar('🎤 Microphone blocked — allow it in the browser site settings, or use the text box.', true); return false; }
}
// Live input level meter (desktop only) — visual feedback that the mic hears you.
let meterOn = false;
function startMeter(stream) {
  try {
    const ac = new (window.AudioContext || window.webkitAudioContext)(); const an = ac.createAnalyser(); an.fftSize = 512;
    ac.createMediaStreamSource(stream).connect(an); const buf = new Uint8Array(an.fftSize);
    const loop = () => { an.getByteTimeDomainData(buf); let m = 0; for (const x of buf) m = Math.max(m, Math.abs(x - 128)); const el = $('#lvl'); if (el) el.style.width = (meterOn ? Math.min(100, m * 1.6) : 0) + '%'; requestAnimationFrame(loop); };
    loop();
  } catch (e) {}
}
const SRERR = { 'not-allowed': '🎤 Microphone blocked — allow it in site settings.', 'service-not-allowed': '🎤 Speech recognition not allowed in this browser/mode.', network: '📶 Speech service unreachable — check internet.', 'language-not-supported': '🌐 This browser cannot recognise that language.', 'audio-capture': '🎤 No microphone found.' };
// Listen with natural pauses. Desktop: continuous mode, finish after 1.8 s of silence.
// Mobile: single-utterance mode (continuous mode duplicates results on Android).
function listen(lang, role) {
  return new Promise(async res => {
    if (!SR) { vbar('This browser has no speech recognition. Use Chrome, Edge or Safari — or type.', true); return res(null); }
    if (!(await prepMic())) return res(null);
    hush(); // barge-in: user speaking interrupts the agent
    stopListen();
    const r = new SR(); rec = r; recRole = role;
    r.lang = LANGS[lang] ? LANGS[lang][0] : lang; r.continuous = !IS_MOBILE; r.interimResults = true; r.maxAlternatives = 3;
    let finals = [], alts = [], interim = '', timer = null, done = false, err = null;
    const finish = () => {
      if (done) return; done = true; clearTimeout(timer); meterOn = false;
      try { r.stop(); } catch (e) {} micUI(role, false); if (rec === r) rec = null;
      const text = (finals.join(' ') + ' ' + interim).trim();
      if (err && SRERR[err]) vbar(SRERR[err], true); else if (!text) vbar(err === 'aborted' ? '⏹ Stopped' : '🤷 Didn\'t hear anything — tap the mic and try again.', !!err && err !== 'aborted'); else vbar('🗣 ' + text);
      res(err && err !== 'no-speech' ? null : { text, alts });
    };
    r.onstart = () => { meterOn = true; vbar(`🎙 Listening (${LANGS[lang] ? LANGS[lang][1] : lang})…`, false, true); };
    r.onresult = e => {
      interim = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const x = e.results[i];
        if (x.isFinal) { finals.push(x[0].transcript); for (let k = 1; k < x.length; k++) alts.push(x[k].transcript); } else interim += x[0].transcript;
      }
      vbar('🎙 ' + (finals.join(' ') + ' ' + interim).trim(), false, true);
      if (role === 'passenger') csHeard((finals.join(' ') + ' ' + interim).trim(), true);
      clearTimeout(timer); timer = setTimeout(finish, IS_MOBILE ? 2500 : 1800);
    };
    r.onerror = e => { err = e.error; if (e.error !== 'no-speech') finish(); };
    r.onend = () => finish();
    micUI(role, true);
    try { r.start(); } catch (e) { err = 'start'; micUI(role, false); vbar('🎤 Tap the mic to answer.', false); done = true; return res(null); }
    setTimeout(finish, 20000);
  });
}
function stopListen() { if (rec) { const r = rec; rec = null; try { r.abort(); } catch (e) {} } meterOn = false; document.querySelectorAll('.mic').forEach(m => m.classList.remove('live')); }
const micUI = (role, on) => { document.querySelectorAll(`.mic[data-role=${role}]`).forEach(m => m.classList.toggle('live', on)); if (role === 'passenger') csListening(on); };

function chat(role, who, text) {
  const c = $('#chat-' + role); const d = document.createElement('div');
  d.className = 'm ' + who; d.textContent = text; c.appendChild(d); c.scrollTop = c.scrollHeight;
}
async function agentSay(role, text, lang) { chat(role, 'a', '🤖 ' + text); await speak(text, lang); }

// ---------- OPERATOR ----------
let pend = null; // pending action awaiting confirmation / missing slots
const ALLSTOPS = () => S.routes.flatMap(r => r.stops.map(s => ({ r, s })));
function findStop(text, r) {
  const s = norm(text);
  const list = r ? r.stops.map(x => ({ r, s: x })) : ALLSTOPS();
  return (list.find(({ s: x }) => s.includes(x.name.toLowerCase()) || (x.aliases || []).some(a => s.includes(a.toLowerCase()))) || {}).s;
}
function parseTime(s) {
  const m = norm(s).replace(/p m/g, 'pm').replace(/a m/g, 'am').match(/(\d{1,2})(?:[:. ](\d{2}))?\s*(am|pm|baje)?/);
  if (!m) return null;
  let h = +m[1], mm = +(m[2] || 0); const ap = m[3];
  if (h > 23 || mm > 59) return null;
  if (ap === 'pm' && h < 12) h += 12;
  else if (ap === 'am') { if (h === 12) h = 0; if (h < 5) h += 24; }
  else if (!ap || ap === 'baje') { if (h >= 5 && h < 12) h += 12; else if (h < 5) h += 24; }
  return h * 60 + mm;
}
const cap = s => s.replace(/\b\w/g, c => c.toUpperCase()).trim();
const timeIn = s => { const m = norm(s).replace(/p m/g, 'pm').match(/(?:at |by |to )(\d{1,2}(?:[:. ]\d{2})?\s*(?:am|pm)?)/); return m ? parseTime(m[1]) : null; };

const ASK = { dest: 'Which destination is this trip going to?', stop: 'What is the first pickup point?', time: s => `What time is the pickup at ${s}?`, from: 'Where does the route start?', to: 'Where does the route end?', landmark: s => `What landmark should passengers wait near at ${s}?`, side: s => `Which side of the road at ${s}?` };
function readback(p) {
  switch (p.type) {
    case 'trip': return `Trip to ${p.dest} ${p.date}, pickup at ${p.stop} at ${fmt(p.time)}. Shall I save it?`;
    case 'route': return `New route from ${p.from} to ${p.to}. Shall I save it?`;
    case 'addstop': return `Add pickup ${p.stop} at ${fmt(p.time)}${p.landmark ? ', near ' + p.landmark : ''}${p.side ? ', on ' + p.side : ''}, to the ${route().to} route. Shall I save it?`;
    case 'change': return `Change ${p.stop} pickup to ${fmt(p.time)}. Confirm?`;
    case 'detail': return `${p.stop}: wait near ${p.landmark || '(unchanged)'}${p.side ? ', on ' + p.side : ''}. Confirm?`;
    case 'attendant': return `Assign ${p.name} as attendant for the ${route().to} trip. Confirm?`;
    case 'booking': return `Add ${p.name}, seat ${p.seat}, at ${p.stop}, language ${LANGS[p.lang][1]}. Confirm?`;
    case 'move': return `Move seat ${p.seat} to ${p.stop}. Confirm?`;
    case 'lang': return `${p.on ? 'Enable' : 'Disable'} ${LANGS[p.lang][1]} on the ${route().to} route. Confirm?`;
  }
}
function nextMissing(p) {
  const need = { trip: ['dest', 'stop', 'time'], route: ['from', 'to'], addstop: ['stop', 'time'] }[p.type] || [];
  return need.find(k => p[k] == null || p[k] === '');
}
function commit(p) {
  if (p.type === 'route') { const r = { id: uid('R'), from: cap(p.from), to: cap(p.to), langs: ['en', 'hi', 'ml', 'kn', 'ta'], stops: [] }; S.routes.push(r); log(`Route created: ${r.from} → ${r.to}`); return `Saved. Route ${r.from} to ${r.to} created. Say "create a trip to ${r.to}" to schedule it.`; }
  if (p.type === 'trip') {
    let r = S.routes.find(x => x.to.toLowerCase() === p.dest.toLowerCase());
    if (!r) { r = { id: uid('R'), from: 'Bengaluru', to: cap(p.dest), langs: ['en', 'hi', 'ml', 'kn', 'ta'], stops: [] }; S.routes.push(r); }
    let st = r.stops.find(x => x.name.toLowerCase() === p.stop.toLowerCase());
    if (!st) { st = { name: cap(p.stop), aliases: [p.stop.toLowerCase()], time: p.time, landmark: '', side: '' }; r.stops.push(st); } else st.time = p.time;
    r.stops.sort((a, b) => a.time - b.time);
    const t = { id: uid('T'), routeId: r.id, date: p.date, attendant: '', status: 'scheduled', delay: 0, stopDelay: {} };
    S.trips.push(t); S.active = t.id; log(`Trip created: ${r.from} → ${r.to}, ${p.date}`);
    return `Saved. Trip to ${r.to} ${p.date} with pickup at ${st.name} at ${fmt(st.time)}. ${st.landmark ? '' : 'No landmark saved for ' + st.name + ' yet — you can say "Landmark for ' + st.name + ' is ..."'}`;
  }
  if (p.type === 'addstop') { const r = route(); r.stops.push({ name: cap(p.stop), aliases: [p.stop.toLowerCase()], time: p.time, landmark: p.landmark || '', side: p.side || '' }); r.stops.sort((a, b) => a.time - b.time); log(`Stop added: ${cap(p.stop)}`); return `Saved. ${cap(p.stop)} added at ${fmt(p.time)}.`; }
  if (p.type === 'change') { const s = stopOf(trip(), p.stop); s.time = p.time; route().stops.sort((a, b) => a.time - b.time); log(`${p.stop} rescheduled to ${fmt(p.time)}`); return `Saved. ${p.stop} is now at ${fmt(p.time)}.`; }
  if (p.type === 'detail') { const s = stopOf(trip(), p.stop); if (p.landmark) s.landmark = p.landmark; if (p.side) s.side = p.side; log(`Directions updated: ${p.stop}`); return `Saved directions for ${p.stop}.`; }
  if (p.type === 'attendant') { trip().attendant = cap(p.name); log(`Attendant ${cap(p.name)} assigned`); return `Saved. ${cap(p.name)} is the attendant.`; }
  if (p.type === 'booking') { S.bookings.push({ id: uid('B'), tripId: S.active, name: cap(p.name), phone: p.phone || '', seat: p.seat, stop: p.stop, lang: p.lang, status: 'pending', attempts: 0 }); log(`Booking added: seat ${p.seat}`); return `Saved. Seat ${p.seat} booked.`; }
  if (p.type === 'move') { const b = S.bookings.find(x => x.tripId === S.active && x.seat === p.seat); b.stop = p.stop; log(`Seat ${p.seat} moved to ${p.stop}`); return `Saved. Seat ${p.seat} now boards at ${p.stop}.`; }
  if (p.type === 'lang') { const r = route(); r.langs = p.on ? [...new Set([...r.langs, p.lang])] : r.langs.filter(x => x !== p.lang); return `Saved. ${LANGS[p.lang][1]} ${p.on ? 'enabled' : 'disabled'} on this route.${p.on && !langOK(r, p.lang) ? ' Note: it still needs speech verification on the Languages tab before calls use it.' : ''}`; }
}
function sideOf(s) { const m = s.match(/(?:on )?(?:the )?([\w ]+? side[\w ,]*)/); return m ? m[1].trim() : ''; }
function landmarkOf(s) { const m = s.match(/(?:near|next to|opposite|in front of|landmark (?:for [\w ]+ )?is) (?:the )?([\w ]+?)(?:,| on | side|$)/); return m ? 'the ' + m[1].trim() : ''; }
function operatorReply(raw) {
  const s = norm(raw); const t = trip(); const r = t && route(t);
  // Pending confirmation / slot filling
  if (pend) {
    const miss = nextMissing(pend);
    if (miss) {
      if (miss === 'time') { const tm = parseTime(s); if (tm == null) return 'Sorry, what time? For example, 10 pm.'; pend.time = tm; }
      else pend[miss] = cap(raw.replace(/^(to|at|from|pickup at|it is|it's)\s+/i, '').replace(/[.?!]/g, ''));
      const m2 = nextMissing(pend); if (m2) return typeof ASK[m2] === 'function' ? ASK[m2](pend.stop) : ASK[m2];
      return readback(pend);
    }
    if (/\b(change|make it|actually|no,? )/.test(s) && (timeIn(s) != null || parseTime(s) != null) && pend.time != null) {
      const st = findStop(s); if (st && pend.type === 'trip') pend.stop = st.name;
      const tm = timeIn(s) ?? parseTime(s); pend.time = tm; return 'Corrected. ' + readback(pend);
    }
    if (has(s, ['yes', 'save', 'confirm', 'correct', 'ok', 'okay', 'haan', 'sure', 'go ahead'])) { const p = pend; pend = null; const out = commit(p); save(); render(); return out; }
    if (has(s, ['no', 'cancel', 'stop'])) { pend = null; return 'Cancelled. Nothing was saved.'; }
  }
  if (/create (a |new )*route/.test(s)) {
    const m = s.match(/from ([\w ]+?) to ([\w ]+)/) || [];
    pend = { type: 'route', from: m[1] ? cap(m[1]) : null, to: m[2] ? cap(m[2]) : (s.match(/route to ([\w ]+)/) || [])[1] };
    const miss = nextMissing(pend); return miss ? ASK[miss] : readback(pend);
  }
  if (/create (a |new )*trip|schedule (a )?trip/.test(s)) {
    const dest = (s.match(/trip to ([\w]+(?: [\w]+)??)(?= tonight| tomorrow| today| pickup| at|$)/) || [])[1];
    const date = /tomorrow/.test(s) ? 'Tomorrow' : 'Tonight';
    const sm = s.match(/pick ?up (?:point )?(?:is )?(?:at |from )?([a-z][a-z ]*?) at (\d)/);
    let stop = sm ? sm[1] : null; const known = findStop(s); if (known && (!stop || stop.includes(known.name.toLowerCase()) || (known.aliases || []).some(a => stop.includes(a)))) stop = known.name;
    const tm = sm ? parseTime(s.slice(s.indexOf(sm[0]) + sm[0].length - 1)) : null;
    pend = { type: 'trip', dest: dest ? cap(dest) : null, date, stop: stop ? cap(stop) : null, time: tm };
    const miss = nextMissing(pend); return miss ? (typeof ASK[miss] === 'function' ? ASK[miss](pend.stop) : ASK[miss]) : readback(pend);
  }
  if (!t) return 'There is no active trip. Say "create a trip to Kozhikode tonight".';
  if (/add (a )?(new )?(pick ?up|stop)/.test(s)) {
    const m = s.match(/(?:pick ?up|stop)(?: point)? (?:at )?([a-z][a-z ]*?)(?: at (\d)|$| near| on)/);
    pend = { type: 'addstop', stop: m ? cap(m[1]) : null, time: timeIn(s), landmark: landmarkOf(s), side: sideOf(s) };
    const miss = nextMissing(pend); return miss ? (typeof ASK[miss] === 'function' ? ASK[miss](pend.stop) : ASK[miss]) : readback(pend);
  }
  if (/landmark|side|wait near|directions/.test(s) && findStop(s, r)) {
    const st = findStop(s, r); pend = { type: 'detail', stop: st.name, landmark: landmarkOf(s), side: sideOf(s) }; return readback(pend);
  }
  if (/(change|move|reschedule|shift|make)/.test(s) && /seat (\d+)/.test(s)) {
    const seat = +s.match(/seat (\d+)/)[1]; const st = findStop(s.split(/ to /).pop(), r);
    if (!S.bookings.some(b => b.tripId === t.id && b.seat === seat)) return `I can't find seat ${seat} on this trip.`;
    if (!st) return `Which stop should seat ${seat} move to?`;
    pend = { type: 'move', seat, stop: st.name }; return readback(pend);
  }
  if (/(change|move|reschedule|shift|make)/.test(s) && findStop(s, r)) {
    const st = findStop(s, r); const tm = timeIn(s); if (tm == null) return `What time should ${st.name} be?`;
    pend = { type: 'change', stop: st.name, time: tm }; return readback(pend);
  }
  if (/assign|attendant is/.test(s)) { const m = s.match(/(?:assign (?:attendant )?|attendant is )([a-z]+)/); if (!m) return 'Which attendant?'; pend = { type: 'attendant', name: m[1] }; return readback(pend); }
  if (/add (a )?booking|book seat/.test(s)) {
    const name = (s.match(/(?:booking (?:for )?|for )([a-z]+)/) || [])[1]; const seat = +(s.match(/seat (\d+)/) || [])[1];
    const st = findStop(s, r); const lang = Object.keys(LANGWORDS).find(l => has(s, LANGWORDS[l])) || 'en';
    if (!name || !seat || !st) return 'Please say: add booking for NAME, seat NUMBER, at STOP, language LANGUAGE.';
    pend = { type: 'booking', name, seat, stop: st.name, lang }; return readback(pend);
  }
  if (/(enable|disable|turn on|turn off|add) [a-z]+ (language|on this route)/.test(s) || /(enable|disable) (malayalam|kannada|tamil|hindi|english|telugu|marathi|bengali)/.test(s)) {
    const l = Object.keys(LANGS).find(k => s.includes(LANGS[k][1].toLowerCase())); if (!l) return 'Which language?';
    pend = { type: 'lang', lang: l, on: !/disable|turn off/.test(s) }; return readback(pend);
  }
  if (/start (the )?trip/.test(s)) { t.status = 'running'; S.running = true; log('Trip started'); save(); render(); return `Trip to ${r.to} started. Bus simulation running. I will call passengers 30 minutes before each pickup.`; }
  if (/(who|which).*(not|n't|hasnt|haven't).*confirm|unconfirmed|pending/.test(s)) {
    const st = findStop(s, r); const list = S.bookings.filter(b => b.tripId === t.id && (!st || b.stop === st.name) && !['ready', 'on_the_way'].includes(b.status));
    if (!list.length) return `Everyone${st ? ' at ' + st.name : ''} has confirmed.`;
    return `${list.length} not confirmed${st ? ' at ' + st.name : ''}: ` + list.map(b => `seat ${b.seat} ${b.name}, ${b.status.replace(/_/g, ' ')}`).join('; ') + '.';
  }
  if (/next (pick ?up|stop)/.test(s)) {
    const nx = r.stops.find(x => eta(t, x) >= S.sim); if (!nx) return 'All pickups are done.';
    const c = S.bookings.filter(b => b.tripId === t.id && b.stop === nx.name);
    return `Next pickup is ${nx.name} at ${fmt(eta(t, nx))}, ${Math.round(eta(t, nx) - S.sim)} minutes away. ${c.length} passengers, ${c.filter(b => b.status === 'ready' || b.status === 'on_the_way').length} confirmed.`;
  }
  if (/review|list|read/.test(s) && /booking/.test(s)) {
    const bs = S.bookings.filter(b => b.tripId === t.id);
    return `${bs.length} bookings. ` + r.stops.map(x => { const c = bs.filter(b => b.stop === x.name); return c.length ? `${x.name}: seats ${c.map(b => b.seat).join(', ')}` : ''; }).filter(Boolean).join('. ') + '. To correct one, say "move seat 23 to Madiwala".';
  }
  if (/call (the )?(passengers|everyone)|start calls/.test(s)) { const n = callDue(true); if (S.incoming.length) setTimeout(startAutoDial, 2500); return n ? `Calling ${n} passengers now, one by one, in pickup order.` : S.incoming.length ? `Calling the ${S.incoming.length} queued passengers one by one.` : 'No passengers are due for a call right now.'; }
  if (/where.*bus|bus.*where|eta/.test(s)) return busStatus();
  return 'Sorry, I did not get that. You can create a route or trip, add a pickup, change a time, assign an attendant, ask who has not confirmed, or ask for the next pickup.';
}
async function operatorTurn(text) {
  chat('operator', 'u', '🗣 ' + text);
  const out = operatorReply(text);
  await agentSay('operator', out, 'en');
  if (!rec && view === 'operator' && !autoDial) { const r = await listen($('#op-lang').value.slice(0, 2), 'operator'); if (r && r.text) operatorTurn(r.text); } // talk back hands-free; silence ends it
}
function busStatus() { const t = trip(), r = route(t); const nx = r.stops.find(x => eta(t, x) >= S.sim); return nx ? `The bus is heading to ${nx.name}, due at ${fmt(eta(t, nx))}.` : 'The bus has passed all pickups.'; }

// ---------- CALLS (passenger) ----------
let call = null; // {b, lang, stage, fails, minutes, kind}
function pctx(b) {
  const t = trip(b.tripId), r = route(t), s = stopOf(t, b.stop);
  const e = eta(t, s), d = e - s.time;
  return { name: b.name, dest: r.to, stop: s.name, time: fmt(e), diff: d <= -5 ? `, ${-d} minutes early` : d >= 5 ? `, ${d} minutes late` : '', landmark: s.landmark, side: s.side, s, t, r, e };
}
function callDue(force) {
  let n = 0;
  S.bookings.forEach(b => {
    const t = trip(b.tripId); if (!t || t.status !== 'running') return;
    const e = eta(t, stopOf(t, b.stop));
    if (b.status === 'pending' && !b.called && (force ? e - S.sim <= 45 : e - S.sim <= 30) && e > S.sim) {
      b.called = true; S.incoming.push({ id: uid('C'), bookingId: b.id, kind: 'confirm' }); log(`📞 Calling seat ${b.seat} (${b.name}) in ${LANGS[b.lang][1]}`); n++;
    }
  });
  if (n) { save(); render(); }
  return n;
}
function addReq(b, type, text, extra = {}) {
  const q = { id: uid('Q'), bookingId: b.id, type, text, status: 'pending', at: S.sim, ...extra };
  S.requests.push(q); log('👷 Attendant: ' + text); save(); render();
  if (view === 'attendant') announceReq(q);
  return q;
}
async function cs(text) {
  chat('passenger', 'a', '🤖 ' + text);
  $('#csAgent').textContent = text; csSetState('🔊 Agent speaking… tap 🎤 to interrupt');
  await speak(text, call ? call.lang : 'en');
  if (call && !rec) csSetState('');
}
// ---------- CALL SCREEN (phone UI) ----------
let csTimerI = null, csStart = 0;
function csShow(mode, name, sub, from) {
  const el = $('#callScreen'); el.classList.remove('hide'); el.dataset.mode = mode;
  if (name != null) $('#csName').textContent = name; if (sub != null) $('#csSub').textContent = sub; if (from != null) $('#csFrom').textContent = from;
  if (mode === 'ringing') { $('#csAgent').textContent = '…'; $('#csYou').textContent = '—'; $('#csTimer').textContent = ''; csSetState('Incoming call'); clearInterval(csTimerI); }
  if (mode === 'incall') { csStart = Date.now(); clearInterval(csTimerI); csTimerI = setInterval(() => { const t = Math.floor((Date.now() - csStart) / 1000); $('#csTimer').textContent = `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; }, 500); }
}
function csHide() { $('#callScreen').classList.add('hide'); clearInterval(csTimerI); $('#csText').classList.add('hide'); }
function csSetState(t, talk) { const e = $('#csState'); e.textContent = t; e.classList.toggle('talk', !!talk); }
function csListening(on) { if (!call) return; if (on) { $('#csYou').textContent = '…'; csSetState('🎙 Your turn — speak now. Tap 🎤 when done.', true); } else csSetState(''); }
function csHeard(t) { $('#csYou').textContent = t || '—'; $('#csYou').classList.toggle('mut', !t); }
async function startCall(inc) {
  const b = S.bookings.find(x => x.id === inc.bookingId); S.incoming = S.incoming.filter(x => x.id !== inc.id);
  const p = pctx(b);
  call = { b, lang: b.lang, stage: 'confirm', fails: 0, kind: inc.kind };
  $('#callState').textContent = `On call · Seat ${b.seat} · ${b.name}`;
  csShow('incall', `${b.name} · Seat ${b.seat}`, `${b.stop} · ${LANGS[b.lang] ? LANGS[b.lang][1] : b.lang}`, inc.kind === 'callback' ? 'Here Is Your Bus · callback' : 'Here Is Your Bus · on call');
  if (!langOK(p.r, b.lang)) {
    call.lang = 'en'; call.stage = 'langchoice';
    $('#callLang').textContent = `${LANGS[b.lang][1]} unavailable → fallback`;
    await cs(`Hello ${b.name}. ${LANGS[b.lang][1]} is not available on this line yet. I can continue in English or Hindi, or the attendant can call you back. Please say English, Hindi, or call back.`);
    return turn();
  }
  $('#callLang').textContent = 'Language: ' + LANGS[call.lang][1];
  if (inc.kind === 'callback') { await cs(say(call.lang, inc.key, inc.p)); return endCall('Callback delivered'); }
  if (inc.kind === 'detailcb') { await cs(say(call.lang, 'dir', p)); return endCall('Directions callback delivered'); }
  await cs(say(call.lang, 'confirm', p));
  turn();
}
async function turn() {
  if (!call || rec) return;
  const r = await listen(call.lang, 'passenger');
  if (!call || !r) return; // aborted / mic error: wait for the user to tap the mic
  handle(r.text, r.alts);
}
async function handle(text, alts = []) {
  if (!call) return;
  chat('passenger', 'u', '🗣 ' + (text || '(silence / noise)')); csHeard(text || '(silence / noise)');
  const b = call.b, p = pctx(b), L = call.lang; const it = intent(text);
  if (call.stage === 'langchoice') {
    if (it.i === 'lang' && langOK(p.r, it.lang)) { call.lang = it.lang; call.stage = 'confirm'; $('#callLang').textContent = 'Language: ' + LANGS[call.lang][1]; await cs(say(call.lang, 'confirm', p)); return turn(); }
    if (it.i === 'lang') { await cs(`${LANGS[it.lang][1]} is not verified yet. Please say English, Hindi, or call back.`); return turn(); }
    b.status = 'attendant_callback'; addReq(b, 'callback', `Seat ${b.seat} (${b.name}) prefers ${LANGS[b.lang][1]}, which is unavailable. Please call back.`);
    await cs('Okay. The attendant will call you back shortly.'); return endCall('Fallback: attendant callback');
  }
  if (call.stage === 'identify') {
    const n = nums(norm(text)); const cands = call.cands;
    const m = cands.find(x => n.includes(x.seat)) || cands.find(x => norm(text).includes(pctx(x).dest.toLowerCase()) || norm(text).includes(x.stop.toLowerCase()));
    if (!m) return fail();
    call.b = m; call.stage = 'inbound'; return answerWhere();
  }
  if (it.i === 'lang' && LANGWORDS[it.lang]) { if (langOK(p.r, it.lang)) { call.lang = it.lang; $('#callLang').textContent = 'Language: ' + LANGS[call.lang][1]; await cs(say(call.lang, 'confirm', p)); } else await cs(`${LANGS[it.lang][1]} is not available. Continuing in ${LANGS[call.lang][1]}.`); return turn(); }
  if (call.stage === 'late_min' || call.stage === 'late_confirm') {
    if (call.stage === 'late_confirm' && it.i === 'yes') {
      b.status = 'late'; b.expectedAt = S.sim + call.minutes;
      addReq(b, 'late', `Seat ${b.seat} expects to reach ${b.stop} at ${fmt(b.expectedAt)}. The bus is due at ${p.time}. Can you wait?`);
      await cs(say(L, 'lateAck')); return endCall('Late request sent to attendant');
    }
    if (call.stage === 'late_confirm' && it.i === 'no') { call.stage = 'late_min'; await cs(say(L, 'askMin')); return turn(); }
  }
  switch (it.i) {
    case 'dir':
      if (!p.landmark || !p.side) { addReq(b, 'detail', `Seat ${b.seat} asked where to stand at ${b.stop}, but the ${!p.landmark ? 'landmark' : 'road side'} is missing. Please confirm it.`); await cs(say(L, 'missing')); }
      else await cs(say(L, 'dir', p) + ' ' + (call.stage === 'confirm' ? say(L, 'confirm', p).split(/[.?।]\s/).slice(-1)[0] : ''));
      return turn();
    case 'where': return answerWhere();
    case 'late': case 'no': {
      const n = (it.n || []).filter(x => x > 0 && x <= 90);
      const altN = [...new Set(alts.flatMap(a => nums(norm(a))).filter(x => x > 0 && x <= 90 && !n.includes(x)))];
      if (n.length > 1 || (n.length === 1 && altN.length)) { call.stage = 'late_min'; const a = n[0], c = n[1] ?? altN[0]; await cs(say(L, 'clarifyNum', { a, b: c })); return turn(); }
      if (!n.length) { if (call.stage === 'late_min') return fail(); call.stage = 'late_min'; await cs(say(L, 'askMin')); return turn(); }
      call.minutes = n[0]; call.stage = 'late_confirm';
      await cs(say(L, 'lateConfirm', { stop: b.stop, t: fmt(S.sim + n[0]) })); return turn();
    }
    case 'onway': b.status = 'on_the_way'; log(`✅ Seat ${b.seat}: on the way`); await cs(say(L, 'onway', p)); return endCall('On the way');
    case 'yes':
      if (call.stage === 'inbound') { await cs(say(L, 'ready', p)); return endCall('Inbound answered'); }
      b.status = 'ready'; log(`✅ Seat ${b.seat}: ready at ${b.stop}`); await cs(say(L, 'ready', p)); return endCall('Ready');
    case 'callback': b.status = 'attendant_callback'; addReq(b, 'callback', `Seat ${b.seat} asked for an attendant callback.`); await cs(say(L, 'callback')); return endCall('Callback requested');
    default: return fail();
  }
}
async function fail() {
  call.fails++;
  if (call.fails >= 2) {
    const b = call.b; b.status = 'attendant_callback';
    addReq(b, 'callback', `Could not understand seat ${b.seat} (${b.name}) after two tries. Pickup left UNCONFIRMED — please call back.`);
    await cs(say(call.lang, 'callback')); return endCall('Unclear twice → attendant callback');
  }
  await cs(call.stage === 'identify' ? say(call.lang, 'which') : say(call.lang, 'clarify')); return turn();
}
async function answerWhere() {
  const b = call.b, p = pctx(b), L = call.lang;
  if (p.e < S.sim - 2) { await cs(say(L, 'gone', p)); addReq(b, 'callback', `Seat ${b.seat} called but the bus already left ${b.stop}.`); return endCall('Bus already left'); }
  let msg = say(L, 'where', p) + (p.landmark && p.side ? ' ' + say(L, 'dir', p) : '');
  if (!S.gpsLive && staleMin() >= 5) { msg += ' ' + say(L, 'stale', { n: staleMin() }); addReq(b, 'location', `Bus location is ${staleMin()} minutes old. Seat ${b.seat} is asking — please send a location update.`); }
  await cs(msg);
  if (call.stage === 'inbound') return turn();
  return turn();
}
async function inbound() {
  const caller = paxBooking(); if (!caller) return;
  const matches = S.bookings.filter(b => b.phone === caller.phone && trip(b.tripId) && trip(b.tripId).status !== 'done');
  call = { b: matches[0], lang: caller.lang, stage: 'inbound', fails: 0, kind: 'inbound' };
  const r = route(trip(caller.tripId));
  if (!langOK(r, call.lang)) call.lang = 'en';
  $('#callState').textContent = `Inbound call from ${caller.phone}`;
  csShow('incall', 'Here Is Your Bus helpline', `Calling from ${caller.phone}`, 'You are calling'); $('#callLang').textContent = 'Language: ' + LANGS[call.lang][1];
  chat('passenger', 's', `Caller ID ${caller.phone} matched ${matches.length} booking(s)`);
  if (matches.length > 1) { call.stage = 'identify'; call.cands = matches; await cs(say(call.lang, 'which')); return turn(); }
  await cs(call.lang === 'en' ? 'Here Is Your Bus. How can I help?' : say(call.lang, 'where', pctx(call.b)));
  turn();
}
function endCall(why) {
  if (!call) return; log(`☎ Call ended (seat ${call.b.seat}): ${why}`); chat('passenger', 's', 'Call ended — ' + why);
  call = null; stopListen(); $('#callState').textContent = 'No active call'; $('#callLang').textContent = ''; save(); render();
  $('#callScreen').dataset.mode = 'ended'; clearInterval(csTimerI); csSetState('Call ended — ' + why);
  setTimeout(() => { if (!call && !ringing) csHide(); }, 2200);
  if (autoDial) setTimeout(dialNext, 2600);
}

// ---------- AUTO-DIALER: one call at a time, in pickup order ----------
let autoDial = false, ringing = null, ringTimer = null, ringTone = null;
const incEta = x => { const b = S.bookings.find(y => y.id === x.bookingId); const t = b && trip(b.tripId); return t ? eta(t, stopOf(t, b.stop)) : 1e9; };
// callbacks with a decision go first, then pickup calls by ETA
const callQueue = () => S.incoming.slice().sort((a, b) => (a.kind === 'confirm') - (b.kind === 'confirm') || incEta(a) - incEta(b));
function startAutoDial() { autoDial = true; render(); dialNext(); }
function stopAutoDial() { autoDial = false; stopRing(); render(); vbar('⏸ Auto-dial paused'); }
function dialNext() {
  if (!autoDial || call || ringing) return;
  const q = callQueue(); const now = Date.now();
  const inc = q.find(x => !x.notBefore || x.notBefore <= now) || (q.length ? null : undefined);
  if (inc === null) { setTimeout(dialNext, 1500); return; } // only retries left, waiting
  if (!inc) { vbar('✅ Call queue empty — all passengers called'); autoDial = false; render(); return; }
  const b = S.bookings.find(x => x.id === inc.bookingId);
  ringing = inc; if (view !== 'passenger') setView('passenger', true);
  $('#paxSel').value = b.id; render();
  chat('passenger', 's', `📞 Dialling seat ${b.seat} · ${b.name} · ${b.stop} · ${LANGS[b.lang] ? LANGS[b.lang][1] : b.lang}${inc.kind === 'callback' ? ' (callback with decision)' : ''}`);
  showRinging(inc);
}
// Ring until the user taps Answer or Decline (like a real phone).
function showRinging(inc) {
  const b = S.bookings.find(x => x.id === inc.bookingId); ringing = inc;
  csShow('ringing', `${b.name} · Seat ${b.seat}`, `${b.stop} · ${LANGS[b.lang] ? LANGS[b.lang][1] : b.lang}${inc.kind === 'callback' ? ' · callback with attendant decision' : inc.retry ? ' · 2nd attempt' : ''}`, 'Here Is Your Bus is calling…');
  playRing(); clearInterval(ringTimer); ringTimer = setInterval(playRing, 3000);
}
function answerRing(inc = ringing) { if (!inc) return; stopRing(); startCall(inc); }
function stopRing() { clearInterval(ringTimer); ringTimer = null; ringing = null; if (ringTone) { try { ringTone.stop(); } catch (e) {} ringTone = null; } }
function playRing() {
  try {
    const ac = window._ac || (window._ac = new (window.AudioContext || window.webkitAudioContext)());
    const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = 440; o.connect(g); g.connect(ac.destination);
    const t = ac.currentTime; g.gain.setValueAtTime(0, t);
    for (let i = 0; i < 2; i++) { g.gain.setValueAtTime(0.15, t + i * 1.2); g.gain.setValueAtTime(0, t + i * 1.2 + 0.8); }
    o.start(t); o.stop(t + 2.4); ringTone = o;
  } catch (e) {}
}
function noAnswer() {
  const wasRinging = ringing; stopRing(); csHide();
  const b = wasRinging ? S.bookings.find(y => y.id === wasRinging.bookingId) : paxBooking(); const inc = wasRinging || S.incoming.find(x => S.bookings.find(y => y.id === x.bookingId) === b); if (!inc) return vbar('No incoming call for this passenger. Press "Call passengers due" on the Operator tab.', true);
  S.incoming = S.incoming.filter(x => x !== inc); b.attempts = (b.attempts || 0) + 1;
  if (b.attempts < 2) { log(`📵 Seat ${b.seat} did not answer — will retry once`); chat('passenger', 's', `📵 No answer from seat ${b.seat} — retry queued`); S.incoming.push({ ...inc, id: uid('C'), retry: true, notBefore: Date.now() + 4000 }); }
  else { b.status = 'no_answer'; chat('passenger', 's', `📵 Seat ${b.seat} missed both calls — flagged to attendant`); addReq(b, 'noanswer', `Seat ${b.seat} (${b.name}) did not answer two calls. Please call them.`); }
  save(); render();
  if (autoDial) setTimeout(dialNext, 1800);
}

// ---------- ATTENDANT ----------
async function announceReq(q) {
  if (q._announced && Date.now() - q._announced < 4000) return; q._announced = Date.now();
  await agentSay('attendant', q.text, 'en');
  if (view !== 'attendant' || rec) return;
  const r = await listen('en', 'attendant'); if (r && r.text) attendantTurn(r.text); // hands-free reply
}
function attendantReply(raw) {
  const s = norm(raw), t = trip(), r = route(t);
  if (/bus is (at|near|crossing|passing)|location|we are at|reached/.test(s)) {
    S.lastFix = S.sim; S.gpsLive = true; const st = findStop(s, r);
    if (st) { t.delay = Math.round(S.sim - st.time); }
    S.requests.filter(q => q.type === 'location' && q.status === 'pending').forEach(q => q.status = 'resolved');
    log('📍 Location updated by attendant'); return `Location updated${st ? ': at ' + st.name + ', delay now ' + t.delay + ' minutes' : ''}.`;
  }
  const q = S.requests.find(x => x.status === 'pending');
  if (/landmark|side|wait near|stand/.test(s)) {
    const st = findStop(s, r) || (q && stopOf(t, S.bookings.find(b => b.id === q.bookingId).stop));
    if (!st) return 'Which stop is that for?';
    const lm = landmarkOf(s), sd = sideOf(s); if (lm) st.landmark = lm; if (sd) st.side = sd;
    S.requests.filter(x => x.type === 'detail' && x.status === 'pending').forEach(x => { x.status = 'resolved'; S.incoming.push({ id: uid('C'), bookingId: x.bookingId, kind: 'detailcb' }); });
    log(`Directions for ${st.name} confirmed by attendant`);
    return `Saved for ${st.name}: wait near ${st.landmark || '?'}, on ${st.side || '?'}. Calling the passenger back with directions.`;
  }
  if (!q) return 'There are no pending requests.';
  const b = S.bookings.find(x => x.id === q.bookingId);
  if (q.type === 'late') {
    const n = nums(s)[0]; const no = has(s, ['no', 'cant', "can't", 'cannot', 'not wait', 'leave', 'nahi', 'illa', 'beda']);
    const yes = has(s, ['yes', 'wait', 'okay', 'ok', 'sure', 'haan', 'sari', 'howdu', 'will wait']);
    if (!no && !yes) return `Sorry — should the bus wait for seat ${b.seat}? Say yes or no.`;
    const st = stopOf(trip(b.tripId), b.stop); const due = eta(trip(b.tripId), st);
    q.status = 'resolved';
    if (!no) {
      const until = n ? due + n : Math.max(b.expectedAt, due); q.decision = 'wait';
      trip(b.tripId).stopDelay[st.name] = (trip(b.tripId).stopDelay[st.name] || 0) + Math.max(0, until - due);
      S.incoming.push({ id: uid('C'), bookingId: b.id, kind: 'callback', key: 'wait', p: { stop: b.stop, t: fmt(until) } });
      log(`🕒 Attendant: wait for seat ${b.seat} until ${fmt(until)}`);
      return `Confirmed: the bus will wait at ${b.stop} for seat ${b.seat} until ${fmt(until)}. Calling the passenger back now.`;
    }
    q.decision = 'no-wait';
    S.incoming.push({ id: uid('C'), bookingId: b.id, kind: 'callback', key: 'nowait', p: { stop: b.stop } });
    log(`⛔ Attendant: cannot wait for seat ${b.seat}`);
    return `Confirmed: the bus will not wait for seat ${b.seat}. Calling the passenger back now.`;
  }
  if (/done|called|resolved|ok|okay|handled/.test(s)) { q.status = 'resolved'; return `Marked done: ${q.text}`; }
  return `Pending: ${q.text} Say "done" once handled.`;
}
async function attendantTurn(text) {
  chat('attendant', 'u', '🗣 ' + text); const out = attendantReply(text); save(); render();
  await agentSay('attendant', out, 'en');
  const nx = S.requests.find(x => x.status === 'pending'); if (nx) { nx._announced = 0; announceReq(nx); }
  else if (!rec && view === 'attendant') { const r = await listen('en', 'attendant'); if (r && r.text) attendantTurn(r.text); }
}

// ---------- SIM ----------
let simTimer = null;
function tick() {
  S.sim += 1;
  if (S.gpsLive) S.lastFix = S.sim;
  if (Math.random() < 0.15) { const t = trip(); if (t) t.delay += Math.random() < 0.6 ? 1 : -1; }
  callDue(false);
  render();
  if (S.sim % 5 === 0) save();
}
function toggleSim() { S.running = !S.running; clearInterval(simTimer); if (S.running) simTimer = setInterval(tick, 1500); render(); }

// ---------- CSV ----------
function importCSV(text) {
  const lines = text.trim().split(/\r?\n/); const head = lines.shift().toLowerCase().split(',').map(x => x.trim());
  let n = 0, bad = [];
  lines.forEach((ln, i) => {
    const c = ln.split(',').map(x => x.trim()); const o = {}; head.forEach((h, k) => o[h] = c[k]);
    const st = findStop(o.stop || '', route()); const lang = (o.language || 'en').slice(0, 2).toLowerCase();
    if (!st || !o.seat) { bad.push(i + 2); return; }
    S.bookings.push({ id: uid('B'), tripId: S.active, name: o.name, phone: o.phone, seat: +o.seat, stop: st.name, lang: LANGS[lang] ? lang : 'en', status: 'pending', attempts: 0 }); n++;
  });
  log(`CSV import: ${n} bookings${bad.length ? ', rows skipped: ' + bad.join(',') : ''}`); save(); render();
  agentSay('operator', `Imported ${n} bookings${bad.length ? `. ${bad.length} rows had an unknown stop and were skipped` : ''}. Say "review bookings" to hear them.`, 'en');
}

// ---------- RENDER ----------
let view = 'operator';
const paxBooking = () => S.bookings.find(b => b.id === $('#paxSel').value);
function render() {
  $('#clock').textContent = fmt(S.sim);
  $('#simBtn').textContent = S.running ? '⏸ Pause bus' : '▶ Run bus';
  $('#gpsBtn').textContent = S.gpsLive ? 'GPS: live' : `GPS: frozen (${staleMin()}m)`;
  const ts = $('#tripSel'); ts.innerHTML = S.trips.map(t => { const r = route(t); return `<option value="${t.id}" ${t.id === S.active ? 'selected' : ''}>${r.from} → ${r.to} · ${t.date} · ${t.status}</option>`; }).join('');
  const t = trip(), r = t && route(t);
  if (t) {
    $('#tripView').innerHTML = `<p class="mut">Attendant: <b>${t.attendant || '—'}</b> · Delay: ${t.delay} min · Languages: ${r.langs.map(l => LANGS[l][1] + (langOK(r, l) ? ' ✓' : ' (unverified)')).join(', ')}</p>
    <table><tr><th>Stop</th><th>Scheduled</th><th>ETA</th><th>Landmark</th><th>Road side</th></tr>${r.stops.map(s => `<tr><td>${s.name}</td><td>${fmt(s.time)}</td><td>${fmt(eta(t, s))}</td><td>${s.landmark || '<span class="tag no_answer">missing</span>'}</td><td>${s.side || '<span class="tag no_answer">missing</span>'}</td></tr>`).join('')}</table>`;
    const bs = S.bookings.filter(b => b.tripId === t.id);
    $('#bookView').innerHTML = `<table><tr><th>Seat</th><th>Name</th><th>Phone</th><th>Stop</th><th>Lang</th><th>Status</th></tr>${bs.map(b => `<tr><td>${b.seat}</td><td>${b.name}</td><td>${b.phone}</td><td>${b.stop}</td><td>${LANGS[b.lang] ? LANGS[b.lang][1] : b.lang}</td><td><span class="tag ${b.status}">${b.status.replace(/_/g, ' ')}${b.expectedAt ? ' · ' + fmt(b.expectedAt) : ''}</span></td></tr>`).join('')}</table>`;
    const next = r.stops.find(x => eta(t, x) >= S.sim);
    $('#busInfo').innerHTML = `${r.from} → ${r.to}<br>${next ? `Next: <b>${next.name}</b> at ${fmt(eta(t, next))}` : 'All pickups passed'}<br>Location fix: ${S.gpsLive ? 'live' : staleMin() + ' min old ⚠'}`;
    if (r.stops.length) {
      const a = r.stops[0].time + t.delay - 30, z = eta(t, r.stops[r.stops.length - 1]); const pos = s => 5 + 90 * Math.min(1, Math.max(0, (s - a) / Math.max(1, z - a)));
      $('#busBar').innerHTML = r.stops.map((s, i) => `<span class="st${i % 2 ? ' up' : ''}" style="left:${pos(eta(t, s))}%">${s.name}</span>`).join('') + `<span class="dot" style="left:calc(${pos(S.sim)}% - 14px)">🚌</span>`;
    }
  }
  const ps = $('#paxSel'), cur = ps.value;
  ps.innerHTML = S.bookings.map(b => { const ring = S.incoming.some(x => x.bookingId === b.id); return `<option value="${b.id}">${ring ? '🔔 ' : ''}Seat ${b.seat} · ${b.name} · ${b.stop} · ${LANGS[b.lang] ? LANGS[b.lang][1] : b.lang}</option>`; }).join('');
  if (cur && S.bookings.some(b => b.id === cur)) ps.value = cur;
  const pb = paxBooking(); const ring = pb && S.incoming.find(x => x.bookingId === pb.id);
  if (!call) { $('#callState').innerHTML = ring ? `🔔 Incoming call… <button class="btn p" id="answerBtn">Answer</button>` : 'No active call'; if (ring) $('#answerBtn').onclick = () => answerRing(ringing && ringing.bookingId === ring.bookingId ? ringing : ring); }
  const qv = $('#queueView'); if (qv) { const q = callQueue(); qv.innerHTML = `<div class="row" style="justify-content:space-between"><b>Call queue (${q.length})</b><button class="btn ${autoDial ? '' : 'p'}" id="autoBtn">${autoDial ? '⏸ Pause auto-dial' : '▶ Auto-dial one by one'}</button></div>` + (q.length ? '<ol style="margin:8px 0 0;padding-left:20px">' + q.map(x => { const b = S.bookings.find(y => y.id === x.bookingId); return `<li>${ringing && ringing.id === x.id ? '🔔 ' : ''}Seat ${b.seat} · ${b.name} · ${b.stop} · ${LANGS[b.lang] ? LANGS[b.lang][1] : b.lang}${x.kind === 'callback' ? ' · <b>callback</b>' : x.retry ? ' · retry' : ''}</li>`; }).join('') + '</ol>' : '<p class="mut" style="margin:6px 0 0">Empty. Press “Call passengers due” or run the bus — calls are queued 30 min before each pickup.</p>') + (call ? `<p class="mut" style="margin:6px 0 0">On call with seat ${call.b.seat}.</p>` : ''); $('#autoBtn').onclick = () => autoDial ? stopAutoDial() : startAutoDial(); }
  const pend = S.requests.filter(q => q.status === 'pending');
  $('#reqView').innerHTML = (pend.length ? pend.map(q => `<div class="m a" style="max-width:100%;margin-bottom:6px">⏳ ${q.text}</div>`).join('') : '<p class="mut">None pending.</p>') +
    S.requests.filter(q => q.status !== 'pending').slice(-5).map(q => `<div class="mut">✓ ${q.text}${q.decision ? ' → ' + q.decision : ''}</div>`).join('');
  document.querySelector('[data-v=attendant] .lb').textContent = `Attendant${pend.length ? ' (' + pend.length + ')' : ''}`;
  document.querySelector('[data-v=passenger] .lb').textContent = `Passenger${S.incoming.length ? ' 🔔' + S.incoming.length : ''}`;
  $('#log').innerHTML = S.log.map(x => `<div>${x}</div>`).join('');
  renderLangs();
}
function renderLangs() {
  const r = route(); if (!r) return;
  $('#langView').innerHTML = `<table><tr><th>Language</th><th>Spoken reply</th><th>Speech input</th><th>On route ${r.to}</th><th></th></tr>` + Object.entries(LANGS).map(([k, [tag, nm]]) => {
    const v = S.verified[k] || {}; return `<tr><td>${nm} <span class="mut">${tag}</span></td><td>${v.tts ? '✅' : v.tts === false ? '❌ no voice' : '—'}</td><td>${v.asr ? '✅ “' + v.heard + '”' : v.asr === false ? '❌' : '—'}</td>
    <td><input type="checkbox" data-rl="${k}" ${r.langs.includes(k) ? 'checked' : ''}> ${langOK(r, k) ? 'active' : r.langs.includes(k) ? 'needs verification' : ''}</td>
    <td><button class="btn" data-tts="${k}">Test voice</button> <button class="btn" data-asr="${k}">Test mic</button></td></tr>`;
  }).join('') + '</table>';
}
const SAMPLE = { en: 'Your bus reaches Madiwala at 9:40 PM.', hi: 'आपकी बस मडीवाला पर नौ बजकर चालीस मिनट पर पहुँचेगी.', ml: 'നിങ്ങളുടെ ബസ് ഒമ്പത് നാൽപ്പതിന് മടിവാള എത്തും.', kn: 'ನಿಮ್ಮ ಬಸ್ ಒಂಬತ್ತು ನಲವತ್ತಕ್ಕೆ ಮಡಿವಾಳ ತಲುಪುತ್ತದೆ.', ta: 'உங்கள் பேருந்து ஒன்பது நாற்பதுக்கு மடிவாலா வரும்.', te: 'మీ బస్సు తొమ్మిది నలభైకి మడివాలా చేరుతుంది.', mr: 'तुमची बस नऊ चाळीसला मडीवाळा येथे पोहोचेल.', bn: 'আপনার বাস নটা চল্লিশে মাডিওয়ালা পৌঁছাবে।' };

// ---------- wiring ----------
function setView(v, keepAudio) {
  if (!keepAudio) { stopListen(); hush(); }
  view = v; window.scrollTo(0, 0);
  document.querySelectorAll('.tabs button').forEach(b => b.classList.toggle('on', b.dataset.v === v));
  ['operator', 'passenger', 'attendant', 'langs'].forEach(x => $('#v-' + x).classList.toggle('hide', x !== v));
  if (v === 'attendant') { const q = S.requests.find(x => x.status === 'pending'); if (q) announceReq(q); }
}
document.addEventListener('click', async e => {
  const el = e.target.closest('button,input') || e.target;
  if (el.dataset.v) setView(el.dataset.v);
  if (el.dataset.tts) { const k = el.dataset.tts; const v = voiceFor(k); S.verified[k] = { ...(S.verified[k] || {}), tts: !!v }; if (v) await speak(SAMPLE[k], k); log(`Voice test ${LANGS[k][1]}: ${v ? v.name : 'no voice installed'}`); save(); render(); }
  if (el.dataset.asr) { const k = el.dataset.asr; vbar(`Say something in ${LANGS[k][1]} — e.g. the stop name and a time.`, false, true); const r = await listen(k, 'none'); const ok = !!(r && r.text); S.verified[k] = { ...(S.verified[k] || {}), asr: ok, heard: r && r.text }; log(`Mic test ${LANGS[k][1]}: ${ok ? '“' + r.text + '”' : 'nothing recognised'}`); save(); render(); }
  if (el.classList.contains('mic')) {
    const role = el.dataset.role;
    if (el.classList.contains('live')) { if (rec) { try { rec.stop(); } catch (e) {} } return; } // tap again = done speaking
    if (role === 'operator') { const r = await listen($('#op-lang').value.slice(0, 2), 'operator'); if (r && r.text) operatorTurn(r.text); }
    if (role === 'attendant') { const r = await listen('en', 'attendant'); if (r && r.text) attendantTurn(r.text); }
    if (role === 'passenger') { if (!call) return vbar('Answer an incoming call (🔔) or tap “Call helpline” first.', true); const r = await listen(call.lang, 'passenger'); if (r && call) handle(r.text, r.alts); }
  }
});
document.addEventListener('change', e => { if (e.target.dataset.rl) { const r = route(), k = e.target.dataset.rl; r.langs = e.target.checked ? [...new Set([...r.langs, k])] : r.langs.filter(x => x !== k); save(); render(); } });
$('#op-text').onkeydown = e => { if (e.key === 'Enter' && e.target.value) { const v = e.target.value; e.target.value = ''; hush(); stopListen(); operatorTurn(v); } };
$('#att-text').onkeydown = e => { if (e.key === 'Enter' && e.target.value) { const v = e.target.value; e.target.value = ''; hush(); stopListen(); attendantTurn(v); } };
$('#pax-text').onkeydown = e => { if (e.key === 'Enter' && call) { const v = e.target.value; e.target.value = ''; hush(); stopListen(); handle(v, []); } };
$('#tripSel').onchange = e => { S.active = e.target.value; save(); render(); };
$('#paxSel').onchange = () => render();
$('#simBtn').onclick = toggleSim;
$('#gpsBtn').onclick = () => { S.gpsLive = !S.gpsLive; log(S.gpsLive ? 'GPS live' : 'GPS frozen (simulating stale location)'); render(); };
$('#resetBtn').onclick = async () => { if (!confirm('Reset all demo data?')) return; try { localStorage.removeItem(LS); } catch (e) {} if (API) await fetch('/api/reset', { method: 'POST' }).catch(() => {}); location.reload(); };
$('#callDue').onclick = async () => { const n = callDue(true); await agentSay('operator', n ? `Calling ${n} passengers one by one, in pickup order.` : S.incoming.length ? `Calling the ${S.incoming.length} queued passengers one by one.` : 'No passengers are due for a call right now.', 'en'); if (S.incoming.length) startAutoDial(); };
$('#inboundBtn').onclick = () => { if (call) return; inbound(); };
$('#csAnswer').onclick = () => answerRing();
$('#csDecline').onclick = () => noAnswer();
$('#csHang').onclick = () => { hush(); if (call) endCall('Passenger hung up'); else csHide(); };
$('#csKbd').onclick = () => { const t = $('#csText'); t.classList.toggle('hide'); if (!t.classList.contains('hide')) { stopListen(); t.focus(); } };
$('#csText').onkeydown = e => { if (e.key === 'Enter' && call && e.target.value) { const v = e.target.value; e.target.value = ''; hush(); stopListen(); handle(v, []); } };
$('#hangBtn').onclick = () => { hush(); endCall('Passenger hung up'); };
$('#noAnsBtn').onclick = noAnswer;
$('#csv').onchange = e => { const f = e.target.files[0]; if (f) f.text().then(importCSV); };

// ---------- PWA ----------
if ('serviceWorker' in navigator) window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}));
let installEvt = null;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; $('#installBtn').style.display = 'inline-block'; });
$('#installBtn').onclick = async () => { if (!installEvt) return; installEvt.prompt(); await installEvt.userChoice; installEvt = null; $('#installBtn').style.display = 'none'; };
// Browsers only allow speech output after a user tap — unlock voice once per session.
function showUnlock() {
  if (sessionStorageGet('hiyb-unlocked')) return;
  $('#unlock').classList.remove('hide');
  if (!SR) $('#unlockMsg').textContent = 'Speech recognition is not available in this browser — you can still type. Best: Chrome or Edge (Android/desktop), Safari (iPhone).';
  else if (!window.isSecureContext) $('#unlockMsg').textContent = 'Open this app over HTTPS (or localhost) so the microphone can work.';
}
function sessionStorageGet(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }
$('#unlockBtn').onclick = async () => {
  try { sessionStorage.setItem('hiyb-unlocked', '1'); } catch (e) {}
  $('#unlock').classList.add('hide');
  loadVoices(); speak('Welcome to Here Is Your Bus. Tap the microphone and speak.', 'en');
  prepMic();
};

// Languages whose speech input + spoken replies were verified (Edge, 30 Nov 2026). Pre-mark them when this
// device has a matching voice; anything else must pass the Languages-tab test first.
const PREVERIFIED = ['en', 'hi', 'ml', 'kn', 'ta'];
function autoVerify() {
  if (!S) return; let ch = false;
  PREVERIFIED.forEach(l => { if (!S.verified[l] && voiceFor(l)) { S.verified[l] = { tts: true, asr: !!SR, heard: '(pre-verified)' }; ch = true; } });
  if (ch) { save(); render(); }
}
if ('speechSynthesis' in window) speechSynthesis.addEventListener('voiceschanged', autoVerify);

(async () => {
  showUnlock();
  try { const r = await fetch('/api/state', { cache: 'no-store' }); if (!r.ok || !(r.headers.get('content-type') || '').includes('json')) throw 0; S = await r.json(); }
  catch (e) { API = false; try { S = JSON.parse(localStorage.getItem(LS)); } catch (x) { S = null; } }
  if (!S) { S = seed(); log('Demo data loaded: Bengaluru → Kozhikode tonight'); save(); }
  // callbacks hold functions; rebuild after reload
  S.incoming = S.incoming || [];
  autoVerify();
  render();
})();
