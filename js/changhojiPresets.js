/**
 * Starter templates, Surprise Me combinations, and fun facts for Changhoji (창호지) 3D Studio.
 */

let nextId = 1;
export function makeOrnId() {
  return `orn_${Date.now()}_${nextId++}`;
}

export const CHANGHOJI_FACTS = [
  'Changhoji (창호지) is traditional Korean mulberry paper (hanji) glued onto wooden lattice windows so soft, warm sunlight glows inside!',
  'Hanji paper breathes! It naturally helps keep hanok rooms cool in summer and cozy in winter.',
  'Kkot-sal (꽃살) flower lattice doors in Korean temples feature hand-carved lotus and plum blossoms right where the wooden bars cross!',
  'Gwigap-sal (귀갑살) uses a hexagonal turtle-shell lattice pattern — in Korea, turtles symbolize health and a long life!',
  'Try clicking "🏮 Lantern Glow" at the bottom to see how warm evening light shines through your Changhoji screen!',
  'After 3D printing your lattice frame, you can glue real tissue paper or hanji paper to the flat back to make a glowing window suncatcher!'
];

export const CHANGHOJI_PRESETS = {
  ttisal: {
    key: 'ttisal',
    label: 'Tti-sal Hanok',
    ko: '띠살문',
    frame: {
      width: 64,
      height: 92,
      borderWidth: 5.5,
      frameHeight: 4.5,
      rounded: false,
      loop: false,
      printableBacking: false
    },
    lattice: {
      pattern: 'ttisal',
      cols: 4,
      rows: 6,
      barWidth: 2.2,
      barHeight: 3.4,
      medallion: 'none'
    },
    ornaments: []
  },

  kkotsal: {
    key: 'kkotsal',
    label: 'Kkot-sal Flower',
    ko: '꽃살문',
    frame: {
      width: 66,
      height: 94,
      borderWidth: 5.5,
      frameHeight: 4.6,
      rounded: false,
      loop: false,
      printableBacking: false
    },
    lattice: {
      pattern: 'diagonal',
      cols: 3,
      rows: 5,
      barWidth: 2.2,
      barHeight: 3.2,
      medallion: 'diamond'
    },
    ornaments: [
      {
        shape: 'kkotFlower',
        x: 0,
        z: 0,
        sizeX: 19,
        sizeZ: 19,
        height: 4.8,
        rotation: 0,
        symmetry: 'single'
      },
      {
        shape: 'plumBlossom',
        x: 14,
        z: -24,
        sizeX: 12,
        sizeZ: 12,
        height: 4.4,
        rotation: 0,
        symmetry: 'corners4'
      }
    ]
  },

  hex: {
    key: 'hex',
    label: 'Turtle Hex',
    ko: '귀갑살',
    frame: {
      width: 66,
      height: 90,
      borderWidth: 5.5,
      frameHeight: 4.5,
      rounded: false,
      loop: false,
      printableBacking: false
    },
    lattice: {
      pattern: 'hex',
      cols: 4,
      rows: 6,
      barWidth: 2.2,
      barHeight: 3.4,
      medallion: 'octagon'
    },
    ornaments: [
      {
        shape: 'kkotFlower',
        x: 0,
        z: 0,
        sizeX: 15,
        sizeZ: 15,
        height: 4.5,
        rotation: 0,
        symmetry: 'single'
      }
    ]
  },

  diamond: {
    key: 'diamond',
    label: 'Star Lattice',
    ko: '빗살 격자',
    frame: {
      width: 66,
      height: 92,
      borderWidth: 5.5,
      frameHeight: 4.5,
      rounded: false,
      loop: false,
      printableBacking: false
    },
    lattice: {
      pattern: 'combo',
      cols: 3,
      rows: 5,
      barWidth: 2.0,
      barHeight: 3.2,
      medallion: 'circle'
    },
    ornaments: [
      {
        shape: 'star',
        x: 0,
        z: 0,
        sizeX: 15,
        sizeZ: 15,
        height: 4.6,
        rotation: 0,
        symmetry: 'single'
      },
      {
        shape: 'diamond',
        x: 0,
        z: -27,
        sizeX: 10,
        sizeZ: 13,
        height: 4.2,
        rotation: 0,
        symmetry: 'mirrorZ'
      }
    ]
  },

  taegeuk: {
    key: 'taegeuk',
    label: 'Taegeuk Screen',
    ko: '태극 창',
    frame: {
      width: 68,
      height: 92,
      borderWidth: 5.5,
      frameHeight: 4.6,
      rounded: false,
      loop: false,
      printableBacking: false
    },
    lattice: {
      pattern: 'grid',
      cols: 4,
      rows: 6,
      barWidth: 2.1,
      barHeight: 3.2,
      medallion: 'circle'
    },
    ornaments: [
      {
        shape: 'taegeuk',
        x: 0,
        z: 0,
        sizeX: 21,
        sizeZ: 21,
        height: 4.8,
        rotation: -25,
        symmetry: 'single'
      },
      {
        shape: 'cloud',
        x: 14,
        z: -27,
        sizeX: 13,
        sizeZ: 8,
        height: 4.2,
        rotation: 0,
        symmetry: 'corners4'
      }
    ]
  },

  blank: {
    key: 'blank',
    label: 'Blank Frame',
    ko: '빈 창틀',
    frame: {
      width: 64,
      height: 90,
      borderWidth: 5.5,
      frameHeight: 4.5,
      rounded: false,
      loop: false,
      printableBacking: false
    },
    lattice: {
      pattern: 'none',
      cols: 4,
      rows: 6,
      barWidth: 2.2,
      barHeight: 3.4,
      medallion: 'none'
    },
    ornaments: []
  }
};

