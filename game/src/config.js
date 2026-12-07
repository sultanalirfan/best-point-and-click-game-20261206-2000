// DALANG — world data: rooms, items, NPCs, recipes, puzzles.
// One job only: the static facts of the night market. No logic lives here.

export const GAME_TITLE = 'DALANG';
export const GAME_SUBTITLE = '7 Painted Rooms, 9 Story Puzzles, 3 Endings';
export const VIEW_W = 1280;
export const VIEW_H = 720;
export const SCENE_H = 556; // painted scene; dialogue bar below it, inventory at the bottom

// The story, in one breath: on the last night of the Sekaten night market in Yogyakarta,
// the shadow puppet Arjuna steps out of the screen and steals the Voice of the Gamelan.
// Laras, apprentice to the old dalang Ki Sastro, must win it back before the final show.

export const ITEMS = {
  koin: { name: 'Koin Pasar', blurb: 'Five copper coins. Enough for one honest trade.', color: '#e8b64c' },
  lentera: { name: 'Lentera Kertas', blurb: 'A paper lantern, warm as a small sun. Lights dark rooms.', color: '#ffb347' },
  gula: { name: 'Gula Aren', blurb: 'Palm sugar, sticky and sweet. Mbok Darmi is out of it.', color: '#a0662c' },
  kopi: { name: 'Kopi Tubruk', blurb: 'Black coffee, thick as night. Ki Sastro drinks it by the pot.', color: '#3a2415' },
  kunci: { name: 'Kunci Gudang', blurb: 'A heavy iron key to the mask storeroom.', color: '#9aa5b1' },
  topeng: { name: 'Topeng Semar', blurb: 'The mask of Semar, the wise clown-god. Its shadow is unmistakable.', color: '#c94f32' },
  benang: { name: 'Benang Emas', blurb: 'Gold thread for stitching torn leather puppets.', color: '#ffd700' },
  arjuna: { name: 'Wayang Arjuna', blurb: 'The Arjuna puppet, torn at the shoulder. He stole the Voice.', color: '#7a5c2e' },
  arjunaFixed: { name: 'Arjuna Utuh', blurb: 'Arjuna, whole again, gold thread shining at his shoulder.', color: '#d4a017' },
  batik: { name: 'Kain Batik', blurb: 'A batik cloth: parang, kawung, mega mendung — a pattern with a missing beat.', color: '#2e5e8c' },
  melati: { name: 'Kembang Melati', blurb: 'Jasmine for the offering bowl. The river likes gifts.', color: '#f5f0e1' },
  surat: { name: 'Surat Dalang', blurb: "Ki Sastro's letter: the Voice answers only a true apology.", color: '#e8dcc0' },
  gong: { name: 'Gong Kecil', blurb: 'A small gong. It knows the four-note phrase by heart.', color: '#b8860b' },
  srikandi: { name: 'Wayang Srikandi', blurb: 'Srikandi, Arjuna’s match — the second voice of the final play.', color: '#8c2e5e' },
};

export const RECIPES = [
  { a: 'benang', b: 'arjuna', out: 'arjunaFixed', line: 'Gold thread, patient hands — Arjuna is whole again.' },
  { a: 'kopi', b: 'gula', out: 'kopi', line: 'Sweetened coffee. Mbok Darmi smiles for the first time tonight.' },
];

export const NPCS = {
  bagas: {
    name: 'Bagas', role: 'Penjual Lentera',
    look: 'short, round, striped shirt, a pole of paper lanterns over one shoulder',
    x: 980,
  },
  darmi: {
    name: 'Mbok Darmi', role: 'Warung Kopi',
    look: 'kebaya, wide hair bun, a coffee pot that never leaves her hand',
    x: 300,
  },
  sastro: {
    name: 'Ki Sastro', role: 'Dalang Tua',
    look: 'tall, peci cap, long robe, a voice like a low gong',
    x: 640,
  },
};

