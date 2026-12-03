/* Original, art-directed product renders drawn as inline SVG.
   Resolution-independent, ~2 KB each, no image requests. */
window.Render = (function () {
  let uid = 0;

  function hexToRgb(hex) {
    const h = hex.replace('#', '');
    return [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16));
  }
  function rgbToHex(r, g, b) {
    return '#' + [r, g, b].map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
  }
  // amt > 0 lightens toward white, amt < 0 darkens toward black
  function tone(hex, amt) {
    const [r, g, b] = hexToRgb(hex);
    if (amt >= 0) return rgbToHex(r + (255 - r) * amt, g + (255 - g) * amt, b + (255 - b) * amt);
    return rgbToHex(r * (1 + amt), g * (1 + amt), b * (1 + amt));
  }
  function luminance(hex) {
    const [r, g, b] = hexToRgb(hex).map(v => v / 255);
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }

  // Cylindrical shading gradient: dark edges, soft specular band.
  function cyl(id, base, strength) {
    const s = strength || 1;
    return `<linearGradient id="${id}" x1="0" x2="1" y1="0" y2="0">
      <stop offset="0" stop-color="${tone(base, -0.16 * s)}"/>
      <stop offset="0.14" stop-color="${tone(base, -0.02 * s)}"/>
      <stop offset="0.3" stop-color="${tone(base, 0.34 * s)}"/>
      <stop offset="0.42" stop-color="${tone(base, 0.08 * s)}"/>
      <stop offset="0.78" stop-color="${tone(base, -0.05 * s)}"/>
      <stop offset="1" stop-color="${tone(base, -0.2 * s)}"/>
    </linearGradient>`;
  }

  function colours(p, shadeId) {
    const shade = p.shades ? (p.shades.find(s => s.id === shadeId) || p.shades[0]) : null;
    const body = shade ? shade.hex : (p.body || p.bg || '#EDE6DD');
    const cap = shade ? shade.cap : (p.cap || body);
    const ink = luminance(body) > 0.55 ? (p.ink || tone(body, -0.5)) : tone(body, 0.75);
    return { body, cap, ink, shade };
  }

  function label(x, y, ink, name, size) {
    const s = size || 1;
    // packaging typography is lowercase by design; site typography is not
    const words = name.toLowerCase().split(' ');
    const lines = [];
    let line = '';
    words.forEach(w => {
      if ((line + ' ' + w).trim().length > 14) { lines.push(line.trim()); line = w; }
      else line += ' ' + w;
    });
    lines.push(line.trim());
    return `<text x="${x}" y="${y}" text-anchor="middle" fill="${ink}" font-family="Instrument Sans, Helvetica, Arial, sans-serif" font-weight="600" font-size="${26 * s}" letter-spacing="${-0.6 * s}">rhode</text>` +
      lines.map((l, i) => `<text x="${x}" y="${y + (22 + i * 13) * s}" text-anchor="middle" fill="${ink}" font-family="Instrument Sans, Helvetica, Arial, sans-serif" font-size="${10.5 * s}" letter-spacing="${0.3 * s}" opacity="0.85">${l}</text>`).join('');
  }

  const shapes = {
    pump(c, id) {
      return `<defs>${cyl(id + 'b', c.body)}${cyl(id + 'c', c.cap, 0.8)}</defs>
        <rect x="170" y="98" width="62" height="24" rx="7" fill="url(#${id}c)"/>
        <rect x="226" y="105" width="34" height="9" rx="4.5" fill="${tone(c.cap, -0.06)}"/>
        <rect x="190" y="120" width="22" height="32" fill="${tone(c.cap, -0.1)}"/>
        <rect x="166" y="148" width="70" height="32" rx="6" fill="url(#${id}c)"/>
        <rect x="146" y="176" width="110" height="272" rx="20" fill="url(#${id}b)"/>
        <rect x="160" y="190" width="9" height="236" rx="4.5" fill="#fff" opacity="0.45"/>
        ${label(201, 262, c.ink, 'peptide glazing fluid')}`;
    },
    tube(c, id, p) {
      return `<defs>${cyl(id + 'b', c.body)}${cyl(id + 'c', c.cap, 0.8)}</defs>
        <path d="M148 386 L148 300 C148 210 136 150 134 104 L266 104 C264 150 252 210 252 300 L252 386 Z" fill="url(#${id}b)"/>
        <rect x="131" y="86" width="138" height="22" rx="3" fill="${tone(c.body, -0.06)}"/>
        ${[0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => `<line x1="${141 + i * 15}" y1="90" x2="${141 + i * 15}" y2="104" stroke="${tone(c.body, -0.14)}" stroke-width="1"/>`).join('')}
        <path d="M160 130 C162 190 164 250 164 372" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity="0.42" fill="none"/>
        <rect x="150" y="382" width="100" height="66" rx="10" fill="url(#${id}c)"/>
        ${label(200, 260, c.ink, p.name)}`;
    },
    bottle(c, id, p) {
      return `<defs>${cyl(id + 'b', c.body)}${cyl(id + 'c', c.cap, 0.8)}</defs>
        <rect x="170" y="104" width="62" height="64" rx="7" fill="url(#${id}c)"/>
        ${[0, 1, 2, 3, 4, 5, 6].map(i => `<line x1="${178 + i * 7.5}" y1="110" x2="${178 + i * 7.5}" y2="162" stroke="${tone(c.cap, -0.12)}" stroke-width="1.2"/>`).join('')}
        <path d="M150 220 C150 182 172 170 186 166 L216 166 C230 170 252 182 252 220 L252 424 C252 438 242 448 228 448 L174 448 C160 448 150 438 150 424 Z" fill="url(#${id}b)"/>
        <rect x="163" y="214" width="9" height="212" rx="4.5" fill="#fff" opacity="0.5"/>
        ${label(201, 290, c.ink, p.name)}`;
    },
    mist(c, id, p) {
      return `<defs>${cyl(id + 'b', c.body)}${cyl(id + 'c', c.cap, 0.8)}</defs>
        <rect x="183" y="78" width="36" height="40" rx="5" fill="url(#${id}c)"/>
        <circle cx="213" cy="92" r="3" fill="${tone(c.cap, -0.3)}"/>
        <rect x="174" y="116" width="54" height="30" rx="5" fill="${tone(c.cap, -0.05)}"/>
        <rect x="158" y="142" width="86" height="306" rx="16" fill="url(#${id}b)"/>
        <rect x="170" y="156" width="8" height="276" rx="4" fill="#fff" opacity="0.45"/>
        ${label(201, 270, c.ink, p.name, 0.9)}`;
    },
    liptube(c, id) {
      const glossy = tone(c.body, 0.1);
      return `<defs>${cyl(id + 'b', glossy, 1.25)}${cyl(id + 'c', c.cap, 1)}</defs>
        <path d="M168 360 L168 300 C168 230 162 180 161 136 L239 136 C238 180 232 230 232 300 L232 360 Z" fill="url(#${id}b)"/>
        <rect x="158" y="122" width="84" height="18" rx="3" fill="${tone(c.body, -0.08)}"/>
        ${[0, 1, 2, 3, 4, 5].map(i => `<line x1="${167 + i * 13}" y1="125" x2="${167 + i * 13}" y2="137" stroke="${tone(c.body, -0.2)}" stroke-width="1"/>`).join('')}
        <path d="M177 160 C178 220 180 280 180 350" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity="0.55" fill="none"/>
        <rect x="170" y="356" width="60" height="92" rx="9" fill="url(#${id}c)"/>
        <text transform="translate(206 300) rotate(-90)" fill="${c.ink}" font-family="Instrument Sans, Helvetica, Arial, sans-serif" font-weight="600" font-size="24" letter-spacing="-0.5">rhode</text>`;
    },
    pencil(c, id) {
      return `<defs>${cyl(id + 'b', c.body, 1.1)}${cyl(id + 'c', '#EDE6DD', 0.8)}</defs>
        <g transform="rotate(8 200 270)">
          <path d="M186 120 L200 72 L214 120 Z" fill="${tone(c.body, -0.12)}"/>
          <path d="M186 120 L193 96 L207 96 L214 120 Z" fill="#E7D9C7"/>
          <path d="M195 90 L200 72 L205 90 Z" fill="${tone(c.body, -0.2)}"/>
          <rect x="184" y="118" width="32" height="300" rx="3" fill="url(#${id}b)"/>
          <rect x="190" y="126" width="5" height="284" rx="2.5" fill="#fff" opacity="0.4"/>
          <text transform="translate(206 310) rotate(-90)" fill="${tone(c.body, 0.8)}" font-family="Instrument Sans, Helvetica, Arial, sans-serif" font-weight="600" font-size="15">rhode</text>
          <rect x="184" y="414" width="32" height="36" rx="4" fill="${tone(c.body, -0.15)}"/>
        </g>
        <g transform="rotate(-62 268 400)">
          <rect x="250" y="360" width="36" height="84" rx="6" fill="url(#${id}c)"/>
        </g>`;
    },
    stick(c, id) {
      const capCol = c.cap || '#E8DED6';
      return `<defs>${cyl(id + 'b', capCol, 0.9)}${cyl(id + 's', c.body, 1.1)}
          <radialGradient id="${id}t" cx="0.4" cy="0.35" r="0.7"><stop offset="0" stop-color="${tone(c.body, 0.35)}"/><stop offset="1" stop-color="${c.body}"/></radialGradient></defs>
        <rect x="160" y="160" width="80" height="96" fill="url(#${id}s)"/>
        <ellipse cx="200" cy="160" rx="40" ry="13" fill="url(#${id}t)"/>
        <path d="M164 158 Q200 150 236 162" stroke="#fff" stroke-width="3" opacity="0.4" fill="none"/>
        <path d="M146 246 L146 428 A54 16 0 0 0 254 428 L254 246 Z" fill="url(#${id}b)"/>
        <ellipse cx="200" cy="246" rx="54" ry="16" fill="${tone(capCol, 0.15)}"/>
        <ellipse cx="200" cy="246" rx="41" ry="11.5" fill="${tone(c.body, -0.12)}"/>
        <rect x="158" y="262" width="8" height="164" rx="4" fill="#fff" opacity="0.5"/>
        <text x="200" y="352" text-anchor="middle" fill="${tone(capCol, -0.5)}" font-family="Instrument Sans, Helvetica, Arial, sans-serif" font-weight="600" font-size="25" letter-spacing="-0.6">rhode</text>
        <text x="200" y="372" text-anchor="middle" fill="${tone(capCol, -0.5)}" font-family="Instrument Sans, Helvetica, Arial, sans-serif" font-size="10.5" opacity="0.85">pocket blush</text>`;
    },
    case(c, id) {
      return `<defs><linearGradient id="${id}b" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="${tone(c.body, 0.25)}"/><stop offset="0.5" stop-color="${c.body}"/><stop offset="1" stop-color="${tone(c.body, -0.1)}"/></linearGradient>${cyl(id + 'l', '#F0C9C3', 1.2)}</defs>
        <rect x="118" y="56" width="164" height="394" rx="34" fill="url(#${id}b)"/>
        <rect x="124" y="62" width="152" height="382" rx="29" fill="none" stroke="#fff" stroke-opacity="0.35"/>
        <rect x="134" y="74" width="76" height="82" rx="20" fill="${tone(c.body, -0.08)}"/>
        <circle cx="156" cy="97" r="13" fill="${tone(c.body, -0.55)}"/><circle cx="156" cy="97" r="6" fill="${tone(c.body, -0.75)}"/>
        <circle cx="188" cy="97" r="13" fill="${tone(c.body, -0.55)}"/><circle cx="188" cy="97" r="6" fill="${tone(c.body, -0.75)}"/>
        <circle cx="156" cy="133" r="13" fill="${tone(c.body, -0.55)}"/><circle cx="156" cy="133" r="6" fill="${tone(c.body, -0.75)}"/>
        <rect x="166" y="232" width="68" height="190" rx="14" fill="${tone(c.body, -0.1)}"/>
        <path d="M176 410 L176 330 C176 290 173 268 172 246 L228 246 C227 268 224 290 224 330 L224 410 Z" fill="url(#${id}l)"/>
        <path d="M183 260 L184 400" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="0.5"/>
        <text x="200" y="208" text-anchor="middle" fill="${tone(c.body, -0.45)}" font-family="Instrument Sans, Helvetica, Arial, sans-serif" font-weight="600" font-size="20" letter-spacing="-0.4">rhode</text>`;
    }
  };

  function shapeFor(p, shadeId, id) {
    const c = colours(p, shadeId);
    return (shapes[p.pkg] || shapes.tube)(c, id, p);
  }

  function setGroup(p, id) {
    const list = (p.set || []).map(sid => window.CATALOG.products.find(x => x.id === sid)).filter(Boolean);
    const pos = [[-78, 70, 0.66], [0, 30, 0.8], [80, 70, 0.66]];
    // draw sides first so the centre piece overlaps
    const order = [0, 2, 1];
    return order.map(i => {
      const q = list[i]; if (!q) return '';
      const [dx, dy, s] = pos[i];
      const tx = 200 + dx - 200 * s, ty = dy + 60 * (1 - s) + 40;
      return `<g transform="translate(${tx} ${ty}) scale(${s})">${shapeFor(q, null, id + 'k' + i)}</g>`;
    }).join('');
  }

  /**
   * product(p, opts) -> SVG markup string
   * opts.shade: shade id; opts.view: front | angle | detail | texture; opts.arch: draw backdrop arch
   */
  function product(p, opts) {
    const o = opts || {};
    const id = 'r' + (++uid);
    const view = o.view || 'front';
    const c = colours(p, o.shade);
    let inner = p.pkg === 'set' ? setGroup(p, id) : shapeFor(p, o.shade, id);
    let viewBox = '0 0 400 500';
    let extra = '';

    if (view === 'angle') {
      inner = `<g transform="rotate(-14 200 300) translate(6 -6)">${inner}</g>`;
    } else if (view === 'detail') {
      viewBox = p.pkg === 'set' ? '90 120 220 275' : '110 150 180 225';
    } else if (view === 'texture') {
      const fill = p.pkg === 'set' ? '#EFE7DD' : (!p.shades ? tone(c.body, -0.02) : c.body);
      extra = `<defs><radialGradient id="${id}x" cx="0.38" cy="0.32" r="0.75"><stop offset="0" stop-color="${tone(fill, 0.45)}"/><stop offset="0.55" stop-color="${fill}"/><stop offset="1" stop-color="${tone(fill, -0.14)}"/></radialGradient></defs>
        <path d="M58 300 C40 220 120 160 210 176 C300 192 372 236 350 318 C330 392 236 410 160 392 C100 378 70 350 58 300 Z" fill="url(#${id}x)"/>
        <path d="M110 250 C150 214 220 210 266 226" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity="0.6" fill="none"/>
        <path d="M290 260 C310 272 318 290 314 306" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="0.45" fill="none"/>
        <ellipse cx="150" cy="330" rx="26" ry="7" fill="#fff" opacity="0.3"/>`;
      inner = `<g transform="translate(236 6) scale(0.42)">${inner}</g>`;
    }

    const shadow = view === 'texture' || view === 'detail' ? '' :
      `<defs><radialGradient id="${id}g" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#3b2e24" stop-opacity="0.28"/><stop offset="1" stop-color="#3b2e24" stop-opacity="0"/></radialGradient></defs>
       <ellipse cx="${view === 'angle' ? 214 : 200}" cy="452" rx="${p.pkg === 'set' ? 170 : 120}" ry="16" fill="url(#${id}g)"/>`;

    const framed = view !== 'texture' && view !== 'detail';
    const arch = o.arch && framed
      ? `<path d="M72 470 L72 190 C72 108 130 52 200 52 C270 52 328 108 328 190 L328 470 Z" fill="#fff" opacity="0.32"/>` : '';

    // Backlight + stone plinth for hero / gallery stages
    let stage = '';
    if (o.plinth && framed) {
      const base = o.plinthTone || '#E6DCD0';
      stage = `<defs>
          <radialGradient id="${id}l" cx="0.5" cy="0.45" r="0.5"><stop offset="0" stop-color="${o.glow || '#fff'}" stop-opacity="${o.glow ? 0.55 : 0.75}"/><stop offset="1" stop-color="${o.glow || '#fff'}" stop-opacity="0"/></radialGradient>
          <linearGradient id="${id}p" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${tone(base, -0.04)}"/><stop offset="1" stop-color="${tone(base, -0.16)}"/></linearGradient>
          <linearGradient id="${id}q" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="${tone(base, 0.1)}"/><stop offset="0.45" stop-color="${tone(base, 0.45)}"/><stop offset="1" stop-color="${tone(base, 0.05)}"/></linearGradient>
        </defs>
        <ellipse cx="200" cy="250" rx="200" ry="230" fill="url(#${id}l)"/>
        <path d="M46 452 L46 520 L354 520 L354 452 Z" fill="url(#${id}p)"/>
        <ellipse cx="200" cy="452" rx="154" ry="22" fill="url(#${id}q)"/>`;
    }

    const title = o.title !== false ? `<title>${o.titleText || p.name}</title>` : '';
    return `<svg viewBox="${viewBox}" xmlns="http://www.w3.org/2000/svg" role="img" preserveAspectRatio="xMidYMid meet">${title}${stage}${arch}${shadow}${extra}${inner}</svg>`;
  }

  return { product, tone };
})();
