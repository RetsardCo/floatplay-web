// Exact 20x16 cat, 24x11 crouch, cloud, and bird sprite matrices ported from floatplay/src/assets/sprites.rs

export const CAT_PALETTE: Record<string, string> = {
  G: '#FF9F43', // warm ginger coat
  D: '#D96B27', // deeper ginger tabby stripes
  C: '#FFF0D6', // cream belly / paws / muzzle / tail tip
  P: '#FF8FAB', // pink inner ear & nose
  M: '#2CE5C5', // signature FloatPlay Mint-Teal scarf
  T: '#18B59B', // deeper teal scarf fold
  W: '#FFFFFF', // eye white / gleam
  K: '#101B24', // eye pupil
  Y: '#FFE066', // golden collar bell
  X: '#FF5F57', // bonk alert highlight
};

export const CAT_W = 20;
export const CAT_H = 16;

export const CAT_IDLE = [
  '........DG....DG....',
  '........DPG..DPG....',
  '........GGGGGGGG....',
  '.......GDDGGGGDGG...',
  '.......GGGGGGWKGG...',
  '.......GGGGGCWKCG...',
  '.CC.....GGGGCCCP....',
  '.G.....TMMMMMTM.....',
  '.DG...TGGMMYMM......',
  '..G...GGGGGGGG......',
  '..GGGGGGGCCCGG......',
  '...GGGGGGCCCGG......',
  '....GGGGGGGG........',
  '....GG....GG........',
  '....CC....CC........',
  '....................',
];

export const CAT_BLINK = [
  '........DG....DG....',
  '........DPG..DPG....',
  '........GGGGGGGG....',
  '.......GDDGGGGDGG...',
  '.......GGGGGGGGGG...',
  '.......GGGGCKKCCG...',
  '.CC.....GGGGCCCP....',
  '.G.....TMMMMMTM.....',
  '.DG...TGGMMYMM......',
  '..G...GGGGGGGG......',
  '..GGGGGGGCCCGG......',
  '...GGGGGGCCCGG......',
  '....GGGGGGGG........',
  '....GG....GG........',
  '....CC....CC........',
  '....................',
];

export const CAT_RUN_1 = [
  '........DG....DG....',
  '........DPG..DPG....',
  '........GGGGGGGG....',
  '.......GDDGGGGDGG...',
  '.......GGGGGGWKGG...',
  '.......GGGGGCWKCG...',
  'CC......GGGGCCCP....',
  '.GG..TTTMMMMMTM.....',
  '..G.TTGGGMMYMM......',
  '..GGGGGGGGGGGG......',
  '...GGGGGGCCCGG......',
  '....GGGGGCCCGG......',
  '.....GGGGG.GG.......',
  '...GG.......GG......',
  '...CC........CC.....',
  '....................',
];

export const CAT_RUN_2 = [
  '........DG....DG....',
  '........DPG..DPG....',
  '........GGGGGGGG....',
  '.......GDDGGGGDGG...',
  '.......GGGGGGWKGG...',
  '.......GGGGGCWKCG...',
  '.CC.....GGGGCCCP....',
  '.GG.TTTTMMMMMTM.....',
  '..G...GGGMMYMM......',
  '..GGGGGGGGGGGG......',
  '...GGGGGGCCCGG......',
  '....GGGGGCCCGG......',
  '.....GGGGG.GG.......',
  '......GG..GG........',
  '......CC..CC........',
  '....................',
];

export const CAT_JUMP = [
  '........DG....DG....',
  '........DPG..DPG....',
  '........GGGGGGGG....',
  '.......GDDGGGGDGG...',
  '.......GGGGGGWKGG...',
  '.......GGGGGCWKCG...',
  '........GGGGCCCP....',
  'CC..TTTTMMMMMTM.....',
  '.GG..TTGGMMYMM......',
  '..GGGGGGGGGGGG......',
  '...GGGGGGCCCGG......',
  '....GGGGGGGG........',
  '...GG......GG.......',
  '..CC........CC......',
  '....................',
  '....................',
];

export const CAT_BONK = [
  '..C.....DG....DG....',
  '.CG.....DPG..DPG....',
  '.DG.....GGGGGGGG....',
  '.GG....GDDGGGGDGG...',
  '.G.....GGGGGGWXWG...',
  '.G.....GGGGGCWXWG...',
  '..G.....GGGGCCCP....',
  '..GG...TMMMMMTM.....',
  '...G..TGGMMYMM......',
  '...GGGGGGGGGGG......',
  '....GGGGGCCCGG......',
  '....GGGGGGGG........',
  '....GG....GG........',
  '....CC....CC........',
  '....................',
  '....................',
];

export const DUCK_W = 24;
export const DUCK_H = 11;

export const CAT_DUCK_1 = [
  '............DG....DG....',
  '............DPG..DPG....',
  'CC.........GGGGGGGGGG...',
  '.GGG..TTTTTMMMMGGWKGG...',
  '..GGGGGGTTTMMMYGCWKCP...',
  '...GGGGGGGGGGGCCCCC.....',
  '....GGGGGGGGCCCGG.......',
  '.....GGG........GG......',
  '...GG............CC.....',
  '...CC...................',
  '........................',
];

export const CAT_DUCK_2 = [
  '............DG....DG....',
  '............DPG..DPG....',
  '.CC........GGGGGGGGGG...',
  '..GG.TTTTTTMMMMGGWKGG...',
  '..GGGGGGGGMMMYYGCWKCP...',
  '...GGGGGGGGGGGCCCCC.....',
  '....GGGGGGGGCCCGG.......',
  '.....GGG.......GG.......',
  '......GG.......CC.......',
  '......CC................',
  '........................',
];

export const CLOUD_PALETTE: Record<number, string> = {
  1: '#1F263B',
  2: '#262F47',
};
export const CLOUD_W = 16;
export const CLOUD_H = 5;
export const CLOUD_SPRITE = [
  [0, 0, 0, 0, 0, 2, 2, 2, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 2, 2, 2, 2, 2, 2, 2, 2, 0, 0, 0, 0, 0],
  [0, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1, 0, 0, 0],
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0],
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
];

export const BIRD_PALETTE: Record<number, string> = {
  1: '#4A5678',
  2: '#9BACDA',
  3: '#2CE5C5',
  4: '#FFB84D',
};
export const BIRD_W = 14;
export const BIRD_H = 9;
export const BIRD_FRAME_1 = [
  [0, 0, 2, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 0, 1, 1, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 1, 1, 1, 0, 0, 1, 1, 0, 0, 0, 0],
  [0, 4, 4, 1, 3, 1, 1, 1, 2, 1, 1, 0, 0, 0],
  [0, 0, 0, 1, 1, 1, 1, 1, 1, 2, 1, 2, 0, 0],
  [0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
];
export const BIRD_FRAME_2 = [
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 4, 4, 1, 3, 1, 1, 1, 1, 1, 0, 0, 0, 0],
  [0, 0, 0, 1, 1, 1, 1, 1, 2, 1, 1, 2, 0, 0],
  [0, 0, 0, 0, 0, 1, 2, 1, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 2, 1, 0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 2, 2, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
];
