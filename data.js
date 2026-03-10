/**
 * Golf Group — Data structures & defaults
 */

const GOLF_FORMATS = [
  { id: 'stroke-play', name: 'Stroke Play', type: 'singles', desc: 'Cumulative score, lowest wins.' },
  { id: 'stableford', name: 'Stableford', type: 'singles', desc: 'Points per hole: bogey 1, par 2, birdie 3, eagle 4. Highest total wins.' },
  { id: 'match-play', name: 'Match Play', type: 'singles', desc: 'Hole-by-hole, most holes won wins.' },
  { id: 'skins', name: 'Skins', type: 'singles', desc: 'Each hole is a skin. Lowest score wins hole; ties carry over.' },
  { id: 'foursomes', name: 'Foursomes (Alternate Shot)', type: 'doubles', desc: 'Teams of 2, one ball, alternate shots.' },
  { id: 'fourball', name: 'Four-Ball (Better Ball)', type: 'doubles', desc: 'Teams of 2, each plays own ball, best score counts.' },
  { id: 'scramble', name: 'Scramble', type: 'doubles', desc: 'All tee off, pick best shot, everyone plays from there.' },
  { id: 'shamble', name: 'Shamble', type: 'doubles', desc: 'Best drive chosen, then each plays own ball.' },
  { id: 'greensomes', name: 'Greensomes', type: 'doubles', desc: 'Both tee off, pick one ball, alternate shot rest of hole.' },
  { id: 'pinehurst', name: 'Pinehurst', type: 'doubles', desc: 'Switch balls after drive, pick best second shot, alternate.' },
  { id: 'best1of2', name: 'Best 1 of 2', type: 'doubles', desc: '2 players, best score per hole.' },
  { id: 'best2of4', name: 'Best 2 of 4', type: 'team', desc: '4 players, sum of 2 best balls per hole.' },
  { id: 'best3of4', name: 'Best 3 of 4', type: 'team', desc: '4 players, sum of 3 best balls per hole.' },
];

const STORAGE_KEY = 'golf-group-data';

const DEFAULT_DATA = {
  players: [
    { id: 'p1', name: 'Player One', handicap: 18 },
    { id: 'p2', name: 'Player Two', handicap: 22 },
    { id: 'p3', name: 'Player Three', handicap: 15 },
    { id: 'p4', name: 'Player Four', handicap: 28 },
  ],
  courses: [
    { id: 'c1', name: 'Sample Course A', holes: [1,7,13,3,9,15,5,11,17,2,8,14,4,10,16,6,12,18], tees: { white: { rating: 72.0, slope: 128 }, yellow: { rating: 70.5, slope: 122 }, black: { rating: 74.2, slope: 135 } } },
    { id: 'c2', name: 'Sample Course B', holes: [5,11,17,3,9,15,7,13,1,6,12,18,4,10,16,2,8,14], tees: { white: { rating: 71.0, slope: 125 }, yellow: { rating: 69.5, slope: 118 }, black: { rating: 73.0, slope: 132 } } },
  ],
  history: [],
  games: [],
  historyYearlyCompetition: [
    // { year: 2023, top3: [{ rank: 1, playerId: 'p1' }, { rank: 2, playerId: 'p2' }, { rank: 3, playerId: 'p3' }] }
  ],
  historyGolfWeekends: [
    { id: 'gw-2023', year: 2023, destination: 'Eindhoven', team1: "Fore-Skins", team2: "Tee's & Ace's", winningTeam: "Tee's & Ace's", recap: "A first ever Glands weekend, and what a memorable weekend it was. 8 players, 2 teams, battled it out. Thrilling from start to finish, it will forever be remembered for the Sunday Remontada, gifting the victory to the Tee's & Ace's.", winningPlayers: ['Vervoer', 'Darch', 'Thomas', 'Thib'] },
    { id: 'gw-2024', year: 2024, destination: 'Köln', team1: 'Bratwurst Blasters', team2: 'Weisbier Wizards', winningTeam: 'Weisbier Wizards', recap: "A German weekend, where the most important act had taken place before the competition had even started: the addition of a new member, Meert! 10 Players faced the harsh conditions, German landscapes and Dart-fields, with some succumbing to the traitorous car paths.", winningPlayers: ['Thomas', 'Neut', 'Deckx', 'Thib', 'Jack'] },
    { id: 'gw-2025', year: 2025, destination: 'Peniche', team1: 'Team Mvappé', team2: 'Team Sigma', winningTeam: 'Team Mvappé', recap: "A sunny, portuguese weekend was expected. The Golf Gods had planned otherwise. Reinforced by yet another team- and guest-member, the windy and rainy conditions demanded the best of 12 glands. However, a clear and well-deserved Sunday Sweep confirmed an overwhelming victory.", winningPlayers: ['Jon', 'Darch', 'Jack', 'Deckx', 'Meert', 'Vervoer'] },
  ],
  yearCompetition: {
    playingDays: [],
    pointsPerRanking: { 1: 50, 2: 40, 3: 35, 4: 30, 5: 25, 6: 20, 7: 15, 8: 10 },
    handicapImprovement: {}, // { playerId: points } - manual or future auto-calc
  },
  trainingPoints: {
    perRound: 2,
    officialBonus: 5,
  },
  trainingRounds: [],
};

function generateId(prefix = 'x') {
  return prefix + '-' + Date.now() + '-' + Math.random().toString(36).slice(2, 9);
}

function loadData() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      return mergeDefaults(parsed);
    }
  } catch (_) {}
  return JSON.parse(JSON.stringify(DEFAULT_DATA));
}

function mergeDefaults(data) {
  const d = JSON.parse(JSON.stringify(DEFAULT_DATA));
  if (data.players?.length) d.players = data.players;
  if (data.courses?.length) {
    const defaultTees = { white: { rating: 72, slope: 113 }, yellow: { rating: 70.5, slope: 113 }, black: { rating: 74, slope: 113 } };
    d.courses = data.courses.map(c => ({ ...c, tees: { ...defaultTees, ...(c.tees || {}) } }));
  }
  if (Array.isArray(data.history)) d.history = data.history;
  if (Array.isArray(data.games)) d.games = data.games;
  if (Array.isArray(data.historyYearlyCompetition)) d.historyYearlyCompetition = data.historyYearlyCompetition;
  if (Array.isArray(data.historyGolfWeekends)) d.historyGolfWeekends = data.historyGolfWeekends;
  if (data.yearCompetition) d.yearCompetition = { ...d.yearCompetition, ...data.yearCompetition };
  if (data.trainingPoints) d.trainingPoints = { ...d.trainingPoints, ...data.trainingPoints };
  if (Array.isArray(data.trainingRounds)) d.trainingRounds = data.trainingRounds;
  return d;
}

function saveData(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch (_) {
    return false;
  }
}
