/**
 * Starter templates & procedural randomizer for Sumaksae (수막새) 3D Studio.
 * Coordinates: x (right +), z (down/south +, up/north -), in millimeters.
 */

let nextIdCounter = 1;
export function makeStampId() {
  return `stamp_${Date.now()}_${nextIdCounter++}`;
}

export const FUN_FACTS = [
  'Sumaksae (수막새) are round roof-end tiles that sit on the edge of traditional Korean hanok roofs!',
  'The famous "Silla Smile" Sumaksae in Gyeongju is over 1,300 years old and is called the Smile of Silla (신라의 미소)!',
  'Lotus flowers (연꽃) were the most popular Sumaksae pattern — they symbolize purity, peace, and good luck.',
  'The Taegeukgi (태극기) features the Taegeuk swirl for balance and 4 trigrams: Geon (Heaven), Gon (Earth), Gam (Water), and Ri (Fire)!',
  'In 3D printing, a flat back means your Sumaksae prints cleanly on the build plate with zero supports!',
  'Use 8× Radial symmetry to design a lotus flower in seconds — drag one petal and watch all 8 move together!',
  'Use 2× Mirror symmetry when making a face so both eyes, cheeks, and eyebrows stay perfectly balanced!'
];

export const PRESETS = {
  smile: {
    key: 'smile',
    label: 'Silla Smile',
    ko: '미소',
    base: {
      diameter: 70,
      thickness: 4.0,
      rimStyle: 'smooth',
      rimWidth: 5.0,
      rimHeight: 3.5,
      keychain: false
    },
    stamps: [
      {
        shape: 'eye',
        x: 11.5,
        z: -7,
        sizeX: 13,
        sizeZ: 6,
        height: 3.0,
        rotation: -12,
        symmetry: 'mirror',
        color: '#6C63FF'
      },
      {
        shape: 'arch',
        x: 11.5,
        z: -14.5,
        sizeX: 13,
        sizeZ: 5.5,
        height: 2.5,
        rotation: -8,
        symmetry: 'mirror',
        color: '#34B3A0'
      },
      {
        shape: 'nose',
        x: 0,
        z: 0,
        sizeX: 8.5,
        sizeZ: 11,
        height: 4.5,
        rotation: 0,
        symmetry: 'single',
        color: '#F2994A'
      },
      {
        shape: 'bead',
        x: 16.5,
        z: 4.5,
        sizeX: 7.5,
        sizeZ: 7.5,
        height: 2.5,
        rotation: 0,
        symmetry: 'mirror',
        color: '#FF7A59'
      },
      {
        shape: 'smile',
        x: 0,
        z: 13.5,
        sizeX: 25,
        sizeZ: 11,
        height: 3.4,
        rotation: 0,
        symmetry: 'single',
        color: '#EB5757'
      }
    ]
  },

  lotus: {
    key: 'lotus',
    label: 'Lotus',
    ko: '연꽃',
    base: {
      diameter: 70,
      thickness: 4.0,
      rimStyle: 'pearls',
      rimWidth: 5.5,
      rimHeight: 3.5,
      keychain: false
    },
    stamps: [
      {
        shape: 'cylinder',
        x: 0,
        z: 0,
        sizeX: 16,
        sizeZ: 16,
        height: 3.2,
        rotation: 0,
        symmetry: 'single',
        color: '#F5B841'
      },
      {
        shape: 'bead',
        x: 0,
        z: 0,
        sizeX: 4.2,
        sizeZ: 4.2,
        height: 4.5,
        rotation: 0,
        symmetry: 'single',
        color: '#FF7A59'
      },
      {
        shape: 'bead',
        x: 0,
        z: -5.2,
        sizeX: 3.6,
        sizeZ: 3.6,
        height: 4.4,
        rotation: 0,
        symmetry: 'radial6',
        color: '#FF7A59'
      },
      {
        shape: 'petal',
        x: 0,
        z: -17.5,
        sizeX: 11,
        sizeZ: 16,
        height: 3.6,
        rotation: 0,
        symmetry: 'radial8',
        color: '#F26B5E'
      },
      {
        shape: 'bead',
        x: 8.8,
        z: -21.2,
        sizeX: 4.5,
        sizeZ: 4.5,
        height: 2.8,
        rotation: 0,
        symmetry: 'radial8',
        color: '#5B9DF9'
      }
    ]
  },

  dokkaebi: {
    key: 'dokkaebi',
    label: 'Dokkaebi',
    ko: '도깨비',
    base: {
      diameter: 72,
      thickness: 4.0,
      rimStyle: 'double',
      rimWidth: 5.5,
      rimHeight: 3.8,
      keychain: false
    },
    stamps: [
      {
        shape: 'horn',
        x: 10.5,
        z: -21,
        sizeX: 7.5,
        sizeZ: 12,
        height: 4.2,
        rotation: 18,
        symmetry: 'mirror',
        color: '#EB5757'
      },
      {
        shape: 'brow',
        x: 11.5,
        z: -14,
        sizeX: 15,
        sizeZ: 6.5,
        height: 3.6,
        rotation: 0,
        symmetry: 'mirror',
        color: '#9B51E0'
      },
      {
        shape: 'ring',
        x: 11,
        z: -5.5,
        sizeX: 11.5,
        sizeZ: 11.5,
        height: 3.5,
        rotation: 0,
        symmetry: 'mirror',
        color: '#6C63FF'
      },
      {
        shape: 'bead',
        x: 11,
        z: -5.5,
        sizeX: 5,
        sizeZ: 5,
        height: 4.4,
        rotation: 0,
        symmetry: 'mirror',
        color: '#F2C94C'
      },
      {
        shape: 'nose',
        x: 0,
        z: 1.5,
        sizeX: 9.5,
        sizeZ: 8.5,
        height: 4.8,
        rotation: 180,
        symmetry: 'single',
        color: '#F2994A'
      },
      {
        shape: 'mustache',
        x: 15.5,
        z: 5.5,
        sizeX: 13,
        sizeZ: 6,
        height: 3.2,
        rotation: -12,
        symmetry: 'mirror',
        color: '#5B9DF9'
      },
      {
        shape: 'snarl',
        x: 0,
        z: 15,
        sizeX: 28,
        sizeZ: 14.5,
        height: 4.0,
        rotation: 0,
        symmetry: 'single',
        color: '#E04848'
      }
    ]
  },

  taegeukgi: {
    key: 'taegeukgi',
    label: 'Taegeukgi',
    ko: '태극기',
    base: {
      diameter: 70,
      thickness: 4.0,
      rimStyle: 'double',
      rimWidth: 5.0,
      rimHeight: 3.5,
      keychain: false
    },
    stamps: [
      {
        shape: 'taegeuk',
        x: 0,
        z: 0,
        sizeX: 22,
        sizeZ: 22,
        height: 4.2,
        rotation: -25,
        symmetry: 'single',
        color: '#E04848'
      },
      {
        shape: 'trigramGeon',
        x: -14.5,
        z: -14.5,
        sizeX: 12,
        sizeZ: 8.5,
        height: 3.2,
        rotation: 45,
        symmetry: 'single',
        color: '#272522'
      },
      {
        shape: 'trigramGon',
        x: 14.5,
        z: 14.5,
        sizeX: 12,
        sizeZ: 8.5,
        height: 3.2,
        rotation: 45,
        symmetry: 'single',
        color: '#272522'
      },
      {
        shape: 'trigramGam',
        x: 14.5,
        z: -14.5,
        sizeX: 12,
        sizeZ: 8.5,
        height: 3.2,
        rotation: -45,
        symmetry: 'single',
        color: '#272522'
      },
      {
        shape: 'trigramRi',
        x: -14.5,
        z: 14.5,
        sizeX: 12,
        sizeZ: 8.5,
        height: 3.2,
        rotation: -45,
        symmetry: 'single',
        color: '#272522'
      }
    ]
  },

  sunburst: {
    key: 'sunburst',
    label: 'Sun & Clouds',
    ko: '해와 구름',
    base: {
      diameter: 70,
      thickness: 4.0,
      rimStyle: 'scalloped',
      rimWidth: 5.5,
      rimHeight: 3.5,
      keychain: false
    },
    stamps: [
      {
        shape: 'star',
        x: 0,
        z: 0,
        sizeX: 19,
        sizeZ: 19,
        height: 4.2,
        rotation: 0,
        symmetry: 'single',
        color: '#F2C94C'
      },
      {
        shape: 'teardrop',
        x: 0,
        z: -16.5,
        sizeX: 6.5,
        sizeZ: 11.5,
        height: 3.2,
        rotation: 0,
        symmetry: 'radial8',
        color: '#F2994A'
      },
      {
        shape: 'cloud',
        x: 0,
        z: -24,
        sizeX: 13,
        sizeZ: 7.5,
        height: 2.8,
        rotation: 0,
        symmetry: 'radial4',
        color: '#5B9DF9'
      }
    ]
  },

  blank: {
    key: 'blank',
    label: 'Blank Tile',
    ko: '빈 기와',
    base: {
      diameter: 70,
      thickness: 4.0,
      rimStyle: 'smooth',
      rimWidth: 5.0,
      rimHeight: 3.5,
      keychain: false
    },
    stamps: []
  }
};

