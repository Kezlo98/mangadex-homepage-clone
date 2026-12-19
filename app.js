/* ==========================================================================
   MangaDex Homepage Clone — Data & Interactive Logic
   ========================================================================== */

function escapeXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/**
 * Generates a crisp manga-volume-style SVG cover art as a data URI
 * so every cover renders reliably offline with zero broken links.
 */
function createCoverSvg({ title, jp, vol = '01', colors = ['#ff6740', '#1a1b26'], accent = '#ffd166', motif = 'circle' }) {
  const [c1, c2] = colors;
  const words = title.split(' ');
  const line1 = words.slice(0, 2).join(' ');
  const line2 = words.slice(2, 5).join(' ');
  const safeLine1 = escapeXml(line1.length > 18 ? line1.slice(0, 17) + '…' : line1);
  const safeLine2 = escapeXml(line2.length > 18 ? line2.slice(0, 17) + '…' : line2);
  const safeJp = escapeXml(jp || 'マンガ');

  let shapeSvg = `<circle cx="210" cy="150" r="105" fill="${accent}" fill-opacity="0.22" />
                  <circle cx="90" cy="270" r="78" fill="#ffffff" fill-opacity="0.08" />`;
  if (motif === 'slash') {
    shapeSvg = `<polygon points="0,240 280,90 280,175 0,325" fill="${accent}" fill-opacity="0.24" />
                <polygon points="0,310 280,190 280,235 0,355" fill="#ffffff" fill-opacity="0.1" />`;
  } else if (motif === 'diamond') {
    shapeSvg = `<rect x="85" y="95" width="135" height="135" transform="rotate(45 152 162)" fill="${accent}" fill-opacity="0.22" />
                <rect x="105" y="115" width="95" height="95" transform="rotate(45 152 162)" fill="none" stroke="#ffffff" stroke-opacity="0.25" stroke-width="2" />`;
  } else if (motif === 'sun') {
    shapeSvg = `<circle cx="140" cy="165" r="82" fill="${accent}" fill-opacity="0.32" />
                <line x1="0" y1="245" x2="280" y2="245" stroke="#ffffff" stroke-opacity="0.22" stroke-width="2" />`;
  }

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 400" width="280" height="400">
      <defs>
        <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${c1}" />
          <stop offset="100%" stop-color="${c2}" />
        </linearGradient>
        <linearGradient id="fade" x1="0%" y1="45%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#000000" stop-opacity="0" />
          <stop offset="100%" stop-color="#000000" stop-opacity="0.78" />
        </linearGradient>
      </defs>
      <rect width="280" height="400" fill="url(#bg)" />
      ${shapeSvg}
      <rect width="280" height="400" fill="url(#fade)" />
      <rect x="16" y="16" width="54" height="24" rx="4" fill="#000000" fill-opacity="0.48" />
      <text x="43" y="32" text-anchor="middle" fill="#ffffff" font-family="Inter, sans-serif" font-size="11" font-weight="700">VOL.${escapeXml(vol)}</text>
      <text x="260" y="42" text-anchor="end" fill="#ffffff" fill-opacity="0.72" font-family="sans-serif" font-size="14" font-weight="700" letter-spacing="2">${safeJp}</text>
      <text x="20" y="332" fill="#ffffff" font-family="Poppins, Inter, sans-serif" font-size="22" font-weight="800">${safeLine1}</text>
      <text x="20" y="360" fill="#ffffff" fill-opacity="0.9" font-family="Poppins, Inter, sans-serif" font-size="19" font-weight="700">${safeLine2}</text>
      <rect x="20" y="374" width="44" height="4" rx="2" fill="${accent}" />
    </svg>
  `.trim();

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

/* ==========================================================================
   Mock Catalog Data
   ========================================================================== */
const POPULAR_TITLES = [
  {
    id: 'kagurabachi-chronicles',
    title: 'Crimson Blade of the Seventh Dawn',
    author: 'Takeru Hayashi',
    rating: '9.14',
    follows: '148.2K',
    status: 'Ongoing',
    lang: 'JP',
    tags: ['ACTION', 'FANTASY', 'SUPERNATURAL', 'SHONEN', 'SWORDPLAY'],
    synopsis:
      'Young swordsmith Ren inherits six cursed katanas forged during the Eclipse War. When a shadowy syndicate steals the blades from his father’s workshop, Ren sets out across a neon-lit Edo metropolis with the seventh, unfinished blade to reclaim his family’s legacy.',
    cover: createCoverSvg({
      title: 'Crimson Blade Seventh Dawn',
      jp: '紅の刃',
      vol: '04',
      colors: ['#b91c1c', '#18181b'],
      accent: '#ff6740',
      motif: 'slash',
    }),
  },
  {
    id: 'atelier-starlight',
    title: 'Atelier of Starlight & Clockwork',
    author: 'Shirahama Aoi',
    rating: '9.32',
    follows: '212.6K',
    status: 'Ongoing',
    lang: 'JP',
    tags: ['FANTASY', 'ADVENTURE', 'MAGIC', 'SLICE OF LIFE', 'AWARD WINNING'],
    synopsis:
      'In a sky-bound archipelago where spells are drawn with liquid starlight, an apprentice watchmaker accidentally activates a forbidden celestial glyph—turning her mentor’s workshop into a drifting compass hunted by the Grand Observatory.',
    cover: createCoverSvg({
      title: 'Atelier of Starlight',
      jp: '星明りの工房',
      vol: '09',
      colors: ['#1d4ed8', '#0f172a'],
      accent: '#38bdf8',
      motif: 'diamond',
    }),
  },
  {
    id: 'subzero-courier',
    title: 'Subzero Express: Polar Mail Service',
    author: 'Minato Kurosawa',
    rating: '8.89',
    follows: '74.5K',
    status: 'Ongoing',
    lang: 'JP',
    tags: ['SCI-FI', 'DRAMA', 'SURVIVAL', 'SEINEN', 'MYSTERY'],
    synopsis:
      'Decades after the Great Freeze, humanity survives in isolated dome cities connected only by armored snow-trains. Rookie courier Haru delivers handwritten letters—and dangerous secrets—across the white wasteland.',
    cover: createCoverSvg({
      title: 'Subzero Express Polar Mail',
      jp: '氷点下特急',
      vol: '02',
      colors: ['#0f766e', '#111827'],
      accent: '#5eead4',
      motif: 'circle',
    }),
  },
  {
    id: 'midnight-ramen-alley',
    title: 'Midnight Ramen at Platform 9',
    author: 'Yuki Nishimura',
    rating: '9.05',
    follows: '96.1K',
    status: 'Ongoing',
    lang: 'JP',
    tags: ['COOKING', 'COMEDY', 'SLICE OF LIFE', 'ROMANCE'],
    synopsis:
      'Every night after the last train departs, a tiny ramen stall opens on an abandoned Tokyo platform. Office workers, insomniac artists, and runaway spirits gather for steaming bowls of shoyu broth and quiet second chances.',
    cover: createCoverSvg({
      title: 'Midnight Ramen Platform 9',
      jp: '真夜中ラーメン',
      vol: '06',
      colors: ['#d97706', '#271a0c'],
      accent: '#fde047',
      motif: 'sun',
    }),
  },
  {
    id: 'iron-valkyrie-protocol',
    title: 'Iron Valkyrie: Orbital Protocol',
    author: 'Kenji Watanabe',
    rating: '8.76',
    follows: '63.9K',
    status: 'Ongoing',
    lang: 'JP',
    tags: ['MECHA', 'ACTION', 'SCI-FI', 'MILITARY', 'SUGGESTIVE'],
    synopsis:
      'When rogue orbital elevators lock Earth beneath a debris shield, a disgraced test pilot and an autonomous frame AI must descend from low orbit to uncover who sabotaged the planetary treaty.',
    cover: createCoverSvg({
      title: 'Iron Valkyrie Protocol',
      jp: '鉄の戦乙女',
      vol: '03',
      colors: ['#6d28d9', '#111827'],
      accent: '#c084fc',
      motif: 'slash',
    }),
  },
  {
    id: 'emerald-apotheca',
    title: 'The Emerald Apothecary’s Ledger',
    author: 'Natsu Hyuga & Sato',
    rating: '9.21',
    follows: '185.4K',
    status: 'Ongoing',
    lang: 'JP',
    tags: ['HISTORICAL', 'MYSTERY', 'DRAMA', 'COMEDY'],
    synopsis:
      'A sharp-tongued herbalist with an obsession for rare poisons is drafted into the Imperial Court. Between courtly intrigue and bizarre illnesses, she solves mysteries one tincture at a time.',
    cover: createCoverSvg({
      title: 'Emerald Apothecary Ledger',
      jp: '薬屋の記録',
      vol: '11',
      colors: ['#15803d', '#0b1d13'],
      accent: '#86efac',
      motif: 'diamond',
    }),
  },
];

const LATEST_UPDATES = [
  { id: 'u1', title: 'Crimson Blade of the Seventh Dawn', chapter: 'Ch. 64 - Ashes of Kyoto', lang: 'EN', group: 'Flame Scans', time: '2 minutes ago', colors: ['#b91c1c', '#18181b'], accent: '#ff6740', jp: '紅の刃', vol: '04', author: 'Takeru Hayashi', tags: ['ACTION', 'FANTASY'], synopsis: 'Ren confronts the third bearer of the cursed blades inside the burning pagoda.' },
  { id: 'u2', title: 'Atelier of Starlight & Clockwork', chapter: 'Ch. 82 - The Seventh Gear', lang: 'VI', group: 'Sao Mai Trans', time: '6 minutes ago', colors: ['#1d4ed8', '#0f172a'], accent: '#38bdf8', jp: '星明り', vol: '09', author: 'Shirahama Aoi', tags: ['FANTASY', 'MAGIC'], synopsis: 'The apprentices decode the star map hidden inside the observatory pendulum.' },
  { id: 'u3', title: 'Midnight Ramen at Platform 9', chapter: 'Ch. 41 - Yuzu Shio & Rain', lang: 'EN', group: 'Bento Box Scans', time: '11 minutes ago', colors: ['#d97706', '#271a0c'], accent: '#fde047', jp: 'ラーメン', vol: '06', author: 'Yuki Nishimura', tags: ['COOKING', 'SLICE OF LIFE'], synopsis: 'A rainy Friday brings an unexpected reunion between two former classmates.' },
  { id: 'u4', title: 'The Emerald Apothecary’s Ledger', chapter: 'Ch. 77 - Bitter Almonds', lang: 'EN', group: 'Jade Court TL', time: '14 minutes ago', colors: ['#15803d', '#0b1d13'], accent: '#86efac', jp: '薬屋', vol: '11', author: 'Natsu Hyuga', tags: ['MYSTERY', 'HISTORICAL'], synopsis: 'A suspicious banquet dessert sends the palace physicians into panic.' },
  { id: 'u5', title: 'Subzero Express: Polar Mail Service', chapter: 'Ch. 19 - Whiteout at Mile 40', lang: 'VI', group: 'Bắc Cực Team', time: '19 minutes ago', colors: ['#0f766e', '#111827'], accent: '#5eead4', jp: '氷点下', vol: '02', author: 'Minato Kurosawa', tags: ['SCI-FI', 'SURVIVAL'], synopsis: 'The locomotive loses power in the middle of a Category-5 blizzard.' },
  { id: 'u6', title: 'Iron Valkyrie: Orbital Protocol', chapter: 'Ch. 28 - Atmospheric Entry', lang: 'JP', group: 'Raw Archive', time: '25 minutes ago', colors: ['#6d28d9', '#111827'], accent: '#c084fc', jp: '戦乙女', vol: '03', author: 'Kenji Watanabe', tags: ['MECHA', 'ACTION'], synopsis: 'Unit-07 initiates emergency reentry with failing heat shields.' },

  { id: 'u7', title: 'Dungeons & Espresso', chapter: 'Ch. 53 - Dark Roast Mimic', lang: 'EN', group: 'Caffeine Scans', time: '31 minutes ago', colors: ['#7c2d12', '#1c1917'], accent: '#fb923c', jp: '珈琲迷宮', vol: '05', author: 'Morioka Ren', tags: ['COMEDY', 'FANTASY'], synopsis: 'An adventurer opens a specialty coffee shop right outside Floor 50.' },
  { id: 'u8', title: 'Glass Garden of Shibuya', chapter: 'Ch. 12 - Neon Petals', lang: 'VI', group: 'Mưa Nhỏ Scans', time: '38 minutes ago', colors: ['#be185d', '#1f1221'], accent: '#f472b6', jp: '硝子庭', vol: '02', author: 'Haruka S.', tags: ['ROMANCE', 'DRAMA'], synopsis: 'Two florist rivals discover they share the same anonymous rooftop garden.' },
  { id: 'u9', title: 'Chronicles of the Wandering Golem', chapter: 'Ch. 34 - Moss and Memory', lang: 'EN', group: 'Stonebound TL', time: '44 minutes ago', colors: ['#3f6212', '#141913'], accent: '#a3e635', jp: '石の旅人', vol: '04', author: 'K. Takahashi', tags: ['ADVENTURE', 'FANTASY'], synopsis: 'An ancient clay guardian awakens centuries after its kingdom vanished.' },
  { id: 'u10', title: 'Overtime Hero in Another World', chapter: 'Ch. 91 - Annual Leave', lang: 'EN', group: 'NoSleep Scans', time: '52 minutes ago', colors: ['#0369a1', '#0f172a'], accent: '#7dd3fc', jp: '残業勇者', vol: '08', author: 'Saito Jun', tags: ['ISEKAI', 'COMEDY'], synopsis: 'The Demon Lord’s fortress cannot be raided until HR approves the travel form.' },
  { id: 'u11', title: 'Paper Crane Detective Agency', chapter: 'Ch. 23 - The Origami Cipher', lang: 'VI', group: 'Hạc Giấy Team', time: '1 hour ago', colors: ['#4338ca', '#111827'], accent: '#a5b4fc', jp: '折鶴探偵', vol: '03', author: 'Aoyama Riku', tags: ['MYSTERY', 'SLICE OF LIFE'], synopsis: 'A folded crane left on a library desk leads to a decades-old cold case.' },
  { id: 'u12', title: 'Silent Strings of Autumn', chapter: 'Ch. 16 - Encore in D Minor', lang: 'EN', group: 'Crescendo TL', time: '1 hour ago', colors: ['#9a3412', '#1c1917'], accent: '#fdba74', jp: '秋の弦', vol: '02', author: 'Emi Fujimoto', tags: ['MUSIC', 'DRAMA'], synopsis: 'A former cello prodigy picks up her bow for one last conservatory audition.' },

  { id: 'u13', title: 'Cyberpunk Courier 2099', chapter: 'Ch. 48 - Chrome Rain', lang: 'EN', group: 'Nightwire Scans', time: '1 hour ago', colors: ['#0e7490', '#090d16'], accent: '#22d3ee', jp: '電脳配達', vol: '05', author: 'V. Kuroda', tags: ['CYBERPUNK', 'ACTION'], synopsis: 'A high-speed hoverbike chase through Neo-Osaka’s vertical slums.' },
  { id: 'u14', title: 'My Neighbor Is a Retired Dragon', chapter: 'Ch. 30 - Hoarding Coupons', lang: 'VI', group: 'Rồng Lười Trans', time: '2 hours ago', colors: ['#b45309', '#1c1917'], accent: '#fcd34d', jp: '隣の竜', vol: '03', author: 'Hanaoka M.', tags: ['COMEDY', 'FANTASY'], synopsis: 'The fearsome Crimson Wyrm discovers supermarket half-price stickers.' },
  { id: 'u15', title: 'Abyssal Diver’s Logbook', chapter: 'Ch. 55 - 4,000 Meters Deep', lang: 'EN', group: 'Trench Scans', time: '2 hours ago', colors: ['#1e3a8a', '#020617'], accent: '#60a5fa', jp: '深海記録', vol: '06', author: 'Ryohei Ueda', tags: ['SCI-FI', 'HORROR'], synopsis: 'Sonar picks up rhythmic knocking from outside the bathysphere hull.' },
  { id: 'u16', title: 'Bento Wars: High School Culinary Club', chapter: 'Ch. 27 - Tamagoyaki Showdown', lang: 'JP', group: 'Shokugeki Raw', time: '2 hours ago', colors: ['#dc2626', '#291515'], accent: '#fca5a5', jp: '弁当戦線', vol: '03', author: 'K. Arai', tags: ['COOKING', 'SCHOOL LIFE'], synopsis: 'The regional lunchbox championship heats up in the final ten minutes.' },
  { id: 'u17', title: 'Shadow Librarian of Alexandria', chapter: 'Ch. 14 - The Burned Index', lang: 'EN', group: 'Papyrus TL', time: '3 hours ago', colors: ['#581c87', '#130b1c'], accent: '#e879f9', jp: '影の司書', vol: '02', author: 'M. Kisaragi', tags: ['FANTASY', 'MYSTERY'], synopsis: 'Every lost book ever written reappears in a hidden underground archive.' },
  { id: 'u18', title: 'Drift King of Hakone Pass', chapter: 'Ch. 61 - Hairpin Turn 7', lang: 'EN', group: 'Apex Scans', time: '3 hours ago', colors: ['#334155', '#0f172a'], accent: '#f97316', jp: '箱根峠', vol: '07', author: 'Shuichi M.', tags: ['SPORTS', 'ACTION'], synopsis: 'Rain slicks the mountain switchbacks as two rival tuners face off.' },

  { id: 'u19', title: 'Letters from the Lighthouse Keeper', chapter: 'Ch. 09 - Foghorn', lang: 'VI', group: 'Hải Đăng Trans', time: '3 hours ago', colors: ['#0f766e', '#0c1f24'], accent: '#99f6e4', jp: '灯台守', vol: '01', author: 'Sora Minami', tags: ['SLICE OF LIFE', 'DRAMA'], synopsis: 'A quiet island town prepares for the winter solstice festival.' },
  { id: 'u20', title: 'Necromancer’s Pet Bakery', chapter: 'Ch. 42 - Bone Brioche', lang: 'EN', group: 'Spooky Loaf TL', time: '4 hours ago', colors: ['#4c1d95', '#18181b'], accent: '#c4b5fd', jp: 'パン屋死霊', vol: '04', author: 'Y. Tamura', tags: ['COMEDY', 'SUPERNATURAL'], synopsis: 'A retired dark mage bakes enchanted pastries for ghostly stray cats.' },
  { id: 'u21', title: 'Samurai of the Mars Colony', chapter: 'Ch. 37 - Red Dust Duel', lang: 'EN', group: 'Ares Scans', time: '4 hours ago', colors: ['#991b1b', '#1f1010'], accent: '#fb7185', jp: '火星侍', vol: '04', author: 'D. Okada', tags: ['SCI-FI', 'ACTION'], synopsis: 'Low-gravity swordsmanship meets corporate colony politics on Mars.' },
  { id: 'u22', title: 'Rainy Day Board Game Club', chapter: 'Ch. 18 - Dice of Fate', lang: 'VI', group: 'Xúc Xắc Team', time: '5 hours ago', colors: ['#047857', '#0f1f1a'], accent: '#6ee7b7', jp: '雨の日部', vol: '02', author: 'K. Noguchi', tags: ['SCHOOL LIFE', 'COMEDY'], synopsis: 'Four introverts turn a dusty storage room into a tabletop paradise.' },
  { id: 'u23', title: 'The Clocktower Alchemist', chapter: 'Ch. 66 - Mercury Pendulum', lang: 'EN', group: 'Gilded Scans', time: '5 hours ago', colors: ['#a16207', '#1c1917'], accent: '#fde68a', jp: '時計塔', vol: '07', author: 'H. Arakawa', tags: ['FANTASY', 'ADVENTURE'], synopsis: 'Time freezes across the capital for exactly sixty seconds every midnight.' },
  { id: 'u24', title: 'Valkyrie of the Skating Rink', chapter: 'Ch. 21 - Triple Axel', lang: 'EN', group: 'Iceblade TL', time: '6 hours ago', colors: ['#0284c7', '#0c1929'], accent: '#bae6fd', jp: '氷上の姫', vol: '03', author: 'M. Sakurai', tags: ['SPORTS', 'DRAMA'], synopsis: 'A comeback routine at the Grand Prix Finals stuns the judges.' },
];

const SELF_PUBLISHED = [
  { id: 'sp1', title: 'Neon Samurai Sketchbook', author: 'KiroArt', lang: 'EN', rating: '8.72', follows: '12.4K', tags: ['ACTION', 'CYBERPUNK', 'WEB COMIC'], synopsis: 'An indie anthology of lone cyber-ronin wandering a rain-soaked megalopolis.', colors: ['#ec4899', '#1e1b4b'], accent: '#f472b6', jp: 'ネオン侍', vol: '01', motif: 'slash' },
  { id: 'sp2', title: 'Coffee Shop at the End of the Galaxy', author: 'MinaDraws', lang: 'EN', rating: '9.04', follows: '24.1K', tags: ['SCI-FI', 'SLICE OF LIFE'], synopsis: 'A cozy asteroid diner serves interstellar truckers and lost robots.', colors: ['#6366f1', '#0f172a'], accent: '#a5b4fc', jp: '銀河喫茶', vol: '02', motif: 'sun' },
  { id: 'sp3', title: 'The Cat Who Stole the Moon', author: 'NekoPaws', lang: 'EN', rating: '8.95', follows: '19.8K', tags: ['FANTASY', 'COMEDY'], synopsis: 'A stray tuxedo cat accidentally swallows a fallen star fragment.', colors: ['#0f172a', '#312e81'], accent: '#fde047', jp: '月泥棒猫', vol: '01', motif: 'circle' },
  { id: 'sp4', title: 'Saigon Rooftop Ghosts', author: 'Linh Nguyen', lang: 'VI', rating: '9.18', follows: '16.3K', tags: ['SUPERNATURAL', 'SLICE OF LIFE'], synopsis: 'Warm evening tales of friendly spirits watching over old apartment blocks.', colors: ['#ea580c', '#1c1917'], accent: '#fed7aa', jp: '屋上の霊', vol: '03', motif: 'diamond' },
  { id: 'sp5', title: 'Pixel Knight’s Respawn', author: 'BitForge', lang: 'EN', rating: '8.61', follows: '11.2K', tags: ['COMEDY', 'ADVENTURE'], synopsis: 'An 8-bit NPC realizes he can walk outside the borders of his cartridge.', colors: ['#16a34a', '#052e16'], accent: '#86efac', jp: 'ドット騎士', vol: '02', motif: 'diamond' },
  { id: 'sp6', title: 'Origami Swordsman', author: 'ToriPaper', lang: 'EN', rating: '8.84', follows: '14.7K', tags: ['ACTION', 'FANTASY'], synopsis: 'A warrior folds razor-sharp weapons out of enchanted washi paper.', colors: ['#dc2626', '#1f2937'], accent: '#fecaca', jp: '折紙剣士', vol: '01', motif: 'slash' },
  { id: 'sp7', title: 'Subway Symphony', author: 'AltoLine', lang: 'EN', rating: '8.79', follows: '9.4K', tags: ['MUSIC', 'ROMANCE'], synopsis: 'Two commuters trade melodies through a cracked pair of wired earbuds.', colors: ['#0284c7', '#1e293b'], accent: '#7dd3fc', jp: '地下鉄曲', vol: '01', motif: 'circle' },
  { id: 'sp8', title: 'Botanist of the Ruined Tower', author: 'FernStudio', lang: 'EN', rating: '9.11', follows: '21.5K', tags: ['FANTASY', 'DRAMA'], synopsis: 'Restoring forgotten flora inside a skyscraper reclaimed by nature.', colors: ['#15803d', '#14261c'], accent: '#bbf7d0', jp: '廃塔植物', vol: '02', motif: 'sun' },
];

const SEASONAL_TITLES = [
  { id: 'se1', title: 'Frieren: Beyond Frost’s Edge', author: 'Kanehito Yamada', lang: 'JP', rating: '9.48', follows: '410K', tags: ['FANTASY', 'ADVENTURE', 'DRAMA'], synopsis: 'An elven mage journeys north to understand the fleeting warmth of mortal memories.', colors: ['#2563eb', '#0f172a'], accent: '#93c5fd', jp: '葬送の旅', vol: '13', motif: 'diamond' },
  { id: 'se2', title: 'Dandadan: Astral Turbo', author: 'Yukinobu Tatsu', lang: 'JP', rating: '9.19', follows: '295K', tags: ['ACTION', 'COMEDY', 'SCI-FI'], synopsis: 'Ghosts and aliens collide when two high schoolers dare each other to prove the paranormal.', colors: ['#e11d48', '#18181b'], accent: '#fda4af', jp: '星幽疾走', vol: '16', motif: 'slash' },
  { id: 'se3', title: 'Blue Box: Winter Nationals', author: 'Kouji Miura', lang: 'JP', rating: '8.97', follows: '176K', tags: ['ROMANCE', 'SPORTS', 'SCHOOL LIFE'], synopsis: 'Badminton and basketball ambitions intertwine in the early morning gymnasium.', colors: ['#0ea5e9', '#0c4a6e'], accent: '#bae6fd', jp: 'アオの箱', vol: '15', motif: 'circle' },
  { id: 'se4', title: 'Sakamoto’s Corner Store', author: 'Yuto Suzuki', lang: 'JP', rating: '9.12', follows: '248K', tags: ['ACTION', 'COMEDY'], synopsis: 'A legendary retired hitman defends his peaceful family convenience store.', colors: ['#f59e0b', '#1c1917'], accent: '#fef08a', jp: '坂本商店', vol: '18', motif: 'slash' },
  { id: 'se5', title: 'Witch Hat: Silver Solstice', author: 'Kamome Shirahama', lang: 'JP', rating: '9.35', follows: '220K', tags: ['FANTASY', 'MAGIC'], synopsis: 'The secret of how magic is truly cast changes a young tailor’s destiny forever.', colors: ['#7c3aed', '#1e1b4b'], accent: '#ddd6fe', jp: 'とんがり帽', vol: '13', motif: 'sun' },
  { id: 'se6', title: 'Orb: Movements of the Heavens', author: 'Uoto', lang: 'JP', rating: '9.26', follows: '134K', tags: ['HISTORICAL', 'DRAMA', 'PHILOSOPHICAL'], synopsis: '15th-century scholars risk everything to prove the Earth revolves around the Sun.', colors: ['#b45309', '#171717'], accent: '#fcd34d', jp: 'チ。地球', vol: '08', motif: 'circle' },
  { id: 'se7', title: 'Medalist on Thin Ice', author: 'Tsurumaikada', lang: 'JP', rating: '9.24', follows: '112K', tags: ['SPORTS', 'DRAMA'], synopsis: 'A struggling coach and a late-blooming skater chase Olympic gold together.', colors: ['#0891b2', '#082f49'], accent: '#a5f3fc', jp: 'メダリスト', vol: '11', motif: 'diamond' },
  { id: 'se8', title: 'Dungeon Meshi: Feast of Legends', author: 'Ryoko Kui', lang: 'JP', rating: '9.41', follows: '330K', tags: ['FANTASY', 'COOKING', 'COMEDY'], synopsis: 'To rescue their comrade from a red dragon, a broke party cooks monsters along the way.', colors: ['#c2410c', '#29150e'], accent: '#fdba74', jp: 'ダンジョン飯', vol: '14', motif: 'sun' },
];

const RECENTLY_ADDED = [
  { id: 'ra1', title: 'Clockwork Fox of Kyoto', author: 'A. Taniguchi', lang: 'JP', rating: '8.54', follows: '4.2K', tags: ['FANTASY', 'MYSTERY'], synopsis: 'A mechanical kitsune helps a shrine maiden repair forgotten relics.', colors: ['#ea580c', '#18181b'], accent: '#fed7aa', jp: '絡繰狐', vol: '01', motif: 'diamond' },
  { id: 'ra2', title: 'Starship Mechanic’s Day Off', author: 'R. Vance', lang: 'EN', rating: '8.68', follows: '3.8K', tags: ['SCI-FI', 'SLICE OF LIFE'], synopsis: 'Fixing warp drives is easy; surviving a peaceful shore leave is harder.', colors: ['#0284c7', '#111827'], accent: '#7dd3fc', jp: '整備士休日', vol: '01', motif: 'circle' },
  { id: 'ra3', title: 'Tea House Above the Clouds', author: 'Mei Lin', lang: 'ZH', rating: '8.91', follows: '6.1K', tags: ['HISTORICAL', 'FANTASY'], synopsis: 'Travelers climb 10,000 steps for a cup of tea that reveals one future memory.', colors: ['#059669', '#062c22'], accent: '#a7f3d0', jp: '雲上茶館', vol: '01', motif: 'sun' },
  { id: 'ra4', title: 'Phantom Vinyl Collector', author: 'K. Sato', lang: 'JP', rating: '8.47', follows: '2.9K', tags: ['MUSIC', 'SUPERNATURAL'], synopsis: 'Hunting cursed jazz records in Shimokitazawa’s underground shops.', colors: ['#7e22ce', '#140c24'], accent: '#d8b4fe', jp: '幻の盤', vol: '01', motif: 'slash' },
  { id: 'ra5', title: 'Alchemist’s Greenhouse', author: 'S. Claire', lang: 'EN', rating: '8.82', follows: '5.5K', tags: ['FANTASY', 'ROMANCE'], synopsis: 'Growing luminescent herbs inside a Victorian glass conservatory.', colors: ['#16a34a', '#14261a'], accent: '#86efac', jp: '温室錬金', vol: '01', motif: 'circle' },
  { id: 'ra6', title: 'Sniper in the Snowfield', author: 'T. Ivanov', lang: 'JP', rating: '8.65', follows: '4.7K', tags: ['ACTION', 'MILITARY'], synopsis: 'A quiet winter duel between two legendary scouts in the northern tundra.', colors: ['#475569', '#0f172a'], accent: '#e2e8f0', jp: '雪原狙撃', vol: '01', motif: 'slash' },
  { id: 'ra7', title: 'Bakery of Lost Letters', author: 'H. Kobayashi', lang: 'JP', rating: '8.93', follows: '7.4K', tags: ['SLICE OF LIFE', 'DRAMA'], synopsis: 'Undelivered postcards from the 1980s find their way to a neighborhood bakery.', colors: ['#d97706', '#291c0d'], accent: '#fde68a', jp: '手紙パン屋', vol: '01', motif: 'sun' },
  { id: 'ra8', title: 'Mecha Fisherman 3000', author: 'G. Ota', lang: 'JP', rating: '8.39', follows: '3.1K', tags: ['MECHA', 'COMEDY'], synopsis: 'Piloting a 30-meter robot strictly to catch giant cybernetic tuna.', colors: ['#1d4ed8', '#0a142e'], accent: '#93c5fd', jp: '機甲漁師', vol: '01', motif: 'diamond' },
];

// Ensure every update item has a generated SVG cover
LATEST_UPDATES.forEach((u, idx) => {
  const motifs = ['circle', 'slash', 'diamond', 'sun'];
  u.cover = createCoverSvg({
    title: u.title,
    jp: u.jp,
    vol: u.vol,
    colors: u.colors,
    accent: u.accent,
    motif: motifs[idx % motifs.length],
  });
  u.rating = (8.3 + ((idx * 17) % 11) * 0.1).toFixed(2);
  u.follows = `${18 + ((idx * 13) % 90)}.${idx % 9}K`;
});

[SELF_PUBLISHED, SEASONAL_TITLES, RECENTLY_ADDED].forEach((list) => {
  list.forEach((item) => {
    item.cover = createCoverSvg({
      title: item.title,
      jp: item.jp,
      vol: item.vol,
      colors: item.colors,
      accent: item.accent,
      motif: item.motif,
    });
  });
});

// Unified searchable catalog
const ALL_MANGA = [
  ...POPULAR_TITLES,
  ...SELF_PUBLISHED,
  ...SEASONAL_TITLES,
  ...RECENTLY_ADDED,
  ...LATEST_UPDATES,
].filter((item, index, arr) => arr.findIndex((x) => x.title === item.title) === index);

/* ==========================================================================
   Multi-Language UI Dictionary (EN / VI / JA)
   ========================================================================== */
const I18N = {
  en: {
    navHome: 'Home',
    navGenshin: 'Genshin 3D',
    navFollows: 'Follows',
    navUpdates: 'Updates',
    navLibrary: 'Library',
    navMdLists: 'MDLists',
    navMyGroups: 'My Groups',
    navHistory: 'Reading History',
    navTitles: 'Titles',
    navAdvSearch: 'Advanced Search',
    navRecentlyAdded: 'Recently Added',
    navLatestUpdates: 'Latest Updates',
    navRandom: 'Random',
    navCommunity: 'Community',
    navForums: 'Forums',
    navGroups: 'Groups',
    navUsers: 'Users',
    navRules: 'Site Rules',
    navAnnouncements: 'Announcements',
    navAbout: 'About Us',
    searchPlaceholder: 'Search',
    guestReader: 'Guest Reader',
    localSession: 'Local Session',
    themeLabel: 'Theme',
    themeDark: 'Dark',
    themeLight: 'Light',
    themeSlate: 'Slate',
    languageLabel: 'Language',
    myLibrary: 'My Library',
    popularNewTitles: 'Popular New Titles',
    latestUpdates: 'Latest Updates',
    filterAll: 'All',
    selfPublished: 'Self-Published',
    seasonalTitle: 'Seasonal: Winter 2026',
    recentlyAdded: 'Recently Added',
    followsWord: 'Follows',
    statusOngoing: 'Ongoing',
    addToLibrary: '+ Add to Library',
    inLibrary: '✓ In Library',
    closeBtn: 'Close',
    removeBtn: 'Remove',
    emptyLibrary: 'Your library is empty. Click any title on the homepage to add it here.',
    noSearchMatches: (q) => `No titles matching "${q}"`,
    noSynopsis: 'No synopsis available.',
  },
  vi: {
    navHome: 'Trang chủ',
    navGenshin: 'Chơi Genshin 3D',
    navFollows: 'Theo dõi',
    navUpdates: 'Mới cập nhật',
    navLibrary: 'Thư viện',
    navMdLists: 'Danh sách MD',
    navMyGroups: 'Nhóm của tôi',
    navHistory: 'Lịch sử đọc',
    navTitles: 'Truyện',
    navAdvSearch: 'Tìm kiếm nâng cao',
    navRecentlyAdded: 'Mới thêm gần đây',
    navLatestUpdates: 'Chương mới nhất',
    navRandom: 'Ngẫu nhiên',
    navCommunity: 'Cộng đồng',
    navForums: 'Diễn đàn',
    navGroups: 'Nhóm dịch',
    navUsers: 'Thành viên',
    navRules: 'Nội quy',
    navAnnouncements: 'Thông báo',
    navAbout: 'Giới thiệu',
    searchPlaceholder: 'Tìm kiếm truyện...',
    guestReader: 'Khách đọc truyện',
    localSession: 'Phiên cục bộ',
    themeLabel: 'Giao diện',
    themeDark: 'Tối',
    themeLight: 'Sáng',
    themeSlate: 'Xám xanh',
    languageLabel: 'Ngôn ngữ',
    myLibrary: 'Thư viện của tôi',
    popularNewTitles: 'Truyện Mới Nổi Bật',
    latestUpdates: 'Mới Cập Nhật',
    filterAll: 'Tất cả',
    selfPublished: 'Tự Xuất Bản',
    seasonalTitle: 'Theo Mùa: Đông 2026',
    recentlyAdded: 'Mới Thêm Gần Đây',
    followsWord: 'Theo dõi',
    statusOngoing: 'Đang tiến hành',
    addToLibrary: '+ Thêm vào thư viện',
    inLibrary: '✓ Đã lưu thư viện',
    closeBtn: 'Đóng',
    removeBtn: 'Xóa',
    emptyLibrary: 'Thư viện của bạn đang trống. Hãy bấm vào bất kỳ truyện nào trên trang chủ để lưu lại.',
    noSearchMatches: (q) => `Không tìm thấy truyện khớp với "${q}"`,
    noSynopsis: 'Chưa có mô tả.',
  },
  ja: {
    navHome: 'ホーム',
    navGenshin: '原神 3D 体験',
    navFollows: 'フォロー',
    navUpdates: '更新一覧',
    navLibrary: 'ライブラリ',
    navMdLists: 'MDリスト',
    navMyGroups: 'マイグループ',
    navHistory: '閲覧履歴',
    navTitles: '作品一覧',
    navAdvSearch: '詳細検索',
    navRecentlyAdded: '最近追加された作品',
    navLatestUpdates: '最新の更新',
    navRandom: 'ランダム',
    navCommunity: 'コミュニティ',
    navForums: 'フォーラム',
    navGroups: '翻訳グループ',
    navUsers: 'ユーザー',
    navRules: '利用規約',
    navAnnouncements: 'お知らせ',
    navAbout: 'MangaDexについて',
    searchPlaceholder: '作品を検索...',
    guestReader: 'ゲスト読者',
    localSession: 'ローカルセッション',
    themeLabel: 'テーマ',
    themeDark: 'ダーク',
    themeLight: 'ライト',
    themeSlate: 'スレート',
    languageLabel: '表示言語',
    myLibrary: 'マイライブラリ',
    popularNewTitles: '人気の新着作品',
    latestUpdates: '最新の更新',
    filterAll: 'すべて',
    selfPublished: 'インディーズ作品',
    seasonalTitle: '季節のおすすめ：2026年冬',
    recentlyAdded: '最近追加された作品',
    followsWord: 'フォロー',
    statusOngoing: '連載中',
    addToLibrary: '+ ライブラリに追加',
    inLibrary: '✓ ライブラリ登録済み',
    closeBtn: '閉じる',
    removeBtn: '削除',
    emptyLibrary: 'ライブラリは空です。ホームページの作品をクリックして追加してください。',
    noSearchMatches: (q) => `「${q}」に一致する作品はありません`,
    noSynopsis: 'あらすじはありません。',
  },
};

const TAG_I18N = {
  ACTION: { vi: 'HÀNH ĐỘNG', ja: 'アクション' },
  FANTASY: { vi: 'GIẢ TƯỞNG', ja: 'ファンタジー' },
  SUPERNATURAL: { vi: 'SIÊU NHIÊN', ja: '超常現象' },
  SHONEN: { vi: 'SHONEN', ja: '少年' },
  SWORDPLAY: { vi: 'KIẾM THUẬT', ja: '剣戟' },
  ADVENTURE: { vi: 'PHIÊU LƯU', ja: '冒険' },
  MAGIC: { vi: 'PHÉP THUẬT', ja: '魔法' },
  'SLICE OF LIFE': { vi: 'ĐỜI THƯỜNG', ja: '日常' },
  'AWARD WINNING': { vi: 'ĐOẠT GIẢI', ja: '受賞作' },
  'SCI-FI': { vi: 'KHOA HỌC VIỄN TƯỞNG', ja: 'SF' },
  DRAMA: { vi: 'CHÍNH KỊCH', ja: 'ドラマ' },
  SURVIVAL: { vi: 'SINH TỒN', ja: 'サバイバル' },
  SEINEN: { vi: 'SEINEN', ja: '青年' },
  MYSTERY: { vi: 'TRINH THÁM', ja: 'ミステリー' },
  COOKING: { vi: 'ẨM THỰC', ja: '料理' },
  COMEDY: { vi: 'HÀI HƯỚC', ja: 'コメディ' },
  ROMANCE: { vi: 'LÃNG MẠN', ja: '恋愛' },
  MECHA: { vi: 'NGƯỜI MÁY', ja: 'メカ' },
  MILITARY: { vi: 'QUÂN SỰ', ja: 'ミリタリー' },
  SUGGESTIVE: { vi: 'NHẠY CẢM', ja: '微エロ' },
  HISTORICAL: { vi: 'LỊCH SỬ', ja: '歴史' },
  ISEKAI: { vi: 'DỊ GIỚI', ja: '異世界' },
  MUSIC: { vi: 'ÂM NHẠC', ja: '音楽' },
  CYBERPUNK: { vi: 'CYBERPUNK', ja: 'サイバーパンク' },
  HORROR: { vi: 'KINH DỊ', ja: 'ホラー' },
  'SCHOOL LIFE': { vi: 'HỌC ĐƯỜNG', ja: '学園' },
  SPORTS: { vi: 'THỂ THAO', ja: 'スポーツ' },
  'WEB COMIC': { vi: 'WEB COMIC', ja: 'Webコミック' },
  PHILOSOPHICAL: { vi: 'TRIẾT LÝ', ja: '哲学' },
  MANGA: { vi: 'MANGA', ja: 'マンガ' },
};

const MANGA_LOCALIZED = {
  'Crimson Blade of the Seventh Dawn': {
    vi: {
      title: 'Hồng Nhận Của Bình Minh Thứ Bảy',
      synopsis: 'Thợ rèn trẻ Ren thừa kế sáu thanh katana bị nguyền rủa từ cuộc chiến Nhật Thực. Khi băng nhóm bóng tối đánh cắp chúng, cậu mang theo thanh kiếm thứ bảy bước vào đô thị Edo rực ánh đèn neon để đòi lại di sản gia đình.',
    },
    ja: {
      title: '第七の夜明けの紅の刃',
      synopsis: '若き刀匠レンは、日食戦争で鍛えられた六振りの呪われた刀を受け継ぐ。闇の組織に刀を奪われた彼は、未完の七本目の刀を手にネオン輝く江戸メトロポリスへ旅立つ。',
    },
  },
  'Atelier of Starlight & Clockwork': {
    vi: {
      title: 'Xưởng Phép Ánh Sao & Đồng Hồ Cơ',
      synopsis: 'Tại quần đảo trên mây nơi phép thuật được vẽ bằng ánh sao lỏng, cô thợ đồng hồ tập sự vô tình kích hoạt ấn ký thiên thể cấm — biến xưởng của sư phụ thành la bàn trôi dạt bị Đại Thiên Văn Đài truy lùng.',
    },
    ja: {
      title: '星明りと時計仕掛けのアトリエ',
      synopsis: '液体の星明りで魔法を描く空の群島。見習い時計職人の少女が禁じられた星辰の紋様を起動したことで、師匠の工房は大天文台に追われる漂流羅針盤となってしまう。',
    },
  },
  'Subzero Express: Polar Mail Service': {
    vi: {
      title: 'Tốc Hành Âm Độ: Bưu Chính Địa Cực',
      synopsis: 'Nhiều thập kỷ sau Đại Băng Hà, nhân loại sống trong các thành phố mái vòm nối với nhau bằng tàu bọc thép. Người đưa thư tân binh Haru vận chuyển thư tay — và những bí mật chết người — xuyên qua vùng băng tuyết.',
    },
    ja: {
      title: '氷点下特急：極地郵便サービス',
      synopsis: '大氷河期から数十年、人類は装甲雪上列車のみで結ばれたドーム都市で生き延びていた。新人配達員ハルは手紙と危険な秘密を運び、白銀の荒野を駆け抜ける。',
    },
  },
  'Midnight Ramen at Platform 9': {
    vi: {
      title: 'Quán Ramen Nửa Đêm Ở Sân Ga Số 9',
      synopsis: 'Mỗi đêm sau chuyến tàu cuối, một quầy ramen nhỏ mở cửa trên sân ga Tokyo bỏ hoang. Nhân viên văn phòng, họa sĩ mất ngủ và những linh hồn lang thang tìm đến bát shoyu nóng hổi để bắt đầu lại.',
    },
    ja: {
      title: '9番ホームの真夜中ラーメン',
      synopsis: '終電が去った毎晩、東京の廃ホームに小さなラーメン屋台が開く。残業帰りの会社員や不眠の芸術家、迷える魂たちが温かい醤油ラーメンを囲み、静かな再出発を見つける。',
    },
  },
  'Iron Valkyrie: Orbital Protocol': {
    vi: {
      title: 'Nữ Chiến Thần Thép: Giao Thức Quỹ Đạo',
      synopsis: 'Khi các thang máy quỹ đạo nổi loạn khóa chặt Trái Đất dưới lớp mảnh vỡ, một phi công thử nghiệm bị thất sủng cùng AI tự hành phải hạ cánh từ quỹ đạo thấp để phơi bày kẻ phá hoại hiệp ước hành tinh.',
    },
    ja: {
      title: '鉄の戦乙女：軌道プロトコル',
      synopsis: '暴走した軌道エレベーターが地球をデブリの壁で封鎖した時、失脚したテストパイロットと自律型フレームAIは低軌道から降下し、惑星条約破壊の黒幕を追う。',
    },
  },
  'The Emerald Apothecary’s Ledger': {
    vi: {
      title: 'Sổ Tay Dược Sư Ngọc Lục Bảo',
      synopsis: 'Một cô dược sư sắc sảo mê mẩn các loại độc dược hiếm bị triệu vào Hoàng cung. Giữa âm mưu triều chính và những căn bệnh kỳ lạ, cô lần lượt phá giải bí ẩn qua từng lọ thuốc.',
    },
    ja: {
      title: '翡翠の薬屋の事件簿',
      synopsis: '珍しい毒に目がない毒舌の薬師が皇宮へ召し抱えられる。宮廷の陰謀と奇妙な病の渦巻く中、彼女は一滴の薬から次々と謎を解き明かしていく。',
    },
  },
  'Dungeons & Espresso': {
    vi: {
      title: 'Hầm Ngục & Cà Phê Espresso',
      synopsis: 'Một mạo hiểm giả quyết định mở quán cà phê đặc sản ngay trước cửa tầng 50 của hầm ngục.',
    },
    ja: {
      title: 'ダンジョン＆エスプレッソ',
      synopsis: '迷宮第50階層のすぐ外に本格スペシャルティコーヒー店を開いた冒険者の物語。',
    },
  },
  'Glass Garden of Shibuya': {
    vi: {
      title: 'Khu Vườn Kính Ở Shibuya',
      synopsis: 'Hai đối thủ bán hoa phát hiện ra họ cùng chăm sóc chung một khu vườn bí mật trên sân thượng.',
    },
    ja: {
      title: '渋谷の硝子庭園',
      synopsis: 'ライバル関係にある二人の花屋が、実は同じ屋上の秘密の庭園を世話し合っていたと知る。',
    },
  },
  'Chronicles of the Wandering Golem': {
    vi: {
      title: 'Biên Niên Ký Người Đá Lang Thang',
      synopsis: 'Một hộ vệ đất sét cổ đại tỉnh giấc hàng thế kỷ sau khi vương quốc của nó biến mất.',
    },
    ja: {
      title: '放浪ゴーレム年代記',
      synopsis: '仕えていた王国が滅びてから数百年後、古の粘土の守護者が静かに目を覚ます。',
    },
  },
  'Overtime Hero in Another World': {
    vi: {
      title: 'Dũng Sĩ Tăng Ca Ở Dị Giới',
      synopsis: 'Không thể đánh thành Ma Vương nếu phòng Nhân sự chưa duyệt đơn công tác.',
    },
    ja: {
      title: '異世界残業勇者',
      synopsis: '人事部の出張申請が通るまで、魔王城への突入は許可されない社畜勇者の奮闘記。',
    },
  },
  'Paper Crane Detective Agency': {
    vi: {
      title: 'Văn Phòng Thám Tử Hạc Giấy',
      synopsis: 'Một con hạc giấy để lại trên bàn thư viện dẫn đến vụ án bị lãng quên hàng thập kỷ.',
    },
    ja: {
      title: '折鶴探偵事務所',
      synopsis: '図書館の机に残された一羽の折り鶴が、数十年前の未解決事件へと繋がっていく。',
    },
  },
  'Silent Strings of Autumn': {
    vi: {
      title: 'Dây Đàn Tĩnh Lặng Mùa Thu',
      synopsis: 'Cựu thần đồng cello cầm lại cây vĩ cho buổi thi tuyển cuối cùng vào nhạc viện.',
    },
    ja: {
      title: '秋の静かな弦',
      synopsis: 'かつてのチェロの天才少女が、音楽院最後のオーディションに向けて再び弓を手に取る。',
    },
  },
  'Cyberpunk Courier 2099': {
    vi: {
      title: 'Shipper Cyberpunk 2099',
      synopsis: 'Màn rượt đuổi mô-tô bay tốc độ cao xuyên qua khu ổ chuột thẳng đứng của Neo-Osaka.',
    },
    ja: {
      title: 'サイバーパンク配達人2099',
      synopsis: 'ネオ大阪の垂直スラム街を駆け抜ける、超高速ホバーバイクの極秘配達アクション。',
    },
  },
  'My Neighbor Is a Retired Dragon': {
    vi: {
      title: 'Hàng Xóm Tôi Là Rồng Về Hưu',
      synopsis: 'Con Xích Long đáng sợ năm nào nay lại mê săn tem giảm giá 50% ở siêu thị.',
    },
    ja: {
      title: '隣の住人は隠居ドラゴン',
      synopsis: 'かつて世界を震わせた紅蓮の竜が、スーパーの半額シール集めに夢中になる日常コメディ。',
    },
  },
  'Abyssal Diver’s Logbook': {
    vi: {
      title: 'Nhật Ký Thợ Lặn Vực Thẳm',
      synopsis: 'Máy định vị thủy âm ghi nhận tiếng gõ đều đặn từ bên ngoài vỏ tàu lặn ở độ sâu 4.000 mét.',
    },
    ja: {
      title: '深海潜水士の日誌',
      synopsis: '水深4,000メートル、潜水艇の船体の外から規則的なノック音がソナーに響く。',
    },
  },
  'Bento Wars: High School Culinary Club': {
    vi: {
      title: 'Đại Chiến Bento: CLB Ẩm Thực Trung Học',
      synopsis: 'Giải vô địch hộp cơm trưa cấp vùng bước vào 10 phút cuối đầy kịch tính.',
    },
    ja: {
      title: '弁当戦線：高校料理部',
      synopsis: '地区お弁当選手権、残り10分で巻き起こる白熱の卵焼き対決！',
    },
  },
  'Shadow Librarian of Alexandria': {
    vi: {
      title: 'Thủ Thư Bóng Tối Của Alexandria',
      synopsis: 'Mọi cuốn sách từng bị thất lạc trên thế gian đều tái hiện trong thư khố ngầm bí ẩn.',
    },
    ja: {
      title: 'アレクサンドリアの影の司書',
      synopsis: '歴史から失われたすべての書物が現れる、秘密の地下書庫を守る司書の物語。',
    },
  },
  'Drift King of Hakone Pass': {
    vi: {
      title: 'Vua Drift Đèo Hakone',
      synopsis: 'Cơn mưa làm trơn trượt những khúc cua tay áo khi hai tay độ xe đối đầu nhau.',
    },
    ja: {
      title: '箱根峠のドリフトキング',
      synopsis: '雨に濡れた峠のヘアピンカーブで、二人のライバルチューナーが限界に挑む。',
    },
  },
  'Letters from the Lighthouse Keeper': {
    vi: {
      title: 'Những Bức Thư Từ Người Gác Hải Đăng',
      synopsis: 'Thị trấn đảo yên bình chuẩn bị đón lễ hội đông chí cùng những lá thư gửi ra khơi.',
    },
    ja: {
      title: '灯台守からの手紙',
      synopsis: '静かな島の町が冬至の祭りを迎える中、灯台守が綴る心温まる手紙の物語。',
    },
  },
  'Necromancer’s Pet Bakery': {
    vi: {
      title: 'Tiệm Bánh Thú Cưng Của Tử Linh Sư',
      synopsis: 'Hắc pháp sư về hưu nướng bánh phép thuật cho đàn mèo hoang ma quái.',
    },
    ja: {
      title: '死霊術師のペットベーカリー',
      synopsis: '引退した闇の魔術師が、幽霊の野良猫たちのために魔法のパンを焼くほのぼの物語。',
    },
  },
  'Samurai of the Mars Colony': {
    vi: {
      title: 'Samurai Thuộc Địa Sao Hỏa',
      synopsis: 'Kiếm thuật trong môi trường trọng lực thấp đan xen âm mưu chính trị của các tập đoàn trên Sao Hỏa.',
    },
    ja: {
      title: '火星コロニーの侍',
      synopsis: '低重力下の剣術と巨大企業のコロニー政治が交錯する、火星のSF時代劇。',
    },
  },
  'Rainy Day Board Game Club': {
    vi: {
      title: 'CLB Board Game Ngày Mưa',
      synopsis: 'Bốn học sinh hướng nội biến căn phòng kho bụi bặm thành thiên đường trò chơi bàn cờ.',
    },
    ja: {
      title: '雨の日ボードゲーム部',
      synopsis: '人見知りな4人の高校生が、埃まみれの倉庫を最高のボードゲーム楽園に変えていく。',
    },
  },
  'The Clocktower Alchemist': {
    vi: {
      title: 'Nhà Giả Kim Tháp Đồng Hồ',
      synopsis: 'Mỗi nửa đêm, thời gian khắp kinh đô lại đóng băng đúng 60 giây.',
    },
    ja: {
      title: '時計塔の錬金術師',
      synopsis: '毎晩午前零時、王都の時間が正確に60秒間だけ凍りつく謎を追う錬金術ファンタジー。',
    },
  },
  'Valkyrie of the Skating Rink': {
    vi: {
      title: 'Nữ Thần Sân Băng',
      synopsis: 'Bài thi tái xuất tại Chung kết Grand Prix khiến toàn bộ ban giám khảo sững sờ.',
    },
    ja: {
      title: '氷上のヴァルキリー',
      synopsis: 'グランプリファイナルで見せた奇跡の復活演技が、審査員と観客を圧倒する。',
    },
  },
  'Neon Samurai Sketchbook': {
    vi: {
      title: 'Sổ Phác Thảo Samurai Neon',
      synopsis: 'Tuyển tập truyện indie về những lãng khách cyber-ronin bước đi giữa siêu đô thị mưa đêm.',
    },
    ja: {
      title: 'ネオン侍スケッチブック',
      synopsis: '雨に濡れた巨大都市を彷徨う孤独なサイバー浪人たちを描くインディーズ短編集。',
    },
  },
  'Coffee Shop at the End of the Galaxy': {
    vi: {
      title: 'Quán Cà Phê Nơi Tận Cùng Ngân Hà',
      synopsis: 'Quán ăn ấm cúng trên tiểu hành tinh phục vụ tài xế liên sao và những chú robot đi lạc.',
    },
    ja: {
      title: '銀河の果ての喫茶店',
      synopsis: '星間トラック運転手や迷子のロボットたちが立ち寄る、小惑星の小さな喫茶店。',
    },
  },
  'The Cat Who Stole the Moon': {
    vi: {
      title: 'Chú Mèo Đánh Cắp Mặt Trăng',
      synopsis: 'Một chú mèo hoang vô tình nuốt phải mảnh vỡ của ngôi sao băng rơi xuống.',
    },
    ja: {
      title: '月を盗んだ猫',
      synopsis: '一匹のハチワレ野良猫が、落ちてきた星のかけらをうっかり飲み込んでしまう。',
    },
  },
  'Saigon Rooftop Ghosts': {
    vi: {
      title: 'Những Bóng Ma Sân Thượng Sài Gòn',
      synopsis: 'Những câu chuyện buổi tối ấm áp về các linh hồn thân thiện canh giữ khu chung cư cũ.',
    },
    ja: {
      title: 'サイゴン屋上のやさしい幽霊たち',
      synopsis: '古いアパートの屋上から街を見守る、ちょっとお節介で温かい幽霊たちの夜の物語。',
    },
  },
  'Pixel Knight’s Respawn': {
    vi: {
      title: 'Sự Hồi Sinh Của Hiệp Sĩ Pixel',
      synopsis: 'Một NPC 8-bit nhận ra mình có thể bước ra khỏi ranh giới của băng game.',
    },
    ja: {
      title: 'ドット騎士のリスポーン',
      synopsis: '8ビットゲームのNPCが、カセットの境界線を越えて外の世界へ歩み出せることに気づく。',
    },
  },
  'Origami Swordsman': {
    vi: {
      title: 'Kiếm Sĩ Gấp Giấy Origami',
      synopsis: 'Một chiến binh gấp những vũ khí sắc bén từ giấy washi tẩm ma thuật.',
    },
    ja: {
      title: '折紙剣士',
      synopsis: '魔法の和紙から鋭い武器を折り出して戦う、異色の和風剣劇アクション。',
    },
  },
  'Subway Symphony': {
    vi: {
      title: 'Bản Giao Hưởng Tàu Điện Ngầm',
      synopsis: 'Hai hành khách trao đổi những giai điệu qua chiếc tai nghe có dây bị nứt.',
    },
    ja: {
      title: '地下鉄シンフォニー',
      synopsis: '通勤電車で出会った二人が、ひび割れた有線イヤホン越しに旋律を交わす恋物語。',
    },
  },
  'Botanist of the Ruined Tower': {
    vi: {
      title: 'Nhà Thực Vật Học Của Tòa Tháp Đổ Nát',
      synopsis: 'Hành trình phục hồi các loài thực vật bị lãng quên bên trong tòa nhà chọc trời phủ đầy cây xanh.',
    },
    ja: {
      title: '廃塔の植物学者',
      synopsis: '自然に飲み込まれた超高層ビルの中で、失われた植物たちを再生させていく静かな旅。',
    },
  },
  'Frieren: Beyond Frost’s Edge': {
    vi: {
      title: 'Frieren: Bên Kia Bờ Sương Giá',
      synopsis: 'Nữ pháp sư yêu tinh hành trình về phương Bắc để thấu hiểu hơi ấm mong manh của ký ức con người.',
    },
    ja: {
      title: '葬送のフリーレン：凍土の彼方へ',
      synopsis: 'エルフの魔法使いが、人の儚い記憶の温もりを知るため北の大地へと旅を続ける。',
    },
  },
  'Dandadan: Astral Turbo': {
    vi: {
      title: 'Dandadan: Gia Tốc Linh Giới',
      synopsis: 'Ma quỷ và người ngoài hành tinh đụng độ khi hai học sinh trung học cá cược chứng minh thế giới siêu nhiên.',
    },
    ja: {
      title: 'ダンダダン：星幽ターボ',
      synopsis: '幽霊と宇宙人の存在を賭けた二人の高校生が、規格外のオカルトバトルに巻き込まれる！',
    },
  },
  'Blue Box: Winter Nationals': {
    vi: {
      title: 'Chiếc Hộp Xanh: Giải Toàn Quốc Mùa Đông',
      synopsis: 'Ước mơ cầu lông và bóng rổ đan xen nhau trong nhà thi đấu buổi sáng sớm.',
    },
    ja: {
      title: 'アオのハコ：冬の全国大会',
      synopsis: '早朝の体育館で交差する、バドミントンとバスケットボールへの真っ直ぐな青春と恋。',
    },
  },
  'Sakamoto’s Corner Store': {
    vi: {
      title: 'Tiệm Tạp Hóa Của Sakamoto',
      synopsis: 'Sát thủ huyền thoại đã giải nghệ bảo vệ tiệm tạp hóa gia đình bình yên của mình.',
    },
    ja: {
      title: '坂本商店の日常',
      synopsis: '伝説の元殺し屋が、愛する家族と平和な個人商店を守るため再び立ち上がる！',
    },
  },
  'Witch Hat: Silver Solstice': {
    vi: {
      title: 'Mũ Phù Thủy: Đông Chí Bạc',
      synopsis: 'Bí mật về cách phép thuật thực sự vận hành thay đổi vận mệnh của cô thợ may trẻ mãi mãi.',
    },
    ja: {
      title: 'とんがり帽子のアトリエ：銀の冬至',
      synopsis: '魔法の本当の仕組みを知ってしまった仕立て屋の少女の運命が大きく動き出す。',
    },
  },
  'Orb: Movements of the Heavens': {
    vi: {
      title: 'Địa Cầu: Chuyển Động Của Bầu Trời',
      synopsis: 'Các học giả thế kỷ 15 đánh cược cả mạng sống để chứng minh Trái Đất quay quanh Mặt Trời.',
    },
    ja: {
      title: 'チ。―地球の運動について―',
      synopsis: '15世紀の学者たちが、地球が太陽の周りを回るという真理のため命を懸けて挑む。',
    },
  },
  'Medalist on Thin Ice': {
    vi: {
      title: 'Nhà Vô Địch Trên Mặt Băng Mỏng',
      synopsis: 'Huấn luyện viên lận đận và cô bé trượt băng bắt đầu muộn cùng nhau theo đuổi huy chương vàng Olympic.',
    },
    ja: {
      title: 'メダリスト：薄氷の挑戦',
      synopsis: '挫折したコーチと遅咲きの少女が、二人三脚でオリンピックの金メダルを目指す。',
    },
  },
  'Dungeon Meshi: Feast of Legends': {
    vi: {
      title: 'Mỹ Vị Hầm Ngục: Bữa Tiệc Huyền Thoại',
      synopsis: 'Để cứu đồng đội khỏi rồng đỏ, nhóm mạo hiểm giả cháy túi quyết định nấu ăn từ chính quái vật hầm ngục.',
    },
    ja: {
      title: 'ダンジョン飯：伝説の饗宴',
      synopsis: 'レッドドラゴンに食べられた仲間を救うため、一文無しの冒険者たちが魔物を調理して進む！',
    },
  },
  'Clockwork Fox of Kyoto': {
    vi: {
      title: 'Cáo Máy Của Kyoto',
      synopsis: 'Chú cáo cơ khí giúp nữ vu đền thờ sửa chữa những cổ vật bị lãng quên.',
    },
    ja: {
      title: '京都の絡繰狐',
      synopsis: '機械仕掛けの狐が、神社の巫女とともに忘れられた古道具を修復していく和風ミステリー。',
    },
  },
  'Starship Mechanic’s Day Off': {
    vi: {
      title: 'Ngày Nghỉ Của Thợ Máy Phi Thuyền',
      synopsis: 'Sửa động cơ bước nhảy thì dễ; sống sót qua một kỳ nghỉ phép yên bình mới khó.',
    },
    ja: {
      title: '宇宙船整備士の休日',
      synopsis: 'ワープドライブの修理は簡単だが、平和な休暇を過ごすのはそれよりずっと難しい。',
    },
  },
  'Tea House Above the Clouds': {
    vi: {
      title: 'Trà Quán Trên Tầng Mây',
      synopsis: 'Lữ khách leo 10.000 bậc đá để thưởng thức tách trà hé lộ một ký ức tương lai.',
    },
    ja: {
      title: '雲の上の茶館',
      synopsis: '未来の記憶を一つだけ映し出すお茶を求め、旅人たちは一万段の石段を登る。',
    },
  },
  'Phantom Vinyl Collector': {
    vi: {
      title: 'Người Sưu Tầm Đĩa Than Bóng Ma',
      synopsis: 'Săn tìm những đĩa nhạc jazz bị nguyền rủa trong các cửa tiệm ngầm ở Shimokitazawa.',
    },
    ja: {
      title: '下北沢の幻レコード収集家',
      synopsis: '下北沢の地下ショップに眠る、呪われたジャズのレコードを追うオカルト音楽譚。',
    },
  },
  'Alchemist’s Greenhouse': {
    vi: {
      title: 'Nhà Kính Của Nhà Giả Kim',
      synopsis: 'Trồng những loài thảo mộc phát sáng trong khu nhà kính thời Victoria.',
    },
    ja: {
      title: '錬金術師の温室',
      synopsis: 'ヴィクトリア朝のガラス温室で、光り輝く不思議な薬草を育てるロマンスファンタジー。',
    },
  },
  'Sniper in the Snowfield': {
    vi: {
      title: 'Xạ Thủ Giữa Cánh Đồng Tuyết',
      synopsis: 'Cuộc đấu trí tĩnh lặng giữa mùa đông của hai trinh sát huyền thoại vùng lãnh nguyên phương Bắc.',
    },
    ja: {
      title: '雪原の狙撃手',
      synopsis: '極寒のツンドラで繰り広げられる、二人の伝説的斥候による静かな狙撃戦。',
    },
  },
  'Bakery of Lost Letters': {
    vi: {
      title: 'Tiệm Bánh Của Những Lá Thư Thất Lạc',
      synopsis: 'Những tấm bưu thiếp chưa từng được gửi từ thập niên 1980 tìm đường về tiệm bánh nhỏ trong khu phố.',
    },
    ja: {
      title: '迷子の手紙のパン屋さん',
      synopsis: '1980年代に届かなかった絵葉書が、街角の小さなパン屋に次々と舞い込んでくる。',
    },
  },
  'Mecha Fisherman 3000': {
    vi: {
      title: 'Ngư Dân Robot 3000',
      synopsis: 'Điều khiển robot khổng lồ cao 30 mét chỉ để câu cá ngừ cơ khí siêu to.',
    },
    ja: {
      title: 'メカ漁師3000',
      synopsis: '全長30メートルの巨大ロボットを操縦するのは、巨大サイバーマグロを釣るためだけ！',
    },
  },
};

function getLocalizedTitle(manga) {
  if (!manga) return '';
  if (state.uiLang === 'en') return manga.title;
  const entry = MANGA_LOCALIZED[manga.title];
  return (entry && entry[state.uiLang] && entry[state.uiLang].title) || manga.title;
}

function getLocalizedSynopsis(manga) {
  if (!manga) return t('noSynopsis');
  if (state.uiLang === 'en') return manga.synopsis || t('noSynopsis');
  const entry = MANGA_LOCALIZED[manga.title];
  return (entry && entry[state.uiLang] && entry[state.uiLang].synopsis) || manga.synopsis || t('noSynopsis');
}

function getLocalizedTag(tag) {
  if (state.uiLang === 'en') return tag;
  const entry = TAG_I18N[tag];
  return (entry && entry[state.uiLang]) || tag;
}

function formatChapterLabel(chapter) {
  if (state.uiLang === 'en') return chapter;
  const match = chapter.match(/^Ch\.\s*(\d+)\s*-\s*(.+)$/);
  if (!match) return chapter;
  const [, num, sub] = match;
  if (state.uiLang === 'ja') return `第${num}話 - ${sub}`;
  if (state.uiLang === 'vi') return `Chương ${num} - ${sub}`;
  return chapter;
}

function formatRelativeTime(enTime) {
  if (state.uiLang === 'en') return enTime;
  const minMatch = enTime.match(/^(\d+)\s+minutes?\s+ago$/);
  if (minMatch) {
    return state.uiLang === 'ja' ? `${minMatch[1]}分前` : `${minMatch[1]} phút trước`;
  }
  const hrMatch = enTime.match(/^(\d+)\s+hours?\s+ago$/);
  if (hrMatch) {
    return state.uiLang === 'ja' ? `${hrMatch[1]}時間前` : `${hrMatch[1]} giờ trước`;
  }
  return enTime;
}

/* ==========================================================================
   State & Persistence
   ========================================================================== */
const state = {
  heroIndex: 0,
  heroTimer: null,
  langFilter: 'all',
  theme: localStorage.getItem('md_theme') || 'dark',
  uiLang: localStorage.getItem('md_ui_lang') || 'en',
  library: JSON.parse(localStorage.getItem('md_library') || '[]'),
};

function t(key) {
  const dict = I18N[state.uiLang] || I18N.en;
  return dict[key] !== undefined ? dict[key] : I18N.en[key];
}

function applyUiLanguage(lang) {
  if (!I18N[lang]) lang = 'en';
  state.uiLang = lang;
  document.documentElement.setAttribute('lang', lang);
  localStorage.setItem('md_ui_lang', lang);

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const val = t(el.dataset.i18n);
    if (typeof val === 'string') el.textContent = val;
  });

  const searchInput = document.getElementById('searchInput');
  if (searchInput) searchInput.placeholder = t('searchPlaceholder');

  document.querySelectorAll('[data-ui-lang]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.uiLang === lang);
  });

  renderHeroSlide();
  renderLatestUpdates();
  renderCoverCarousel('selfPublishedTrack', SELF_PUBLISHED);
  renderCoverCarousel('seasonalTrack', SEASONAL_TITLES);
  renderCoverCarousel('recentlyAddedTrack', RECENTLY_ADDED);
}

function saveLibrary() {
  localStorage.setItem('md_library', JSON.stringify(state.library));
  updateLibraryBadges();
}

function updateLibraryBadges() {
  const count = state.library.length;
  document.getElementById('libraryCountBadge').textContent = count;
  document.getElementById('dropdownLibraryBadge').textContent = count;
}

/* ==========================================================================
   Theme Management
   ========================================================================== */
function applyTheme(theme) {
  state.theme = theme;
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('md_theme', theme);
  document.querySelectorAll('.theme-pill').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.themeChoice === theme);
  });
}

/* ==========================================================================
   Hero Carousel: Popular New Titles
   ========================================================================== */
function renderHeroDots() {
  const dotsWrap = document.getElementById('heroDots');
  dotsWrap.innerHTML = POPULAR_TITLES.map(
    (_, idx) =>
      `<button class="hero-dot ${idx === state.heroIndex ? 'active' : ''}" data-slide="${idx}" aria-label="Go to slide ${idx + 1}"></button>`
  ).join('');

  dotsWrap.querySelectorAll('.hero-dot').forEach((dot) => {
    dot.addEventListener('click', () => {
      goToHeroSlide(Number(dot.dataset.slide));
      resetHeroAutoplay();
    });
  });
}

function renderHeroSlide() {
  const item = POPULAR_TITLES[state.heroIndex];
  const displayTitle = getLocalizedTitle(item);
  const displaySynopsis = getLocalizedSynopsis(item);
  const slideEl = document.getElementById('heroSlide');
  const backdropEl = document.getElementById('heroBackdrop');

  slideEl.style.opacity = '0.35';
  requestAnimationFrame(() => {
    backdropEl.style.backgroundImage = `url("${item.cover}")`;
    const coverImg = document.getElementById('heroCover');
    coverImg.src = item.cover;
    coverImg.alt = displayTitle;

    document.getElementById('heroTitle').textContent = displayTitle;
    document.getElementById('heroSynopsis').textContent = displaySynopsis;
    document.getElementById('heroAuthor').textContent = item.author;
    document.getElementById('heroCounter').textContent = `NO. ${state.heroIndex + 1}`;

    document.getElementById('heroTags').innerHTML = item.tags
      .map((tag) => {
        const cls =
          tag === 'SUGGESTIVE'
            ? 'tag-pill tag-suggestive'
            : tag === 'AWARD WINNING'
              ? 'tag-pill tag-accent'
              : 'tag-pill';
        return `<span class="${cls}">${escapeXml(getLocalizedTag(tag))}</span>`;
      })
      .join('');

    document.querySelectorAll('.hero-dot').forEach((dot, idx) => {
      dot.classList.toggle('active', idx === state.heroIndex);
    });

    slideEl.style.opacity = '1';
  });
}

function goToHeroSlide(index) {
  state.heroIndex = (index + POPULAR_TITLES.length) % POPULAR_TITLES.length;
  renderHeroSlide();
}

function resetHeroAutoplay() {
  clearInterval(state.heroTimer);
  state.heroTimer = setInterval(() => {
    goToHeroSlide(state.heroIndex + 1);
  }, 6500);
}

/* ==========================================================================
   Latest Updates (4-Column Grid)
   ========================================================================== */
function renderLatestUpdates() {
  const grid = document.getElementById('latestUpdatesGrid');
  const filtered =
    state.langFilter === 'all'
      ? LATEST_UPDATES
      : LATEST_UPDATES.filter((u) => u.lang === state.langFilter);

  const columnsCount = Math.min(4, Math.max(1, Math.ceil(filtered.length / 6)));
  const perCol = Math.ceil(filtered.length / columnsCount);
  const columnsHtml = [];

  for (let c = 0; c < columnsCount; c++) {
    const slice = filtered.slice(c * perCol, (c + 1) * perCol);
    if (!slice.length) continue;

    const itemsHtml = slice
      .map((item) => {
        const flagClass = `lang-${item.lang.toLowerCase()}`;
        const displayTitle = getLocalizedTitle(item);
        const displayChapter = formatChapterLabel(item.chapter);
        return `
          <article class="update-item" data-manga-title="${escapeXml(item.title)}">
            <img class="update-thumb" src="${item.cover}" alt="${escapeXml(displayTitle)}" loading="lazy" />
            <div class="update-meta">
              <div class="update-manga-title" title="${escapeXml(displayTitle)}">${escapeXml(displayTitle)}</div>
              <div class="update-chapter-row">
                <span class="lang-flag ${flagClass}">${item.lang}</span>
                <span class="update-chapter-text" title="${escapeXml(displayChapter)}">${escapeXml(displayChapter)}</span>
              </div>
              <div class="update-footer-row">
                <span class="update-group" title="${escapeXml(item.group)}">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                    <circle cx="9" cy="7" r="4"></circle>
                  </svg>
                  <span>${escapeXml(item.group)}</span>
                </span>
                <span class="update-time">${formatRelativeTime(item.time)}</span>
              </div>
            </div>
          </article>
        `;
      })
      .join('');

    columnsHtml.push(`<div class="update-column">${itemsHtml}</div>`);
  }

  grid.innerHTML = columnsHtml.join('');
  grid.querySelectorAll('.update-item').forEach((el) => {
    el.addEventListener('click', () => {
      const found = ALL_MANGA.find((m) => m.title === el.dataset.mangaTitle);
      if (found) openMangaModal(found);
    });
  });
}

/* ==========================================================================
   Horizontal Cover Carousels
   ========================================================================== */
function renderCoverCarousel(containerId, items) {
  const track = document.getElementById(containerId);
  track.innerHTML = items
    .map((item) => {
      const displayTitle = getLocalizedTitle(item);
      return `
      <article class="cover-card" data-manga-title="${escapeXml(item.title)}" tabindex="0" role="button">
        <div class="cover-card-img-wrap">
          <img class="cover-card-img" src="${item.cover}" alt="${escapeXml(displayTitle)}" loading="lazy" />
          <span class="cover-card-badge">${item.lang}</span>
        </div>
        <div class="cover-card-title" title="${escapeXml(displayTitle)}">${escapeXml(displayTitle)}</div>
      </article>
    `;
    })
    .join('');

  track.querySelectorAll('.cover-card').forEach((card) => {
    const open = () => {
      const found = ALL_MANGA.find((m) => m.title === card.dataset.mangaTitle);
      if (found) openMangaModal(found);
    };
    card.addEventListener('click', open);
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        open();
      }
    });
  });
}

/* ==========================================================================
   Quick Preview Modal & Library Modal
   ========================================================================== */
const modalOverlay = document.getElementById('mangaModal');
const modalBody = document.getElementById('modalBody');

function openMangaModal(manga) {
  const isSaved = state.library.includes(manga.title);
  const displayTitle = getLocalizedTitle(manga);
  const displaySynopsis = getLocalizedSynopsis(manga);
  const tagsHtml = (manga.tags || ['MANGA'])
    .map((tTag) => `<span class="tag-pill">${escapeXml(getLocalizedTag(tTag))}</span>`)
    .join('');

  modalBody.innerHTML = `
    <div class="modal-grid">
      <img class="modal-cover" src="${manga.cover}" alt="${escapeXml(displayTitle)}" />
      <div>
        <h2 class="modal-title" id="modalTitle">${escapeXml(displayTitle)}</h2>
        <div class="modal-author">${escapeXml(manga.author || 'Unknown Author')}</div>
        <div class="modal-stats">
          <span class="modal-stat-accent">★ ${manga.rating || '8.80'}</span>
          <span>⚑ ${manga.follows || '24.5K'} ${t('followsWord')}</span>
          <span>● ${t('statusOngoing')}</span>
        </div>
        <div class="hero-tags">${tagsHtml}</div>
        <p class="modal-synopsis">${escapeXml(displaySynopsis)}</p>
        <div class="modal-actions">
          <button class="btn-primary" id="modalLibraryBtn">
            ${isSaved ? t('inLibrary') : t('addToLibrary')}
          </button>
          <button class="btn-secondary" id="modalDismissBtn">${t('closeBtn')}</button>
        </div>
      </div>
    </div>
  `;

  modalOverlay.hidden = false;

  document.getElementById('modalLibraryBtn').addEventListener('click', () => {
    const idx = state.library.indexOf(manga.title);
    if (idx === -1) {
      state.library.push(manga.title);
    } else {
      state.library.splice(idx, 1);
    }
    saveLibrary();
    openMangaModal(manga);
  });

  document.getElementById('modalDismissBtn').addEventListener('click', closeMangaModal);
}

function openLibraryModal() {
  const savedItems = state.library
    .map((title) => ALL_MANGA.find((m) => m.title === title))
    .filter(Boolean);

  modalBody.innerHTML = `
    <h2 class="modal-title" id="modalTitle">${t('myLibrary')} (${savedItems.length})</h2>
    ${
      savedItems.length === 0
        ? `<p class="modal-synopsis">${t('emptyLibrary')}</p>`
        : `<div class="library-list">
            ${savedItems
              .map(
                (m) => `
              <div class="library-row">
                <img src="${m.cover}" alt="${escapeXml(getLocalizedTitle(m))}" />
                <div class="library-row-info">
                  <div class="update-manga-title">${escapeXml(getLocalizedTitle(m))}</div>
                  <div class="search-result-meta">${escapeXml(m.author || '')} · ★ ${m.rating}</div>
                </div>
                <button class="btn-secondary" data-remove-title="${escapeXml(m.title)}">${t('removeBtn')}</button>
              </div>
            `
              )
              .join('')}
          </div>`
    }
  `;

  modalOverlay.hidden = false;

  modalBody.querySelectorAll('[data-remove-title]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.library = state.library.filter((t) => t !== btn.dataset.removeTitle);
      saveLibrary();
      openLibraryModal();
    });
  });
}

function closeMangaModal() {
  modalOverlay.hidden = true;
}

/* ==========================================================================
   Live Search Dropdown
   ========================================================================== */
function setupSearch() {
  const input = document.getElementById('searchInput');
  const dropdown = document.getElementById('searchDropdown');

  function renderResults(query) {
    const q = query.trim().toLowerCase();
    if (!q) {
      dropdown.hidden = true;
      return;
    }

    const matches = ALL_MANGA.filter(
      (m) =>
        m.title.toLowerCase().includes(q) ||
        getLocalizedTitle(m).toLowerCase().includes(q) ||
        (m.author && m.author.toLowerCase().includes(q)) ||
        (m.tags && m.tags.some((tg) => tg.toLowerCase().includes(q) || getLocalizedTag(tg).toLowerCase().includes(q)))
    ).slice(0, 6);

    if (!matches.length) {
      dropdown.innerHTML = `<div class="search-empty">${escapeXml(t('noSearchMatches')(query))}</div>`;
    } else {
      dropdown.innerHTML = matches
        .map(
          (m) => `
          <button class="search-result-item" data-search-title="${escapeXml(m.title)}">
            <img class="search-result-thumb" src="${m.cover}" alt="${escapeXml(getLocalizedTitle(m))}" />
            <div>
              <div class="search-result-title">${escapeXml(getLocalizedTitle(m))}</div>
              <div class="search-result-meta">${escapeXml(m.author || 'MangaDex')} · ★ ${m.rating || '8.8'}</div>
            </div>
          </button>
        `
        )
        .join('');

      dropdown.querySelectorAll('.search-result-item').forEach((btn) => {
        btn.addEventListener('click', () => {
          const found = ALL_MANGA.find((m) => m.title === btn.dataset.searchTitle);
          if (found) openMangaModal(found);
          dropdown.hidden = true;
          input.blur();
        });
      });
    }

    dropdown.hidden = false;
  }

  input.addEventListener('input', (e) => renderResults(e.target.value));
  input.addEventListener('focus', () => {
    if (input.value.trim()) renderResults(input.value);
  });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('#searchBox')) {
      dropdown.hidden = true;
    }
  });

  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      input.focus();
      input.select();
    } else if (e.key === 'Escape') {
      dropdown.hidden = true;
      closeMangaModal();
      document.getElementById('profileDropdown').hidden = true;
    }
  });
}

/* ==========================================================================
   Sidebar, Topbar, Carousels & Event Wiring
   ========================================================================== */
function setupInteractions() {
  const appShell = document.getElementById('appShell');
  const topbar = document.getElementById('topbar');
  const isMobile = () => window.innerWidth <= 960;

  document.getElementById('sidebarCloseBtn').addEventListener('click', () => {
    if (isMobile()) {
      appShell.classList.remove('mobile-sidebar-open');
    } else {
      appShell.classList.add('sidebar-collapsed');
    }
  });

  document.getElementById('sidebarOpenBtn').addEventListener('click', () => {
    if (isMobile()) {
      appShell.classList.add('mobile-sidebar-open');
    } else {
      appShell.classList.remove('sidebar-collapsed');
    }
  });

  document.getElementById('sidebarBackdrop').addEventListener('click', () => {
    appShell.classList.remove('mobile-sidebar-open');
  });

  // Topbar scroll background
  const onScroll = () => {
    topbar.classList.toggle('scrolled', window.scrollY > 18);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Hero controls
  document.getElementById('heroPrevBtn').addEventListener('click', () => {
    goToHeroSlide(state.heroIndex - 1);
    resetHeroAutoplay();
  });

  document.getElementById('heroNextBtn').addEventListener('click', () => {
    goToHeroSlide(state.heroIndex + 1);
    resetHeroAutoplay();
  });

  const openCurrentHero = () => openMangaModal(POPULAR_TITLES[state.heroIndex]);
  document.getElementById('heroCoverWrap').addEventListener('click', openCurrentHero);
  document.getElementById('heroTitle').addEventListener('click', openCurrentHero);

  const heroSection = document.getElementById('popular-new-titles');
  heroSection.addEventListener('mouseenter', () => clearInterval(state.heroTimer));
  heroSection.addEventListener('mouseleave', resetHeroAutoplay);

  // Language filter for Latest Updates
  document.querySelectorAll('#langFilterPills .filter-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.langFilter = btn.dataset.lang;
      document.querySelectorAll('#langFilterPills .filter-pill').forEach((p) =>
        p.classList.toggle('active', p === btn)
      );
      renderLatestUpdates();
    });
  });

  // Shuffle/refresh Latest Updates
  document.getElementById('shuffleUpdatesBtn').addEventListener('click', () => {
    LATEST_UPDATES.push(LATEST_UPDATES.shift());
    renderLatestUpdates();
  });

  // Horizontal carousel scroll arrows
  document.querySelectorAll('[data-carousel-prev]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const track = document.getElementById(btn.dataset.carouselPrev);
      track.scrollBy({ left: -540, behavior: 'smooth' });
    });
  });

  document.querySelectorAll('[data-carousel-next]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const track = document.getElementById(btn.dataset.carouselNext);
      track.scrollBy({ left: 540, behavior: 'smooth' });
    });
  });

  // Profile / Theme dropdown
  const profileBtn = document.getElementById('profileBtn');
  const profileDropdown = document.getElementById('profileDropdown');

  profileBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const nextHidden = !profileDropdown.hidden;
    profileDropdown.hidden = nextHidden;
    profileBtn.setAttribute('aria-expanded', String(!nextHidden));
  });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('.profile-menu-wrap')) {
      profileDropdown.hidden = true;
      profileBtn.setAttribute('aria-expanded', 'false');
    }
  });

  document.querySelectorAll('.theme-pill').forEach((btn) => {
    btn.addEventListener('click', () => applyTheme(btn.dataset.themeChoice));
  });

  document.querySelectorAll('[data-ui-lang]').forEach((btn) => {
    btn.addEventListener('click', () => applyUiLanguage(btn.dataset.uiLang));
  });

  // Library & Random links
  document.getElementById('openLibraryModalBtn').addEventListener('click', () => {
    profileDropdown.hidden = true;
    openLibraryModal();
  });

  document.getElementById('navLibraryLink').addEventListener('click', (e) => {
    e.preventDefault();
    appShell.classList.remove('mobile-sidebar-open');
    openLibraryModal();
  });

  document.getElementById('navAdvancedSearch').addEventListener('click', (e) => {
    e.preventDefault();
    appShell.classList.remove('mobile-sidebar-open');
    document.getElementById('searchInput').focus();
  });

  document.getElementById('navRandomTitle').addEventListener('click', (e) => {
    e.preventDefault();
    appShell.classList.remove('mobile-sidebar-open');
    const randomManga = ALL_MANGA[Math.floor(Math.random() * ALL_MANGA.length)];
    openMangaModal(randomManga);
  });

  // Modal close
  document.getElementById('modalCloseBtn').addEventListener('click', closeMangaModal);
  modalOverlay.addEventListener('click', (e) => {
    if (e.target === modalOverlay) closeMangaModal();
  });
}

/* ==========================================================================
   Init
   ========================================================================== */
document.addEventListener('DOMContentLoaded', () => {
  applyTheme(state.theme);
  updateLibraryBadges();
  renderHeroDots();
  applyUiLanguage(state.uiLang);
  resetHeroAutoplay();
  setupSearch();
  setupInteractions();
});
