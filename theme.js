// Switches between deep crimson (default) and purple.
// Load this before the other scripts: it recolours whatever they draw on canvas.
(() => {
  const CRIMSON = {
    '5,0,18': '18,0,4',
    '5,2,10': '10,2,4',
    '5,2,14': '14,2,5',
    '10,2,32': '31,3,9',
    '11,6,20': '20,6,9',
    '12,0,30': '29,1,7',
    '20,8,38': '37,9,15',
    '28,17,48': '47,18,24',
    '29,7,66': '65,8,20',
    '30,4,80': '78,6,21',
    '30,12,62': '61,13,23',
    '34,20,58': '57,21,28',
    '40,0,80': '78,2,16',
    '43,27,69': '68,28,36',
    '49,26,92': '90,28,41',
    '59,16,96': '94,18,32',
    '60,20,126': '99,18,35',
    '60,30,105': '82,26,37',
    '62,38,108': '85,32,43',
    '72,28,138': '108,25,42',
    '92,34,184': '144,30,54',
    '96,42,178': '140,36,57',
    '100,25,150': '118,23,39',
    '100,35,190': '149,31,55',
    '105,45,190': '149,39,61',
    '116,54,216': '120,39,56',
    '118,55,200': '107,43,56',
    '120,45,220': '120,36,53',
    '122,45,240': '139,29,52',
    '122,61,240': '146,32,56',
    '126,62,224': '130,39,57',
    '135,55,220': '124,38,55',
    '138,48,214': '116,38,53',
    '143,61,255': '163,23,51',
    '143,77,255': '171,24,55',
    '146,78,226': '138,41,60',
    '150,80,235': '148,38,59',
    '157,92,255': '179,26,57',
    '163,92,255': '179,26,56',
    '164,92,255': '179,26,56',
    '164,96,255': '181,26,57',
    '164,98,255': '182,26,57',
    '165,75,250': '164,28,53',
    '165,75,255': '170,24,52',
    '168,112,251': '183,31,62',
    '170,110,255': '188,27,59',
    '173,107,255': '187,27,58',
    '176,82,255': '174,25,52',
    '177,118,255': '232,93,120',
    '178,120,225': '150,53,71',
    '180,90,255': '178,25,53',
    '180,108,255': '187,27,57',
    '183,123,255': '232,97,123',
    '190,130,255': '233,102,127',
    '190,150,255': '235,117,141',
    '190,173,223': '199,145,157',
    '194,139,255': '234,109,133',
    '197,155,255': '236,121,144',
    '201,162,255': '237,126,148',
    '205,180,255': '239,140,161',
    '213,203,232': '208,170,178',
    '214,178,255': '238,138,158',
    '214,180,255': '239,140,159',
    '214,184,255': '239,143,162',
    '214,190,255': '240,148,167',
    '216,180,255': '239,140,159',
    '217,182,255': '239,141,160',
    '217,191,255': '240,148,167',
    '225,192,255': '240,149,166',
    '225,200,255': '247,208,216',
    '230,198,255': '246,207,214',
    '230,210,255': '248,217,223',
    '232,205,255': '248,212,219',
    '232,212,255': '249,218,224',
    '233,220,255': '250,225,230',
    '234,214,255': '249,220,226',
    '235,210,255': '248,217,222',
    '235,214,255': '249,220,225',
    '235,215,255': '249,221,226',
    '239,224,255': '250,229,233',
    '239,226,255': '251,230,234',
    '240,228,255': '251,232,236',
    '241,228,255': '251,232,236',
    '241,230,255': '251,234,237',
    '243,232,255': '252,235,239',
    '244,234,255': '252,237,240',
    '245,235,255': '252,238,241',
    '247,239,255': '253,241,244',
    '247,242,255': '253,244,246',
    '251,246,255': '254,247,248',
    '255,240,255': '253,242,243',
    '255,245,255': '254,247,247',
    '255,246,255': '254,247,248',
    '255,248,255': '254,249,250'
  };
  const root = document.documentElement;
  const purple = () => root.dataset.theme === 'purple';
  const hex = c => '#' + c.map(v => (+v).toString(16).padStart(2, '0')).join('');

  // turn a purple colour from the code into the current theme's colour
  function paint(text) {
    if (purple() || typeof text !== 'string') return text;
    return text
      .replace(/(rgba?\(\s*)(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/g,
        (all, open, r, g, b) => CRIMSON[`${r},${g},${b}`] ? open + CRIMSON[`${r},${g},${b}`] : all)
      .replace(/#([0-9a-f]{6})\b/gi, (all, h) => {
        const key = [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)).join();
        return CRIMSON[key] ? hex(CRIMSON[key].split(',')) : all;
      });
  }

  const ctx = CanvasRenderingContext2D.prototype;
  for (const name of ['fillStyle', 'strokeStyle', 'shadowColor']) {
    const { get, set } = Object.getOwnPropertyDescriptor(ctx, name);
    Object.defineProperty(ctx, name, { get, set(value) { set.call(this, paint(value)); } });
  }
  const addStop = CanvasGradient.prototype.addColorStop;
  CanvasGradient.prototype.addColorStop = function (at, color) { addStop.call(this, at, paint(color)); };

  document.addEventListener('DOMContentLoaded', () => {
    const pill = document.getElementById('theme-pill');
    // the small flower pictures are images, so they are repainted separately
    const flowers = [...document.querySelectorAll('img.still')].map(img => [img, decodeURIComponent(img.src)]);
    function repaint() {
      for (const [img, original] of flowers) {
        const [type, ...svg] = original.split(',');
        img.src = type + ',' + encodeURIComponent(paint(svg.join(',')));
      }
      window.dispatchEvent(new Event('themechange'));
    }
    repaint();

    let turn = 45; // the active colour sits at the top left
    pill.addEventListener('animationend', e => { if (e.animationName === 'orb-ripple') pill.classList.remove('burst'); });
    pill.addEventListener('click', () => {
      turn += 540; // one and a half spins brings the other colour round
      pill.querySelector('svg').style.setProperty('--turn', `${turn}deg`);
      pill.classList.remove('burst');
      void pill.offsetWidth;
      pill.classList.add('burst');
      const toPurple = !purple();
      const apply = () => {
        root.dataset.theme = toPurple ? 'purple' : 'crimson';
        pill.setAttribute('aria-checked', String(toPurple));
        repaint();
      };
      // cross-fade where the browser supports it
      if (document.startViewTransition) document.startViewTransition(apply);
      else apply();
    });
  });
})();