export const ROOMS = {
  market: {
    name: 'Pasar Malam Sekaten', focal: 'Banyan tree & ferris wheel',
    sky: ['#1b2350', '#4a2a6e', '#c65d3a'], ground: '#241a12',
    exits: { stage: 'Panggung Wayang', warung: 'Warung Mbok Darmi', river: 'Tepi Sungai', house: 'Rumah Dalang' },
  },
  stage: {
    name: 'Panggung Wayang', focal: 'The glowing wayang screen',
    sky: ['#120f2e', '#2c1a4e', '#7a3a4a'], ground: '#1c1410',
    exits: { market: 'Pasar Malam', balai: 'Balai Agung' },
  },
  warung: {
    name: 'Warung Mbok Darmi', focal: 'The steaming coffee pot',
    sky: ['#2a1a10', '#4a2c14', '#8a5a28'], ground: '#2a1c10',
    exits: { market: 'Pasar Malam' },
  },
  river: {
    name: 'Tepi Sungai Code', focal: 'The moon-road on the water',
    sky: ['#0e1a3a', '#1c3a5e', '#3a6a8c'], ground: '#101c26',
    exits: { market: 'Pasar Malam' },
  },
  house: {
    name: 'Rumah Dalang', focal: 'The batik loom by the window',
    sky: ['#241a2e', '#3a2a4a', '#6a4a5a'], ground: '#221610',
    exits: { market: 'Pasar Malam', store: 'Gudang Topeng' },
  },
  store: {
    name: 'Gudang Topeng', focal: 'The wall of a hundred masks',
    sky: ['#0c0a14', '#1a1226', '#2c1a2e'], ground: '#140f0c',
    exits: { house: 'Rumah Dalang' },
  },
  balai: {
    name: 'Balai Agung', focal: 'The great stage, lit for the final show',
    sky: ['#1a1030', '#3a1a50', '#a04a30'], ground: '#201410',
    exits: { stage: 'Panggung Wayang' },
  },
};

