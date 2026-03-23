/** @type {import('tailwindcss').Config} */
const plugin = require('tailwindcss/plugin');

/**
 * Text Stroke Plugin
 * Adds support for text-stroke-width and text-stroke-color
 * Usage:
 * text-stroke-1, text-stroke-2, text-stroke-[3px] (Width)
 * text-stroke-white, text-stroke-red-500, text-stroke-[#bada55], text-stroke-red-500/50 (Color)
 */
const textStrokePlugin = plugin(function ({ matchUtilities, theme }) {
  // Text Stroke Width
  matchUtilities(
    {
      'text-stroke': (value) => ({
        '-webkit-text-stroke-width': value,
      }),
    },
    { values: theme('textStrokeWidth'), type: 'length' }
  );

  // Text Stroke Color
  matchUtilities(
    {
      'text-stroke': (value) => ({
        '-webkit-text-stroke-color': value,
      }),
    },
    { values: theme('colors'), type: 'color' }
  );
});

/**
 * Glow Effect Plugin
 */
const glowPlugin = plugin(function ({ matchUtilities, theme }) {
  const colors = flattenColors(theme('colors'));
  // Text glow effect utilities
  matchUtilities(
    {
      'text-glow': (value) => ({
        'text-shadow': `0 0 var(--text-glow-size, 10px) ${value}`,
      }),
    },
    { values: colors }
  );

  // Text glow size utilities
  matchUtilities(
    {
      'text-glow': (value) => ({
        '--text-glow-size': value,
      }),
    },
    {
      values: theme('textGlowSizes'),
      type: ['length']
    }
  );
  // Box glow effect utilities
  matchUtilities(
    {
      'glow': (value) => ({
        'box-shadow': `0 0 var(--glow-size, 20px) ${value}`,
        'filter': 'drop-shadow(0 0 var(--glow-size, 20px) ' + value + ')',
      }),
    },
    { values: colors }
  );

  // Glow size utilities (for box glow)
  matchUtilities(
    {
      'glow': (value) => ({
        '--glow-size': value,
      }),
    },
    {
      values: theme('glowSizes'),
      type: ['length']
    }
  );

  // Re-added Text glow size utilities to ensure consistency if defined twice in original
  matchUtilities(
    {
      'text-glow': (value) => ({
        '--text-glow-size': value,
      }),
    },
    {
      values: theme('textGlowSizes'),
      type: ['length']
    }
  );
});

/**
 * Radial Gradient Plugin
 */
const radialGradientPlugin = plugin(
  function ({ matchUtilities, theme }) {
    matchUtilities(
      {
        'bg-radient': (value) => ({
          'background-image': `radial-gradient(${value}, var(--tw-gradient-stops))`,
        }),
      },
      { values: theme('radialGradients') }
    );
  },
  {
    theme: {
      radialGradients: _presets(),
    },
  }
);

function _presets() {
  const shapes = ['circle', 'ellipse'];
  const pos = {
    c: 'center',
    t: 'top',
    b: 'bottom',
    l: 'left',
    r: 'right',
    tl: 'top left',
    tr: 'top right',
    bl: 'bottom left',
    br: 'bottom right',
  };
  let result = {};
  for (const shape of shapes)
    for (const [posName, posValue] of Object.entries(pos))
      result[`${shape}-${posName}`] = `${shape} at ${posValue}`;
  return result;
}

function flattenColors(colors, prefix = '') {
  let result = {};
  for (const [key, value] of Object.entries(colors || {})) {
    if (typeof value === 'string') {
      result[prefix ? `${prefix}-${key}` : key] = value;
    } else if (typeof value === 'object') {
      Object.assign(result, flattenColors(value, prefix ? `${prefix}-${key}` : key));
    }
  }
  return result;
}

/**
 * Corner & Center Border Plugin + Margin support
 */