export function clonePreset(key) {
  const preset = PRESETS[key] || PRESETS.lotus;
  return {
    base: { ...preset.base },
    stamps: preset.stamps.map((s) => ({ ...s, id: makeStampId() }))
  };
}

/**
 * Generates a fun, balanced, 3D-printable random Sumaksae for instant brainstorming!
 * Uses a shuffle bag across 12 distinct combinations so students see fresh ideas every click.
 */
let surpriseBag = [];

export function generateRandomPreset() {
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const rimStyles = ['smooth', 'pearls', 'scalloped', 'double'];
  const colors = ['#F26B5E', '#F5B841', '#5B9DF9', '#34B3A0', '#9B51E0', '#FF7A59', '#E84393'];

  const make = (shape, x, z, sizeX, sizeZ, height, rotation = 0, symmetry = 'single') => ({
    id: makeStampId(),
    shape,
    x,
    z,
    sizeX,
    sizeZ,
    height,
    rotation,
    symmetry,
    color: pick(colors)
  });

  const base = (rimStyle = pick(rimStyles), rimWidth = 5.0, rimHeight = 3.5) => ({
    diameter: 70,
    thickness: 4.0,
    rimStyle,
    rimWidth,
    rimHeight,
    keychain: false
  });

  const combos = [
    // 1. Fire Mane Dokkaebi
    () => ({
      name: '🔥 Fire Mane Dokkaebi',
      base: base('double', 5.2, 3.8),
      stamps: [
        make('flame', 0, -23, 6.5, 10, 3.0, 0, 'radial12'),
        make('brow', 10.5, -12, 13.5, 5.5, 3.6, 0, 'mirror'),
        make('ring', 10, -4.5, 10, 10, 3.4, 0, 'mirror'),
        make('bead', 10, -4.5, 4.5, 4.5, 4.3, 0, 'mirror'),
        make('nose', 0, 2, 8.5, 7.5, 4.5, 180, 'single'),
        make('snarl', 0, 13.5, 25, 13, 3.9, 0, 'single')
      ]
    }),

    // 2. Double-Layer Royal Lotus
    () => ({
      name: '🪷 Double-Layer Royal Lotus',
      base: base('pearls', 5.2, 3.5),
      stamps: [
        make('cylinder', 0, 0, 13, 13, 3.4, 0, 'single'),
        make('bead', 0, 0, 4, 4, 4.6, 0, 'single'),
        make('bead', 0, -4.2, 3, 3, 4.5, 0, 'radial6'),
        make('petal', 0, -12.5, 8.5, 11, 3.8, 0, 'radial6'),
        make('petal', 5.2, -19.5, 8.5, 13, 3.1, 15, 'radial12'),
        make('diamond', 0, -22, 4.5, 6, 2.8, 0, 'radial6')
      ]
    }),

    // 3. Taegeuk & Lotus Crown
    () => ({
      name: '🇰🇷 Taegeuk & Lotus Crown',
      base: base(pick(['double', 'pearls']), 5.0, 3.5),
      stamps: [
        make('taegeuk', 0, 0, 21, 21, 4.2, -25, 'single'),
        make(pick(['petal', 'flame']), 0, -19.5, 9, 13, 3.3, 0, 'radial8'),
        make('bead', 8.2, -20.5, 4.5, 4.5, 3.0, 0, 'radial8')
      ]
    }),

    // 4. Sky & Cloud Castle
    () => ({
      name: '☁️ Sky & Cloud Castle',
      base: base('smooth', 5.0, 3.5),
      stamps: [
        make(pick(['star', 'spiral']), 0, 0, 17, 17, 4.2, 0, 'single'),
        make('cloud', 0, -17.5, 14, 8.5, 3.4, 0, 'radial6'),
        make('arch', 10.5, -19, 10, 6, 2.8, 30, 'radial6'),
        make('teardrop', 0, -24.5, 4.5, 7, 2.7, 180, 'radial6')
      ]
    }),

    // 5. Ocean Wave Swirl
    () => ({
      name: '🌊 Ocean Wave Swirl',
      base: base('smooth', 5.0, 3.6),
      stamps: [
        make('spiral', 0, 0, 16, 16, 4.2, 0, 'single'),
        make('arch', 0, -15, 13, 8, 3.4, 0, 'radial6'),
        make('teardrop', 9.5, -17.5, 6, 10, 3.2, 25, 'radial6'),
        make('bead', 0, -23.5, 4.2, 4.2, 2.8, 0, 'radial12')
      ]
    }),

    // 6. Sweet Heart Garden
    () => {
      const ringSym = pick(['radial6', 'radial8']);
      return {
        name: '❤️ Sweet Heart Garden',
        base: base('scalloped', 5.4, 3.5),
        stamps: [
          make(pick(['heart', 'star', 'bead']), 0, 0, 15, 15, 4.2, 0, 'single'),
          make('heart', 0, -17, ringSym === 'radial8' ? 10 : 12, 12, 3.5, 180, ringSym),
          make('bead', 8.5, -20.5, 4.5, 4.5, 2.9, 0, ringSym)
        ]
      };
    },

    // 7. Cosmic Starburst
    () => ({
      name: '⭐ Cosmic Starburst',
      base: base('pearls', 5.0, 3.5),
      stamps: [
        make('ring', 0, 0, 22, 22, 3.0, 0, 'single'),
        make('star', 0, 0, 16, 16, 4.4, 0, 'single'),
        make('diamond', 0, -18.5, 7, 13, 3.5, 0, 'radial8'),
        make('star', 8.5, -19.5, 6.5, 6.5, 3.1, 0, 'radial8')
      ]
    }),

    // 8. Whiskered Guardian
    () => ({
      name: '🐲 Whiskered Guardian',
      base: base('double', 5.2, 3.7),
      stamps: [
        make('horn', 10, -20.5, 7, 11.5, 4.0, 18, 'mirror'),
        make('brow', 11, -13, 14, 6, 3.6, 0, 'mirror'),
        make('eye', 10.5, -5.5, 12, 6, 3.4, -10, 'mirror'),
        make('nose', 0, 1, 9, 8.5, 4.6, 180, 'single'),
        make('mustache', 15, 5.5, 14, 6.5, 3.5, -8, 'mirror'),
        make('openMouth', 0, 15, 24, 12.5, 3.6, 0, 'single'),
        make('bead', 0, 15.5, 6.5, 6.5, 3.0, 0, 'single')
      ]
    }),

    // 9. Geometric Kite Compass
    () => ({
      name: '🪁 Geometric Kite Compass',
      base: base('double', 5.0, 3.5),
      stamps: [
        make('ring', 0, 0, 16, 16, 3.8, 0, 'single'),
        make('diamond', 0, 0, 10, 10, 4.4, 0, 'single'),
        make('diamond', 0, -17.5, 9, 14, 3.6, 0, 'radial4'),
        make('trigramGeon', 13.5, -13.5, 10, 7, 3.0, -45, 'radial4'),
        make('bead', 0, -24.5, 4, 4, 3.0, 0, 'radial8')
      ]
    }),

    // 10. Happy Star-Eyed Smile
    () => ({
      name: '😸 Happy Star-Eyed Smile',
      base: base(pick(['scalloped', 'pearls']), 5.2, 3.5),
      stamps: [
        make('cloud', 0, -19.5, 18, 9, 3.4, 0, 'single'),
        make(pick(['star', 'heart']), 11.5, -6, 11.5, 11.5, 3.6, 0, 'mirror'),
        make('bead', 0, 1.5, 7, 7, 4.2, 0, 'single'),
        make('spiral', 17, 5, 8, 8, 2.8, 0, 'mirror'),
        make('smile', 0, 14, 24, 11, 3.6, 0, 'single')
      ]
    }),

    // 11. Classic Procedural Face
    () => {
      const eyeShape = pick(['eye', 'bead', 'star', 'ring', 'heart']);
      return {
        name: '😊 Playful Mask Tile',
        base: base(pick(rimStyles), 5.0, 3.5),
        stamps: [
          make(eyeShape, 11 + Math.random() * 2.5, -7.5, 11, eyeShape === 'eye' ? 6 : 11, 3.4, 0, 'mirror'),
          make(pick(['nose', 'bead', 'heart']), 0, 1, 8, 9, 4.2, 0, 'single'),
          make(pick(['smile', 'snarl', 'openMouth']), 0, 14, 24 + Math.random() * 4, 12, 3.6, 0, 'single'),
          make(pick(['cloud', 'horn', 'flame', 'brow', 'star']), 11, -18.5, 11, 8, 3.2, 0, 'mirror')
        ]
      };
    },

    // 12. Classic Procedural Mandala
    () => {
      const symMain = pick(['radial6', 'radial8', 'radial12']);
      const centerShape = pick(['star', 'bead', 'cylinder', 'ring', 'heart', 'spiral', 'taegeuk']);
      const mainMotif = pick(['petal', 'teardrop', 'flame', 'diamond', 'spiral', 'heart', 'cloud', 'arch', 'star']);
      const accentMotif = pick(['bead', 'star', 'teardrop', 'diamond']);
      return {
        name: '✨ Mystery Radial Mandala',
        base: base(pick(rimStyles), 5.2, 3.5),
        stamps: [
          make(centerShape, 0, 0, 16, 16, 4.0, 0, 'single'),
          make(mainMotif, 0, -17.5, symMain === 'radial12' ? 8 : 11, 14, 3.5, 0, symMain),
          make(accentMotif, 9, -21, 5.5, 5.5, 2.8, 0, symMain === 'radial12' ? 'radial6' : symMain)
        ]
      };
    }
  ];

  // Refill & shuffle the bag when empty so students see all 12 ideas without repeats!
  if (surpriseBag.length === 0) {
    surpriseBag = combos.map((_, i) => i);
    for (let i = surpriseBag.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [surpriseBag[i], surpriseBag[j]] = [surpriseBag[j], surpriseBag[i]];
    }
  }

  const idx = surpriseBag.pop();
  return combos[idx]();
}