// Hotspots per room. kind: talk | take | goto | puzzle | use | examine | npc.
// `need` gates the hotspot until a flag is set; `hint` is the line when it is locked.
export const HOTSPOTS = {
  market: [
    { id: 'bagas', kind: 'talk', npc: 'bagas', x: 920, y: 300, w: 120, h: 170, label: 'Bagas, penjual lentera', verb: 'Talk to Bagas' },
    { id: 'darmi-stall', kind: 'talk', npc: 'darmi', x: 240, y: 300, w: 120, h: 170, label: 'Warung Mbok Darmi', verb: 'Talk to Mbok Darmi' },
    { id: 'to-stage', kind: 'goto', room: 'stage', x: 560, y: 240, w: 160, h: 220, label: 'Panggung wayang', verb: 'Go to the wayang stage' },
    { id: 'to-river', kind: 'goto', room: 'river', x: 90, y: 380, w: 110, h: 90, label: 'Jalan ke sungai', verb: 'Walk to the river' },
    { id: 'to-house', kind: 'goto', room: 'house', x: 1120, y: 330, w: 110, h: 140, label: 'Rumah Dalang', verb: 'Go to the dalang’s house' },
    { id: 'wheel', kind: 'examine', x: 640, y: 90, w: 220, h: 180, label: 'Kincir ria', verb: 'Look at the ferris wheel', line: 'The wheel turns slowly over the market, carrying the whole town’s lights.' },
  ],
  stage: [
    { id: 'sastro', kind: 'talk', npc: 'sastro', x: 580, y: 280, w: 120, h: 190, label: 'Ki Sastro', verb: 'Talk to Ki Sastro' },
    { id: 'screen', kind: 'puzzle', puzzle: 'gamelan', x: 180, y: 150, w: 300, h: 220, label: 'Layar wayang', verb: 'Play the gamelan phrase', need: 'metSastro' },
    { id: 'arjuna-torn', kind: 'take', item: 'arjuna', x: 860, y: 330, w: 130, h: 150, label: 'Wayang Arjuna robek', verb: 'Take the torn Arjuna' },
    { id: 'to-balai', kind: 'goto', room: 'balai', x: 1080, y: 260, w: 120, h: 200, label: 'Balai Agung', verb: 'Enter the great hall', need: 'canPerform', hint: 'The great hall stays shut until the puppets are whole and the gong is found.' },
    { id: 'to-market', kind: 'goto', room: 'market', x: 60, y: 380, w: 110, h: 90, label: 'Kembali ke pasar', verb: 'Back to the market' },
  ],
  warung: [
    { id: 'darmi', kind: 'talk', npc: 'darmi', x: 280, y: 280, w: 130, h: 190, label: 'Mbok Darmi', verb: 'Talk to Mbok Darmi' },
    { id: 'pot', kind: 'examine', x: 560, y: 300, w: 150, h: 130, label: 'Panci kopi', verb: 'Smell the coffee', line: 'Coffee thick as night, sweetened with palm sugar — when there is any.' },
    { id: 'to-market', kind: 'goto', room: 'market', x: 1050, y: 360, w: 120, h: 110, label: 'Kembali ke pasar', verb: 'Back to the market' },
  ],
  river: [
    { id: 'gula-spot', kind: 'take', item: 'gula', x: 220, y: 400, w: 120, h: 80, label: 'Gula aren jatuh', verb: 'Take the palm sugar' },
    { id: 'lanterns', kind: 'puzzle', puzzle: 'lantern', x: 560, y: 330, w: 360, h: 120, label: 'Lentera sungai', verb: 'Release the river lanterns', need: 'hasMelati', hint: 'The river takes only a gift first — a jasmine flower for the offering bowl.' },
    { id: 'melati-bush', kind: 'take', item: 'melati', x: 1020, y: 360, w: 110, h: 110, label: 'Semak melati', verb: 'Pick jasmine' },
    { id: 'to-market', kind: 'goto', room: 'market', x: 60, y: 380, w: 110, h: 90, label: 'Kembali ke pasar', verb: 'Back to the market' },
  ],
  house: [
    { id: 'sastro-home', kind: 'talk', npc: 'sastro', x: 620, y: 280, w: 120, h: 190, label: 'Ki Sastro', verb: 'Talk to Ki Sastro' },
    { id: 'loom', kind: 'puzzle', puzzle: 'batik', x: 220, y: 280, w: 220, h: 170, label: 'Alat tenun batik', verb: 'Finish the batik motif' },
    { id: 'batik-cloth', kind: 'take', item: 'batik', x: 900, y: 300, w: 150, h: 130, label: 'Kain batik', verb: 'Take the batik cloth', need: 'batikSolved' },
    { id: 'to-store', kind: 'goto', room: 'store', x: 1100, y: 280, w: 110, h: 170, label: 'Gudang topeng', verb: 'Unlock the mask storeroom', need: 'hasKunci', hint: 'Locked. The key hangs on Mbok Darmi’s wall — she trades it for sweet coffee.' },
    { id: 'to-market', kind: 'goto', room: 'market', x: 60, y: 380, w: 110, h: 90, label: 'Kembali ke pasar', verb: 'Back to the market' },
  ],
  store: [
    { id: 'masks', kind: 'puzzle', puzzle: 'mask', x: 420, y: 140, w: 440, h: 220, label: 'Dinding topeng', verb: 'Match the mask to its shadow', need: 'litStore', hint: 'Too dark to see the masks. A paper lantern would light this room.' },
    { id: 'chest', kind: 'take', item: 'benang', x: 180, y: 380, w: 140, h: 90, label: 'Peti benang', verb: 'Open the thread chest', need: 'maskSolved' },
    { id: 'topeng-shelf', kind: 'take', item: 'topeng', x: 980, y: 300, w: 130, h: 140, label: 'Topeng Semar', verb: 'Take the Semar mask', need: 'maskSolved' },
    { id: 'to-house', kind: 'goto', room: 'house', x: 60, y: 380, w: 110, h: 90, label: 'Kembali ke rumah', verb: 'Back to the house' },
  ],
  balai: [
    { id: 'grand-stage', kind: 'puzzle', puzzle: 'perform', x: 440, y: 120, w: 400, h: 260, label: 'Panggung agung', verb: 'Perform the final shadow play', need: 'canPerform' },
    { id: 'gong-stand', kind: 'take', item: 'gong', x: 150, y: 340, w: 120, h: 130, label: 'Gong kecil', verb: 'Take the small gong', need: 'gamelanSolved' },
    { id: 'srikandi-case', kind: 'take', item: 'srikandi', x: 1010, y: 340, w: 120, h: 130, label: 'Wayang Srikandi', verb: 'Take the Srikandi puppet', need: 'gamelanSolved' },
    { id: 'to-stage', kind: 'goto', room: 'stage', x: 60, y: 380, w: 110, h: 90, label: 'Kembali ke panggung', verb: 'Back to the stage' },
  ],
};

export const PUZZLE_NAMES = {
  trade: 'The Honest Trade', mask: 'The Mask and Its Shadow', gamelan: 'The Four-Note Phrase',
  lantern: 'The River Lanterns', batik: 'The Missing Motif', repair: 'Stitching Arjuna',
  perform: 'The Final Shadow Play',
};

export const ENDINGS = {
  best: { title: 'SUARA KEMBALI — The Voice Returns', rank: 'S', text: 'Laras apologises to the Voice, not as a master but as a friend. The gamelan sings again, Arjuna bows, and the whole market holds its breath — then cheers.' },
  mid: { title: 'SUARA DIBAGI — The Voice Shared', rank: 'A', text: 'The Voice agrees to return — but only on market nights, shared between puppet and people. Not everything is mended. Enough is.' },
  worst: { title: 'SUARA HILANG — The Voice Is Lost', rank: 'C', text: 'The Voice does not believe her. The screen stays dark, the gong stays silent, and the market goes home early.' },
};