const cornerAndCenterBorderPlugin = plugin(function ({ matchUtilities, theme, addBase }) {
  addBase({
    '.corner-borders': {
      position: 'relative',
    },
    '.corner-borders::before': {
      content: '""',
      position: 'absolute',
      inset: 'var(--border-inset, 0)', // To control this inset, add a custom property `--border-inset` to the element
      pointerEvents: 'none',
      zIndex: '1',

      // 12 layers
      backgroundImage:
        'var(--corner-tl-h, none), var(--corner-tl-v, none), var(--corner-tr-h, none), var(--corner-tr-v, none), ' +
        'var(--corner-bl-h, none), var(--corner-bl-v, none), var(--corner-br-h, none), var(--corner-br-v, none), ' +
        'var(--corner-tc-h, none), var(--corner-rc-v, none), var(--corner-bc-h, none), var(--corner-lc-v, none)',
      backgroundRepeat: 'no-repeat',

      // Positions adjusted with per-corner margin variables
      backgroundPosition:
        // tl-h, tl-v
        'calc(0px - var(--corner-tl-margin, 0px)) calc(0px - var(--corner-tl-margin, 0px)), ' +
        'calc(0px - var(--corner-tl-margin, 0px)) calc(0px - var(--corner-tl-margin, 0px)), ' +
        // tr-h, tr-v
        'calc(100% + var(--corner-tr-margin, 0px)) calc(0px - var(--corner-tr-margin, 0px)), ' +
        'calc(100% + var(--corner-tr-margin, 0px)) calc(0px - var(--corner-tr-margin, 0px)), ' +
        // bl-h, bl-v
        'calc(0px - var(--corner-bl-margin, 0px)) calc(100% + var(--corner-bl-margin, 0px)), ' +
        'calc(0px - var(--corner-bl-margin, 0px)) calc(100% + var(--corner-bl-margin, 0px)), ' +
        // br-h, br-v
        'calc(100% + var(--corner-br-margin, 0px)) calc(100% + var(--corner-br-margin, 0px)), ' +
        'calc(100% + var(--corner-br-margin, 0px)) calc(100% + var(--corner-br-margin, 0px)), ' +
        // tc-h
        'center calc(0px - var(--corner-tc-margin, 0px)), ' +
        // rc-v
        'calc(100% + var(--corner-rc-margin, 0px)) center, ' +
        // bc-h
        'center calc(100% + var(--corner-bc-margin, 0px)), ' +
        // lc-v
        'calc(0px - var(--corner-lc-margin, 0px)) center',

      backgroundSize:
        // tl-h, tl-v
        'var(--corner-tl-size, var(--corner-size)) var(--corner-tl-thickness, var(--corner-thickness)), ' +
        'var(--corner-tl-thickness, var(--corner-thickness)) var(--corner-tl-size, var(--corner-size)), ' +
        // tr-h, tr-v
        'var(--corner-tr-size, var(--corner-size)) var(--corner-tr-thickness, var(--corner-thickness)), ' +
        'var(--corner-tr-thickness, var(--corner-thickness)) var(--corner-tr-size, var(--corner-size)), ' +
        // bl-h, bl-v
        'var(--corner-bl-size, var(--corner-size)) var(--corner-bl-thickness, var(--corner-thickness)), ' +
        'var(--corner-bl-thickness, var(--corner-thickness)) var(--corner-bl-size, var(--corner-size)), ' +
        // br-h, br-v
        'var(--corner-br-size, var(--corner-size)) var(--corner-br-thickness, var(--corner-thickness)), ' +
        'var(--corner-br-thickness, var(--corner-thickness)) var(--corner-br-size, var(--corner-size)), ' +
        // tc-h
        'var(--corner-tc-size, var(--corner-size)) var(--corner-tc-thickness, var(--corner-thickness)), ' +
        // rc-v
        'var(--corner-rc-thickness, var(--corner-thickness)) var(--corner-rc-size, var(--corner-size)), ' +
        // bc-h
        'var(--corner-bc-size, var(--corner-size)) var(--corner-bc-thickness, var(--corner-thickness)), ' +
        // lc-v
        'var(--corner-lc-thickness, var(--corner-thickness)) var(--corner-lc-size, var(--corner-size))',

      '--corner-size': '1.5rem',
      '--corner-thickness': '2px',
      '--corner-gap': '6px',

      // Default margins
      '--corner-tl-margin': '0px',
      '--corner-tr-margin': '0px',
      '--corner-bl-margin': '0px',
      '--corner-br-margin': '0px',
    },
    '.corner-borders.debug::before': {
      outline: '1px dashed rgba(255,0,0,0.35)',
    },
  });

  const colors = flattenColors(theme('colors'));

  const posMap = {
    tl: { hVar: '--corner-tl-h', vVar: '--corner-tl-v', hDir: 'to right', vDir: 'to bottom' },
    tr: { hVar: '--corner-tr-h', vVar: '--corner-tr-v', hDir: 'to left', vDir: 'to bottom' },
    bl: { hVar: '--corner-bl-h', vVar: '--corner-bl-v', hDir: 'to right', vDir: 'to top' },
    br: { hVar: '--corner-br-h', vVar: '--corner-br-v', hDir: 'to left', vDir: 'to top' },
    tc: { hVar: '--corner-tc-h', hDir: 'to right' },
    rc: { vVar: '--corner-rc-v', vDir: 'to bottom' },
    bc: { hVar: '--corner-bc-h', hDir: 'to right' },
    lc: { vVar: '--corner-lc-v', vDir: 'to bottom' },
  };

  const patterns = {
    solid: (dir, color) => `linear-gradient(${dir}, ${color}, ${color})`,
    dashed: (dir, color) => `repeating-linear-gradient(${dir}, ${color} 0 var(--corner-thickness), transparent var(--corner-thickness) calc(var(--corner-thickness) + var(--corner-gap)))`,
    dotted: (dir, color) => `repeating-linear-gradient(${dir}, ${color} 0 var(--corner-thickness), transparent var(--corner-thickness) calc(var(--corner-thickness) * 1.8 + var(--corner-gap)))`,
    double: (dir, color) => `repeating-linear-gradient(${dir}, ${color} 0 var(--corner-thickness), transparent var(--corner-thickness) calc(var(--corner-thickness) * 1.5), ${color} calc(var(--corner-thickness) * 1.5) calc(var(--corner-thickness) * 2.5))`,
    groove: (dir, color) => `linear-gradient(${dir}, ${color} 25%, transparent 25%, transparent 50%, ${color} 50%, ${color} 75%, transparent 75%)`,
    ridge: (dir, color) => `linear-gradient(${dir}, transparent 25%, ${color} 25%, ${color} 50%, transparent 50%, transparent 75%, ${color} 75%)`,
    inset: (dir, color) => `linear-gradient(${dir}, ${color} 50%, transparent 50%)`,
    outset: (dir, color) => `linear-gradient(${dir}, transparent 50%, ${color} 50%)`,
    wave: (dir, color) => `repeating-linear-gradient(${dir}, ${color} 0 4px, transparent 4px 8px)`,
    zigzag: (dir, color) => `repeating-linear-gradient(${dir}, ${color} 0 2px, transparent 2px 4px)`,
    fade: (dir, color) => `linear-gradient(${dir}, ${color}, transparent)`,
    shadow: (dir, color) => `linear-gradient(${dir}, rgba(0,0,0,0.5), ${color})`,
  };

  Object.entries(posMap).forEach(([abbr, conf]) => {
    // shorthand solid
    matchUtilities(
      {
        [`border-${abbr}`]: (value) => {
          const out = {};
          if (conf.hVar) out[conf.hVar] = patterns.solid(conf.hDir, value);
          if (conf.vVar) out[conf.vVar] = patterns.solid(conf.vDir, value);
          return out;
        },
      },
      { values: colors }
    );

    // style variants
    Object.entries(patterns).forEach(([name, generator]) => {
      matchUtilities(
        {
          [`border-${abbr}-${name}`]: (value) => {
            const out = {};
            if (conf.hVar) out[conf.hVar] = generator(conf.hDir, value);
            if (conf.vVar) out[conf.vVar] = generator(conf.vDir, value);
            return out;
          },
        },
        { values: colors }
      );
    });

    // size
    matchUtilities(
      {
        [`border-${abbr}-size`]: (value) => ({ [`--corner-${abbr}-size`]: value }),
      },
      { values: theme('borderCornerSizes'), type: ['length', 'percentage'] }
    );

    // thickness
    matchUtilities(
      {
        [`border-${abbr}-thickness`]: (value) => ({ [`--corner-${abbr}-thickness`]: value }),
      },
      { values: theme('borderCornerThickness'), type: ['length', 'percentage'] }
    );

    // NEW: margin
    matchUtilities(
      {
        [`border-${abbr}-margin`]: (value) => ({ [`--corner-${abbr}-margin`]: value }),
      },
      { values: theme('borderCornerMargins'), type: ['length', 'percentage'] }
    );
  });

  // global helpers
  matchUtilities(
    {
      'border-corner': (value) => ({ '--corner-size': value }),
    },
    { values: theme('borderCornerSizes'), type: ['length', 'percentage'] }
  );

  matchUtilities(
    {
      'border-corner-thickness': (value) => ({ '--corner-thickness': value }),
    },
    { values: theme('borderCornerThickness'), type: ['length', 'percentage'] }
  );

  matchUtilities(
    {
      'border-corner-gap': (value) => ({ '--corner-gap': value }),
    },
    { values: theme('borderCornerGaps'), type: ['length', 'percentage'] }
  );

  // border inset control
  matchUtilities(
    {
      'border-inset': (value) => ({ '--border-inset': value }),
    },
    { values: theme('spacing'), type: ['length', 'percentage'] }
  );
});

