/*
 * Lumetic brand kit helpers. Draws the pixel language (glyphs, digits, mark)
 * and the mosaic "resolve" treatment used on the site: clarity out of noise.
 */
(() => {
  const GLYPHS = {
    brand: ["10000", "10000", "10011", "10011", "11111"],
    web: ["11111", "10001", "11111", "10101", "11111"],
    motion: ["00001", "00010", "00101", "01010", "10100"],
    web3: ["00100", "01010", "10101", "01010", "00100"],
    spark: ["00100", "00100", "11011", "00100", "00100"],
  };

  // 5×7 block numerals, cut from the same square corners as the mark.
  const DIGITS = {
    0: ["11111", "10001", "10001", "10001", "10001", "10001", "11111"],
    1: ["01100", "00100", "00100", "00100", "00100", "00100", "01110"],
    2: ["11111", "00001", "00001", "11111", "10000", "10000", "11111"],
    3: ["11111", "00001", "00001", "01111", "00001", "00001", "11111"],
    4: ["10001", "10001", "10001", "11111", "00001", "00001", "00001"],
    5: ["11111", "10000", "10000", "11111", "00001", "00001", "11111"],
    6: ["11111", "10000", "10000", "11111", "10001", "10001", "11111"],
    7: ["11111", "00001", "00001", "00010", "00100", "00100", "00100"],
    8: ["11111", "10001", "10001", "11111", "10001", "10001", "11111"],
    9: ["11111", "10001", "10001", "11111", "00001", "00001", "11111"],
    "+": ["00000", "00000", "00100", "01110", "00100", "00000", "00000"],
    "%": ["11001", "11010", "00010", "00100", "01000", "01011", "10011"],
    ".": ["00000", "00000", "00000", "00000", "00000", "00000", "00100"],
    "/": ["00001", "00001", "00010", "00100", "01000", "10000", "10000"],
    " ": ["000", "000", "000", "000", "000", "000", "000"],
  };

  const MARK =
    '<svg viewBox="0 0 1373 1476" fill="currentColor"><path fill-rule="evenodd" d="M0 18Q0 0 18 0H535Q595 0 595 60V843Q595 863 615 863H1353Q1373 863 1373 883V1456Q1373 1476 1353 1476H20Q0 1476 0 1456ZM205 225V1248Q205 1263 220 1263H1155Q1170 1263 1170 1248V1085Q1170 1070 1155 1070H405Q390 1070 390 1055V225Q390 210 375 210H220Q205 210 205 225Z"/><path fill-rule="evenodd" d="M782 60Q782 0 842 0H1315Q1373 0 1373 58V590Q1373 645 1318 645H837Q782 645 782 590ZM986 225V422Q986 437 1001 437H1155Q1170 437 1170 422V225Q1170 210 1155 210H1001Q986 210 986 225Z"/></svg>';

  const ARROWS = {
    "up-right": '<svg viewBox="0 0 12 12" fill="none"><path d="M2 10L10 2M3.5 2H10v6.5" stroke="currentColor" stroke-width="1.6"/></svg>',
    right: '<svg viewBox="0 0 12 12" fill="none"><path d="M1 6h9.5M6.5 2l4 4-4 4" stroke="currentColor" stroke-width="1.6"/></svg>',
    down: '<svg viewBox="0 0 12 12" fill="none"><path d="M6 1v9.5M2 6.5l4 4 4-4" stroke="currentColor" stroke-width="1.6"/></svg>',
    plus: '<svg viewBox="0 0 12 12" fill="none"><path d="M6 1v10M1 6h10" stroke="currentColor" stroke-width="1.6"/></svg>',
    minus: '<svg viewBox="0 0 12 12" fill="none"><path d="M1 6h10" stroke="currentColor" stroke-width="1.6"/></svg>',
    check: '<svg viewBox="0 0 12 12" fill="none"><path d="M1.5 6.5l3 3 6-7" stroke="currentColor" stroke-width="1.6"/></svg>',
  };

  /** Rows of "1"/"0" → SVG of squares. gap is the share of each cell left empty. */
  function cells(rowsList, gap = 0.12, colGap = 1) {
    let x0 = 0;
    let rects = "";
    let height = 0;
    rowsList.forEach((rows, ci) => {
      height = Math.max(height, rows.length);
      rects += `<g class="c${ci}">`;
      rows.forEach((row, y) =>
        row.split("").forEach((c, x) => {
          if (c === "1") rects += `<rect x="${x0 + x + gap / 2}" y="${y + gap / 2}" width="${1 - gap}" height="${1 - gap}"/>`;
        })
      );
      rects += "</g>";
      x0 += rows[0].length + (ci < rowsList.length - 1 ? colGap : 0);
    });
    return `<svg viewBox="0 0 ${x0} ${height}" fill="currentColor" shape-rendering="crispEdges">${rects}</svg>`;
  }

  document.querySelectorAll("[data-glyph]").forEach((el) => {
    el.classList.add("px");
    el.innerHTML = cells([GLYPHS[el.dataset.glyph]], Number(el.dataset.gap ?? 0.12));
  });
  document.querySelectorAll("[data-pixels]").forEach((el) => {
    el.classList.add("px");
    const chars = [...el.dataset.pixels].map((ch) => DIGITS[ch]).filter(Boolean);
    el.innerHTML = cells(chars, Number(el.dataset.gap ?? 0.1), Number(el.dataset.spacing ?? 1));
    el.setAttribute("aria-label", el.dataset.pixels);
  });
  document.querySelectorAll("[data-mark]").forEach((el) => {
    el.classList.add("px");
    el.innerHTML = MARK;
  });
  document.querySelectorAll("[data-arrow]").forEach((el) => {
    el.innerHTML = ARROWS[el.dataset.arrow || "up-right"];
  });

  /* ---------- mosaic ---------- */

  const load = (src) =>
    new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = src;
    });

  /** object-fit: cover crop with a focal point (fx, fy in 0..1). */
  function coverRect(img, W, H, fx, fy, zoom) {
    const scale = Math.max(W / img.naturalWidth, H / img.naturalHeight) * zoom;
    const sw = W / scale;
    const sh = H / scale;
    const sx = Math.min(Math.max((img.naturalWidth - sw) * fx, 0), img.naturalWidth - sw);
    const sy = Math.min(Math.max((img.naturalHeight - sh) * fy, 0), img.naturalHeight - sh);
    return { sx, sy, sw, sh };
  }

  /** Draw the crop at `cols` square cells across (0 = sharp) onto ctx, inside the current clip. */
  function paint(ctx, img, crop, W, H, cols) {
    if (!cols) {
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(img, crop.sx, crop.sy, crop.sw, crop.sh, 0, 0, W, H);
      return;
    }
    const cell = W / cols;
    const rows = Math.ceil(H / cell);
    const small = document.createElement("canvas");
    small.width = cols;
    small.height = rows;
    const sctx = small.getContext("2d");
    sctx.imageSmoothingEnabled = true;
    sctx.imageSmoothingQuality = "high";
    // The grid is a touch taller than H, so sample a matching slice of source.
    // Keep that slice inside the image, or the last row comes out empty.
    const sh = Math.min(crop.sh * ((rows * cell) / H), img.naturalHeight);
    const sy = Math.max(0, Math.min(crop.sy, img.naturalHeight - sh));
    sctx.drawImage(img, crop.sx, sy, crop.sw, sh, 0, 0, cols, rows);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(small, 0, 0, cols, rows, 0, 0, cols * cell, rows * cell);
  }

  async function mosaic(el) {
    const img = await load(el.dataset.src);
    const W = el.clientWidth;
    const H = el.clientHeight;
    const dpr = window.devicePixelRatio || 1;
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    el.prepend(canvas);
    const ctx = canvas.getContext("2d");
    ctx.scale(dpr, dpr);
    const [fx, fy] = (el.dataset.pos || "0.5 0.5").split(" ").map(Number);
    const crop = coverRect(img, W, H, fx, fy, Number(el.dataset.zoom || 1));
    const clip = (x, y, w, h, fn) => {
      ctx.save();
      ctx.beginPath();
      ctx.rect(x, y, w, h);
      ctx.clip();
      fn();
      ctx.restore();
    };

    if (el.dataset.bands) {
      // Bands step from noise to clarity along one axis.
      const bands = el.dataset.bands.split(",").map(Number);
      const vertical = el.dataset.dir === "y";
      const weights = (el.dataset.weights || bands.map(() => 1).join(",")).split(",").map(Number);
      const total = weights.reduce((a, b) => a + b, 0);
      let at = 0;
      bands.forEach((cols, i) => {
        const span = ((vertical ? H : W) * weights[i]) / total;
        if (vertical) clip(0, at, W, span + 0.5, () => paint(ctx, img, crop, W, H, cols));
        else clip(at, 0, span + 0.5, H, () => paint(ctx, img, crop, W, H, cols));
        at += span;
      });
      return;
    }

    const cols = Number(el.dataset.cols || 0);
    paint(ctx, img, crop, W, H, cols);

    if (el.dataset.focus && cols) {
      // A sharp window, snapped to the mosaic grid, pulled out of the noise.
      const cell = W / cols;
      const [x, y, w, h] = el.dataset.focus.split(",").map(Number);
      const fx0 = Math.round((x * W) / cell) * cell;
      const fy0 = Math.round((y * H) / cell) * cell;
      const fw = Math.max(1, Math.round((w * W) / cell)) * cell;
      const fh = Math.max(1, Math.round((h * H) / cell)) * cell;
      clip(fx0, fy0, fw, fh, () => paint(ctx, img, crop, W, H, 0));
      el.style.setProperty("--fx", `${fx0}px`);
      el.style.setProperty("--fy", `${fy0}px`);
      el.style.setProperty("--fw", `${fw}px`);
      el.style.setProperty("--fh", `${fh}px`);
      el.style.setProperty("--cell", `${cell}px`);
    }
  }

  window.kitReady = Promise.all([...document.querySelectorAll(".mosaic[data-src]")].map(mosaic)).then(() => {
    document.documentElement.dataset.ready = "1";
  });
})();