export function cloneChanghojiPreset(key) {
  const p = CHANGHOJI_PRESETS[key] || CHANGHOJI_PRESETS.kkotsal;
  return {
    frame: { ...p.frame },
    lattice: { ...p.lattice },
    ornaments: p.ornaments.map((o) => ({ ...o, id: makeOrnId() }))
  };
}

let surpriseBag = [];

export function generateRandomChanghoji() {
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const make = (shape, x, z, sizeX, sizeZ, height = 4.4, rotation = 0, symmetry = 'single') => ({
    id: makeOrnId(),
    shape,
    x,
    z,
    sizeX,
    sizeZ,
    height,
    rotation,
    symmetry
  });

  const baseFrame = (width = 66, height = 92, rounded = false) => ({
    width,
    height,
    borderWidth: 5.5,
    frameHeight: 4.5,
    rounded,
    loop: false,
    printableBacking: false
  });

  const combos = [
    () => ({
      name: '🌸 Royal Temple Kkot-sal',
      frame: baseFrame(68, 94),
      lattice: { pattern: 'diagonal', cols: 3, rows: 5, barWidth: 2.1, barHeight: 3.2, medallion: 'diamond' },
      ornaments: [
        make('kkotFlower', 0, 0, 20, 20, 4.8, 0, 'single'),
        make('plumBlossom', 15, -26, 12, 12, 4.4, 0, 'corners4'),
        make('diamond', 0, -30, 9, 12, 4.2, 0, 'mirrorZ')
      ]
    }),
    () => ({
      name: '🐢 Turtle Shell Blossom',
      frame: baseFrame(68, 90),
      lattice: { pattern: 'hex', cols: 4, rows: 6, barWidth: 2.2, barHeight: 3.3, medallion: 'octagon' },
      ornaments: [
        make('plumBlossom', 0, 0, 17, 17, 4.7, 0, 'single'),
        make('spiral', 16, -24, 10, 10, 4.2, 0, 'corners4')
      ]
    }),
    () => ({
      name: '☁️ Floating Clouds Hanok',
      frame: baseFrame(64, 92),
      lattice: { pattern: 'ttisal', cols: 4, rows: 6, barWidth: 2.2, barHeight: 3.3, medallion: 'circle' },
      ornaments: [
        make('cloud', 0, 0, 19, 12, 4.6, 0, 'single'),
        make('cloud', 13, -26, 13, 8, 4.2, 0, 'corners4')
      ]
    }),
    () => ({
      name: '⭐ Starlight Suncatcher',
      frame: baseFrame(66, 66, true),
      lattice: { pattern: 'combo', cols: 3, rows: 3, barWidth: 2.0, barHeight: 3.2, medallion: 'circle' },
      ornaments: [
        make('star', 0, 0, 17, 17, 4.7, 0, 'single'),
        make('star', 16, -16, 10, 10, 4.3, 0, 'corners4')
      ]
    }),
    () => ({
      name: '❤️ Heart Window Screen',
      frame: baseFrame(64, 88, true),
      lattice: { pattern: 'diagonal', cols: 3, rows: 4, barWidth: 2.1, barHeight: 3.2, medallion: 'circle' },
      ornaments: [
        make('heart', 0, 0, 17, 17, 4.7, 0, 'single'),
        make('heart', 14, -24, 11, 11, 4.3, 0, 'corners4')
      ]
    }),
    () => ({
      name: '🇰🇷 Palace Taegeuk Door',
      frame: baseFrame(68, 94),
      lattice: { pattern: 'ttisal', cols: 4, rows: 6, barWidth: 2.1, barHeight: 3.2, medallion: 'circle' },
      ornaments: [
        make('taegeuk', 0, 0, 22, 22, 4.8, -25, 'single'),
        make('diamond', 16, -28, 9, 12, 4.2, 0, 'corners4')
      ]
    }),
    () => ({
      name: '🌀 Swirling Wind Lattice',
      frame: baseFrame(66, 90),
      lattice: { pattern: 'grid', cols: 4, rows: 6, barWidth: 2.1, barHeight: 3.2, medallion: 'octagon' },
      ornaments: [
        make('spiral', 0, 0, 16, 16, 4.7, 0, 'single'),
        make('spiral', 15, -25, 11, 11, 4.2, 0, 'corners4')
      ]
    }),
    () => ({
      name: '🔷 Diamond Jewel Screen',
      frame: baseFrame(66, 94),
      lattice: { pattern: 'diagonal', cols: 4, rows: 6, barWidth: 2.0, barHeight: 3.2, medallion: 'diamond' },
      ornaments: [
        make('diamond', 0, 0, 14, 19, 4.7, 0, 'single'),
        make('squareFrame', 15, -26, 12, 12, 4.2, 45, 'corners4')
      ]
    }),
    () => ({
      name: '🌺 Twin Blossom Garden',
      frame: baseFrame(64, 92),
      lattice: { pattern: 'grid', cols: 3, rows: 5, barWidth: 2.1, barHeight: 3.2, medallion: 'none' },
      ornaments: [
        make('kkotFlower', 0, -18, 17, 17, 4.7, 0, 'mirrorZ'),
        make('ring', 0, 0, 15, 15, 4.2, 0, 'single')
      ]
    }),
    () => ({
      name: '🏮 Square Lantern Panel',
      frame: baseFrame(72, 72),
      lattice: { pattern: pick(['hex', 'combo', 'grid']), cols: 4, rows: 4, barWidth: 2.1, barHeight: 3.3, medallion: pick(['circle', 'diamond', 'octagon']) },
      ornaments: [
        make(pick(['kkotFlower', 'plumBlossom', 'taegeuk', 'star']), 0, 0, 18, 18, 4.8, 0, 'single')
      ]
    })
  ];

  if (surpriseBag.length === 0) {
    surpriseBag = combos.map((_, i) => i);
    for (let i = surpriseBag.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [surpriseBag[i], surpriseBag[j]] = [surpriseBag[j], surpriseBag[i]];
    }
  }

  return combos[surpriseBag.pop()]();
}