module.exports = {
  content: ['./index.html', './src/**/*.{vue,js,ts,jsx,tsx,astro}'],
  theme: {
    extend: {
      // NEW: Added this section for default stroke widths
      textStrokeWidth: {
        DEFAULT: '1px',
        0: '0',
        1: '1px',
        2: '2px',
        3: '3px',
        4: '4px',
        5: '5px',
      },
      borderCornerSizes: {
        1: '0.75rem',
        2: '1.5rem',
        3: '2.25rem',
        4: '3rem',
      },
      borderCornerThickness: {
        1: '1px',
        2: '2px',
        3: '3px',
        4: '4px',
      },
      borderCornerGaps: {
        1: '4px',
        2: '8px',
        3: '12px',
      },
      borderCornerMargins: {
        1: '2px',
        2: '4px',
        3: '6px',
        4: '8px',
      },
      glowSizes: {
        1: '5px',
        2: '10px',
        3: '15px',
        4: '20px',
        5: '25px',
        6: '30px',
        7: '35px',
        8: '40px',
      },
      textGlowSizes: {
        1: '2px',
        2: '4px',
        3: '6px',
        4: '8px',
        5: '10px',
        6: '12px',
        7: '15px',
        8: '20px',
      },
      fontFamily: {
        sans: ['gilroy-bold', 'sans-serif'],
        sfpro: ['SF Pro Display', 'sans-serif'],
        norican: ['Norican', 'cursive'],
        puristamedium: ['Purista Medium', 'sans-serif'],
        puristasemibold: ['Purista SemiBold', 'sans-serif'],
        montserrat: ['Montserrat', 'sans-serif'],
        'soloist'
          : ['Soloist', 'sans-serif'],
        'soloist-3d': ['Soloist 3D', 'sans-serif'],
        'soloist-academy': ['Soloist Academy', 'sans-serif'],
        'soloist-chrome': ['Soloist Chrome', 'sans-serif'],
        'soloist-gradient': ['Soloist Gradient', 'sans-serif'],
        'soloist-halftone': ['Soloist Halftone', 'sans-serif'],
        'soloist-halftone-2': ['Soloist Halftone 2', 'sans-serif'],
        'soloist-laser': ['Soloist Laser', 'sans-serif'],
        'soloist-straight': ['Soloist Straight', 'sans-serif'],
        'soloist-title': ['Soloist Title', 'sans-serif'],
        'soloist-condensed': ['Soloist Condensed', 'sans-serif'],
        'soloist-expanded': ['Soloist Expanded', 'sans-serif'],
        'soloist-extra-italic': ['Soloist Extra-Italic', 'sans-serif'],
        'soloist-italic': ['Soloist Italic', 'sans-serif'],
        'soloist-laser-italic': ['Soloist Laser Italic', 'sans-serif'],
        'soloist-leftalic': ['Soloist Leftalic', 'sans-serif'],
        'soloist-outline': ['Soloist Outline', 'sans-serif'],
        agencyfb: ['Agency FB', 'sans-serif'],
        'thud-w01-medium': ['Thud W01 Medium', 'sans-serif'],
        'thud-w01-bold': ['Thud W01 Bold', 'sans-serif'],
        'nfl': ['NFL Chargers 2007', 'sans-serif'],
        'meie-script': ['Meie Script', 'cursive'],
        'paint-brush-script': ['Paint Brush Script', 'cursive'],
        'cemong-lebay': ['Cemong Lebay', 'cursive'],
        'gilroy-bold': ['Gilroy-Bold', 'sans-serif'],
        'gilroy-heavy': ['Gilroy-Heavy', 'sans-serif'],
        'gilroy-light': ['Gilroy-Light', 'sans-serif'],
        'gilroy-medium': ['Gilroy-Medium', 'sans-serif'],
        'gilroy-regular': ['Gilroy-Regular', 'sans-serif'],
        'street-graffity': ['Street Graffity', 'cursive'],
        'streetmark': ['Streetmark', 'cursive'],
        'rem': ['REM', 'sans-serif'],
        'dinpro-bold': ['DINPro-Bold', 'sans-serif'],
        'readex-pro': ['Readex Pro', 'sans-serif'],
        'zurich-cn-bt': ['Zurich CN BT', 'sans-serif'],
        'yasmin': ['Yasmin', 'cursive'],
        'brigends-expanded': ['Brigends Expanded', 'sans-serif'],
        'eurostile': ['Chakra Petch', 'sans-serif'],
        'chakra-petch': ['Chakra Petch', 'sans-serif'],
        'tank-lite': ['TankLite-Regular', 'sans-serif'],
        'poppins': ['Poppins', 'sans-serif'],
        'titillium-web': ['Titillium Web', 'sans-serif'],
        'futura-condensed-pt': ['Futura Condensed PT', 'sans-serif'],
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-in-out',
        'fade-from-bottom': 'fadeFromBottom 0.2s ease-in-out',
        'appear-from-bottom-phone': 'appearFromBottomPhone 0.5s ease-in-out',
        'appear-radio': 'appearRadio 0.2s ease-in-out',
        'disappear-radio': 'disappearRadio 0.2s ease-in-out',
        'zoom-in-out': 'zoomInOut 1s ease-in-out infinite forwards',
        'appear-zoom-out': 'appearZoomOut 3s ease-in-out forwards',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        fadeFromBottom: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        appearFromBottomPhone: {
          '0%': { opacity: '1', transform: 'translateY(900px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        appearRadio: {
          '0%': { opacity: '0', transform: 'translateY(500px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        disappearRadio: {
          '0%': { opacity: '1', transform: 'translateY(0)' },
          '100%': { opacity: '0', transform: 'translateY(500px)' },
        },
        zoomInOut: {
          '0%': { transform: 'scale(1)' },
          '50%': { transform: 'scale(1.1)' },
          '100%': { transform: 'scale(1)' },
        },
        appearZoomOut: {
          '0%': { opacity: '0', transform: 'scale(5)' },
          '100%': { opacity: '1', transform: 'scale(3)' },
        },
      },
    },
  },
  // NEW: Added textStrokePlugin to the plugins array
  plugins: [textStrokePlugin, glowPlugin, radialGradientPlugin, cornerAndCenterBorderPlugin],
};
