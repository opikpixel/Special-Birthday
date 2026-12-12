/**
 * world.js — HD-2D / 2.5D Cozy Pixel Quest Diorama Engine
 * Renders:
 *  - Scene 1 ('outdoor'): "Taman Kecil" (Cottage, Kotak Surat, Kakek Taman, River & Wooden Bridge, Gerai Buah, Arcade, Photobooth, Chickens)
 *  - Scene 2 ('indoor'): "Ruang Keluarga" (Fireplace, Sofa, Bookshelf, Sender NPC, Kotak Kado, Kue Ulang Tahun, Laptop Meja, Exit Door)
 * Also exports `window.PixelArtSprites` so the Photobooth reuses the exact same pixel chibi art.
 * Includes an automatic 2D Canvas fallback if WebGL is unavailable.
 */
(function () {
  'use strict';

  // --- Shared Pixel Chibi Sprite Drawer (used by both 3D Billboards & Photobooth) ---
  function drawPixelRect(ctx, x, y, w, h, color) {
    if (!color) return;
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  /**
   * Draws a crisp 24x32 pixel chibi sprite onto any Canvas2D context.
   * kind: 'annisa' | 'sender' | 'grandpa' | 'vendor'
   * options: { dir: 'down'|'up'|'left'|'right', frame: 0|1, pose: 'idle'|'peace'|'heart'|'cheer'|'jacket'|'moka', scale: number, x: number, y: number }
   */
  function drawChibiSprite(ctx, kind, options = {}) {
    const {
      dir = 'down',
      frame = 0,
      pose = 'idle',
      scale = 4,
      x = 0,
      y = 0
    } = options;

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.imageSmoothingEnabled = false;

    const bob = frame === 1 ? -1 : 0;

    if (kind === 'annisa') {
      // Palette: Sage hijab, warm skin, cream/jacket top, dusty rose pants, espresso outline
      const outline = '#3a2623';
      const hijabMain = '#8aa882';
      const hijabLight = '#a8c49e';
      const hijabDark = '#6b8864';
      const skin = '#f5cbb0';
      const skinBlush = '#ef9a9a';
      const eye = '#2e1d1b';
      const topColor = pose === 'jacket' ? '#566b85' : pose === 'moka' ? '#a84452' : '#fcf6eb';
      const topShade = pose === 'jacket' ? '#3f5168' : pose === 'moka' ? '#852e3b' : '#e6dac5';
      const goldTrim = '#d4af37';
      const pants = '#d69ea6';
      const pantsShade = '#b87d86';
      const shoes = '#4a322e';

      // Ground shadow
      drawPixelRect(ctx, 6, 30, 12, 2, 'rgba(30,22,20,0.28)');

      // Shoes & Legs (animated subtle step)
      const leftStep = frame === 1 ? -1 : 0;
      const rightStep = frame === 1 ? 0 : 0;
      drawPixelRect(ctx, 7, 23 + bob, 4, 5 + leftStep, pants);
      drawPixelRect(ctx, 13, 23 + bob, 4, 5 + rightStep, pantsShade);
      drawPixelRect(ctx, 7, 28 + bob + leftStep, 4, 2, shoes);
      drawPixelRect(ctx, 13, 28 + bob + rightStep, 4, 2, shoes);

      // Torso / Blouse or Jacket / Kebaya Mojang
      drawPixelRect(ctx, 6, 16 + bob, 12, 8, outline);
      drawPixelRect(ctx, 7, 16 + bob, 10, 7, topColor);
      drawPixelRect(ctx, 13, 16 + bob, 4, 7, topShade);
      if (pose === 'jacket') {
        // Jacket zipper + pockets
        drawPixelRect(ctx, 11, 16 + bob, 2, 7, '#cfd8e3');
        drawPixelRect(ctx, 8, 20 + bob, 2, 2, '#3f5168');
        drawPixelRect(ctx, 14, 20 + bob, 2, 2, '#2d3b4d');
      } else if (pose === 'moka') {
        // Gold sash & tiara/pin detail for Mojang Jajaka
        drawPixelRect(ctx, 7, 17 + bob, 10, 1, goldTrim);
        drawPixelRect(ctx, 10, 19 + bob, 4, 4, goldTrim);
      } else {
        // Soft collar
        drawPixelRect(ctx, 10, 16 + bob, 4, 2, '#ffffff');
      }

      // Arms based on pose / dir
      if (pose === 'cheer') {
        drawPixelRect(ctx, 4, 12 + bob, 2, 5, topColor);
        drawPixelRect(ctx, 18, 12 + bob, 2, 5, topColor);
        drawPixelRect(ctx, 4, 10 + bob, 2, 2, skin);
        drawPixelRect(ctx, 18, 10 + bob, 2, 2, skin);
      } else if (pose === 'peace') {
        drawPixelRect(ctx, 4, 17 + bob, 2, 5, topColor);
        drawPixelRect(ctx, 4, 22 + bob, 2, 2, skin);
        drawPixelRect(ctx, 18, 14 + bob, 2, 5, topColor);
        drawPixelRect(ctx, 18, 12 + bob, 2, 2, skin);
        drawPixelRect(ctx, 17, 11 + bob, 1, 1, skin);
        drawPixelRect(ctx, 19, 11 + bob, 1, 1, skin);
      } else if (pose === 'heart') {
        drawPixelRect(ctx, 5, 16 + bob, 2, 4, topColor);
        drawPixelRect(ctx, 17, 16 + bob, 2, 4, topColor);
        drawPixelRect(ctx, 8, 18 + bob, 8, 3, skin);
        drawPixelRect(ctx, 10, 14 + bob, 1, 1, '#e85d75');
        drawPixelRect(ctx, 13, 14 + bob, 1, 1, '#e85d75');
        drawPixelRect(ctx, 10, 15 + bob, 4, 2, '#e85d75');
        drawPixelRect(ctx, 11, 17 + bob, 2, 1, '#e85d75');
      } else {
        const armSwing = frame === 1 ? 1 : 0;
        drawPixelRect(ctx, 4, 16 + bob + armSwing, 2, 5, topColor);
        drawPixelRect(ctx, 18, 16 + bob - armSwing, 2, 5, topShade);
        drawPixelRect(ctx, 4, 21 + bob + armSwing, 2, 2, skin);
        drawPixelRect(ctx, 18, 21 + bob - armSwing, 2, 2, skin);
      }

      // Head & Hijab Silhouette
      drawPixelRect(ctx, 5, 2 + bob, 14, 14, outline);
      drawPixelRect(ctx, 4, 4 + bob, 16, 11, outline);
      drawPixelRect(ctx, 6, 3 + bob, 12, 12, hijabMain);
      drawPixelRect(ctx, 5, 5 + bob, 14, 9, hijabMain);
      // Hijab highlights & folds
      drawPixelRect(ctx, 7, 3 + bob, 10, 2, hijabLight);
      drawPixelRect(ctx, 5, 11 + bob, 14, 4, hijabDark);
      // Draped hijab scarf over chest
      drawPixelRect(ctx, 7, 14 + bob, 10, 3, hijabMain);
      drawPixelRect(ctx, 8, 15 + bob, 8, 2, hijabLight);

      if (pose === 'moka') {
        // Little golden crown hairpiece on hijab
        drawPixelRect(ctx, 9, 1 + bob, 6, 2, goldTrim);
        drawPixelRect(ctx, 10, 0 + bob, 1, 1, '#fff3b0');
        drawPixelRect(ctx, 13, 0 + bob, 1, 1, '#fff3b0');
      }

      if (dir === 'up') {
        // Back of hijab
        drawPixelRect(ctx, 6, 4 + bob, 12, 11, hijabMain);
        drawPixelRect(ctx, 7, 13 + bob, 10, 3, hijabDark);
      } else {
        // Face window
        const faceOffsetX = dir === 'left' ? -1 : dir === 'right' ? 1 : 0;
        drawPixelRect(ctx, 7 + faceOffsetX, 6 + bob, 10, 8, skin);
        // Inner hijab shadow at forehead
        drawPixelRect(ctx, 7 + faceOffsetX, 6 + bob, 10, 1, '#deb297');
        // Eyes
        if (pose === 'cheer') {
          // Happy ^_^ curved eyes
          drawPixelRect(ctx, 8 + faceOffsetX, 10 + bob, 2, 1, eye);
          drawPixelRect(ctx, 14 + faceOffsetX, 10 + bob, 2, 1, eye);
          drawPixelRect(ctx, 9 + faceOffsetX, 9 + bob, 1, 1, eye);
          drawPixelRect(ctx, 14 + faceOffsetX, 9 + bob, 1, 1, eye);
        } else {
          drawPixelRect(ctx, 8 + faceOffsetX, 9 + bob, 2, 3, eye);
          drawPixelRect(ctx, 14 + faceOffsetX, 9 + bob, 2, 3, eye);
          // Eye sparkle
          drawPixelRect(ctx, 8 + faceOffsetX, 9 + bob, 1, 1, '#ffffff');
          drawPixelRect(ctx, 14 + faceOffsetX, 9 + bob, 1, 1, '#ffffff');
        }
        // Rosy cheeks
        drawPixelRect(ctx, 7 + faceOffsetX, 12 + bob, 2, 1, skinBlush);
        drawPixelRect(ctx, 15 + faceOffsetX, 12 + bob, 2, 1, skinBlush);
        // Cute smile
        drawPixelRect(ctx, 11 + faceOffsetX, 12 + bob, 2, 1, '#c97a72');
      }
    } else if (kind === 'sender') {
      // Cute Chibi Boy NPC (dark hair, warm cream/terracotta sweater, glasses/friendly smile)
      const outline = '#2d1c19';
      const hair = '#2e2120';
      const hairHi = '#4a3735';
      const skin = '#f4c7ab';
      const sweater = '#5c4b51';
      const collar = '#f3e5ab';
      const pants = '#3b4252';
      drawPixelRect(ctx, 6, 30, 12, 2, 'rgba(30,22,20,0.28)');
      drawPixelRect(ctx, 7, 23 + bob, 4, 6, pants);
      drawPixelRect(ctx, 13, 23 + bob, 4, 6, pants);
      drawPixelRect(ctx, 7, 28 + bob, 4, 2, '#2b1d1b');
      drawPixelRect(ctx, 13, 28 + bob, 4, 2, '#2b1d1b');

      drawPixelRect(ctx, 6, 16 + bob, 12, 8, outline);
      drawPixelRect(ctx, 7, 16 + bob, 10, 7, sweater);
      drawPixelRect(ctx, 10, 16 + bob, 4, 2, collar);
      drawPixelRect(ctx, 4, 17 + bob, 2, 5, sweater);
      drawPixelRect(ctx, 18, 17 + bob, 2, 5, sweater);
      drawPixelRect(ctx, 4, 22 + bob, 2, 2, skin);
      drawPixelRect(ctx, 18, 22 + bob, 2, 2, skin);

      // Head & Hair
      drawPixelRect(ctx, 5, 3 + bob, 14, 13, outline);
      drawPixelRect(ctx, 6, 4 + bob, 12, 11, skin);
      drawPixelRect(ctx, 6, 3 + bob, 12, 4, hair);
      drawPixelRect(ctx, 5, 5 + bob, 2, 5, hair);
      drawPixelRect(ctx, 17, 5 + bob, 2, 5, hair);
      drawPixelRect(ctx, 8, 3 + bob, 4, 2, hairHi);
      drawPixelRect(ctx, 8, 6 + bob, 2, 2, hair);
      drawPixelRect(ctx, 13, 6 + bob, 3, 2, hair);

      // Eyes & Blush
      drawPixelRect(ctx, 8, 9 + bob, 2, 3, '#221716');
      drawPixelRect(ctx, 14, 9 + bob, 2, 3, '#221716');
      drawPixelRect(ctx, 8, 9 + bob, 1, 1, '#ffffff');
      drawPixelRect(ctx, 14, 9 + bob, 1, 1, '#ffffff');
      drawPixelRect(ctx, 7, 12 + bob, 2, 1, '#ef9a9a');
      drawPixelRect(ctx, 15, 12 + bob, 2, 1, '#ef9a9a');
      drawPixelRect(ctx, 11, 12 + bob, 2, 1, '#b56e67');
    } else if (kind === 'grandpa') {
      // Friendly Garden Grandpa with white hair/beard & sage-green vest
      const outline = '#2d1c19';
      const skin = '#f2c3a7';
      const beard = '#f5f2eb';
      const coat = '#4b7a52';
      const pants = '#5c4033';
      drawPixelRect(ctx, 6, 30, 12, 2, 'rgba(30,22,20,0.28)');
      drawPixelRect(ctx, 7, 23 + bob, 4, 6, pants);
      drawPixelRect(ctx, 13, 23 + bob, 4, 6, pants);
      drawPixelRect(ctx, 7, 28 + bob, 4, 2, '#3a2623');
      drawPixelRect(ctx, 13, 28 + bob, 4, 2, '#3a2623');

      drawPixelRect(ctx, 6, 16 + bob, 12, 8, outline);
      drawPixelRect(ctx, 7, 16 + bob, 10, 7, coat);
      drawPixelRect(ctx, 10, 17 + bob, 4, 6, '#e9decb');
      drawPixelRect(ctx, 4, 17 + bob, 2, 5, coat);
      drawPixelRect(ctx, 18, 17 + bob, 2, 5, coat);
      drawPixelRect(ctx, 4, 22 + bob, 2, 2, skin);
      drawPixelRect(ctx, 18, 22 + bob, 2, 2, skin);

      drawPixelRect(ctx, 5, 3 + bob, 14, 13, outline);
      drawPixelRect(ctx, 6, 4 + bob, 12, 10, skin);
      drawPixelRect(ctx, 6, 3 + bob, 12, 3, beard);
      drawPixelRect(ctx, 5, 5 + bob, 2, 4, beard);
      drawPixelRect(ctx, 17, 5 + bob, 2, 4, beard);
      drawPixelRect(ctx, 8, 8 + bob, 2, 2, '#2d1c19');
      drawPixelRect(ctx, 14, 8 + bob, 2, 2, '#2d1c19');
      // Big fluffy beard
      drawPixelRect(ctx, 7, 11 + bob, 10, 5, beard);
      drawPixelRect(ctx, 9, 15 + bob, 6, 2, beard);
    } else if (kind === 'vendor') {
      // Pak Pedagang Buah with peci cap, mustache, and warm vest
      const outline = '#2d1c19';
      const skin = '#e6b18f';
      const peci = '#231f20';
      const shirt = '#f5efe6';
      const vest = '#8c4a38';
      drawPixelRect(ctx, 6, 30, 12, 2, 'rgba(30,22,20,0.28)');
      drawPixelRect(ctx, 7, 23 + bob, 4, 6, '#4a3730');
      drawPixelRect(ctx, 13, 23 + bob, 4, 6, '#4a3730');
      drawPixelRect(ctx, 7, 28 + bob, 4, 2, '#2b1d1b');
      drawPixelRect(ctx, 13, 28 + bob, 4, 2, '#2b1d1b');

      drawPixelRect(ctx, 6, 16 + bob, 12, 8, outline);
      drawPixelRect(ctx, 7, 16 + bob, 10, 7, vest);
      drawPixelRect(ctx, 10, 16 + bob, 4, 7, shirt);
      drawPixelRect(ctx, 4, 17 + bob, 2, 5, shirt);
      drawPixelRect(ctx, 18, 17 + bob, 2, 5, shirt);
      drawPixelRect(ctx, 4, 22 + bob, 2, 2, skin);
      drawPixelRect(ctx, 18, 22 + bob, 2, 2, skin);

      drawPixelRect(ctx, 5, 3 + bob, 14, 13, outline);
      drawPixelRect(ctx, 6, 5 + bob, 12, 10, skin);
      drawPixelRect(ctx, 6, 2 + bob, 12, 4, peci);
      drawPixelRect(ctx, 8, 8 + bob, 2, 2, '#221716');
      drawPixelRect(ctx, 14, 8 + bob, 2, 2, '#221716');
      // Mustache
      drawPixelRect(ctx, 9, 11 + bob, 6, 2, '#2e2120');
    }

    ctx.restore();
  }

  window.PixelArtSprites = {
    drawChibiSprite
  };

  // --- Procedural Pixel Canvas Texture Helper ---
  function makeCanvasTexture(width, height, drawFn, repeatX = 1, repeatY = 1) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    drawFn(ctx, width, height);

    if (typeof THREE !== 'undefined') {
      const tex = new THREE.CanvasTexture(canvas);
      tex.magFilter = THREE.NearestFilter;
      tex.minFilter = THREE.NearestFilter;
      tex.colorSpace = THREE.SRGBColorSpace;
      if (repeatX > 1 || repeatY > 1) {
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(repeatX, repeatY);
      }
      return tex;
    }
    return canvas;
  }

  // --- Textures ---
  function createGrassTexture() {
    return makeCanvasTexture(64, 64, (ctx) => {
      ctx.fillStyle = '#5fa343';
      ctx.fillRect(0, 0, 64, 64);
      const greens = ['#529438', '#6cb34e', '#7bc45a', '#4b8633'];
      for (let i = 0; i < 90; i++) {
        ctx.fillStyle = greens[i % greens.length];
        ctx.fillRect((i * 19) % 62, (i * 29) % 62, 2, 2);
      }
      // Tiny pixel clover/flowers
      ctx.fillStyle = '#fff5d6';
      ctx.fillRect(12, 18, 2, 2);
      ctx.fillRect(46, 40, 2, 2);
      ctx.fillStyle = '#f8c3cd';
      ctx.fillRect(28, 52, 2, 2);
    }, 10, 10);
  }

  function createStonePathTexture() {
    return makeCanvasTexture(64, 64, (ctx) => {
      ctx.fillStyle = '#a89f94';
      ctx.fillRect(0, 0, 64, 64);
      const stones = [
        [2, 2, 28, 18], [32, 2, 30, 18],
        [2, 22, 18, 20], [22, 22, 24, 20], [48, 22, 14, 20],
        [2, 44, 30, 18], [34, 44, 28, 18]
      ];
      stones.forEach(([sx, sy, sw, sh], idx) => {
        ctx.fillStyle = idx % 2 === 0 ? '#c4bbb0' : '#b7aea2';
        ctx.fillRect(sx, sy, sw, sh);
        ctx.fillStyle = '#d4ccc2';
        ctx.fillRect(sx, sy, sw, 2);
        ctx.fillStyle = '#8d847a';
        ctx.fillRect(sx, sy + sh - 2, sw, 2);
      });
    }, 2, 4);
  }

  function createWaterTexture() {
    return makeCanvasTexture(64, 64, (ctx) => {
      ctx.fillStyle = '#5bb5b0';
      ctx.fillRect(0, 0, 64, 64);
      ctx.fillStyle = '#73cbc6';
      for (let y = 4; y < 64; y += 10) {
        ctx.fillRect((y * 3) % 44, y, 16, 2);
      }
      ctx.fillStyle = '#a9eae5';
      ctx.fillRect(10, 14, 10, 2);
      ctx.fillRect(36, 44, 12, 2);
    }, 1, 6);
  }

  function createWoodFloorTexture(repeatX = 4, repeatY = 3) {
    return makeCanvasTexture(64, 64, (ctx) => {
      ctx.fillStyle = '#c88e58';
      ctx.fillRect(0, 0, 64, 64);
      for (let y = 0; y < 64; y += 8) {
        ctx.fillStyle = y % 16 === 0 ? '#bd824b' : '#d19862';
        ctx.fillRect(0, y, 64, 7);
        ctx.fillStyle = '#925d32';
        ctx.fillRect(0, y + 7, 64, 1);
        const joint = (y * 5) % 64;
        ctx.fillRect(joint, y, 1, 8);
      }
    }, repeatX, repeatY);
  }

  function createBrickTexture() {
    return makeCanvasTexture(64, 64, (ctx) => {
      ctx.fillStyle = '#a85343';
      ctx.fillRect(0, 0, 64, 64);
      ctx.fillStyle = '#d6c6b2';
      for (let y = 0; y < 64; y += 8) {
        ctx.fillRect(0, y, 64, 1);
        const offset = (y / 8) % 2 === 0 ? 0 : 8;
        for (let x = offset; x < 64; x += 16) {
          ctx.fillRect(x, y, 1, 8);
        }
      }
    }, 1, 2);
  }

  function createAwningTexture() {
    return makeCanvasTexture(64, 32, (ctx) => {
      for (let x = 0; x < 64; x += 8) {
        ctx.fillStyle = (x / 8) % 2 === 0 ? '#2f855a' : '#f7f3e8';
        ctx.fillRect(x, 0, 8, 32);
      }
      ctx.fillStyle = 'rgba(0,0,0,0.16)';
      ctx.fillRect(0, 26, 64, 6);
    }, 2, 1);
  }

  function createBookshelfTexture() {
    return makeCanvasTexture(64, 64, (ctx) => {
      ctx.fillStyle = '#5c3828';
      ctx.fillRect(0, 0, 64, 64);
      const bookColors = ['#d9534f', '#f0ad4e', '#5bc0de', '#5cb85c', '#e8b4b8', '#d4af37', '#8aa882'];
      for (let row = 4; row < 56; row += 14) {
        ctx.fillStyle = '#3b2117';
        ctx.fillRect(4, row, 56, 11);
        for (let bx = 6; bx < 56; bx += 5) {
          const col = bookColors[(bx + row) % bookColors.length];
          const bh = 8 + ((bx * row) % 3);
          ctx.fillStyle = col;
          ctx.fillRect(bx, row + (11 - bh), 4, bh);
        }
      }
    });
  }

  function createRugTexture() {
    return makeCanvasTexture(64, 48, (ctx) => {
      ctx.fillStyle = '#d7c3a8';
      ctx.fillRect(0, 0, 64, 48);
      ctx.fillStyle = '#9e4747';
      ctx.fillRect(4, 4, 56, 40);
      ctx.fillStyle = '#73a39b';
      ctx.fillRect(8, 8, 48, 32);
      ctx.fillStyle = '#f3e5ab';
      ctx.fillRect(14, 14, 36, 20);
      ctx.fillStyle = '#b85d68';
      ctx.fillRect(18, 18, 28, 12);
    });
  }

  function createChickenTexture() {
    return makeCanvasTexture(16, 16, (ctx) => {
      drawPixelRect(ctx, 4, 6, 8, 6, '#ffffff');
      drawPixelRect(ctx, 5, 4, 4, 3, '#ffffff');
      drawPixelRect(ctx, 7, 2, 2, 2, '#d94848'); // comb
      drawPixelRect(ctx, 3, 5, 2, 1, '#f0ad4e'); // beak
      drawPixelRect(ctx, 5, 5, 1, 1, '#222222'); // eye
      drawPixelRect(ctx, 6, 12, 1, 2, '#f0ad4e');
      drawPixelRect(ctx, 9, 12, 1, 2, '#f0ad4e');
    });
  }

  // --- Main World Class ---
  class BirthdayWorld {
    constructor(containerEl, options = {}) {
      this.container = containerEl;
      this.onInteract = options.onInteract || (() => {});
      this.onNearChange = options.onNearChange || (() => {});
      this.onSceneChange = options.onSceneChange || (() => {});

      this.currentSceneName = 'outdoor';
      this.started = false;
      this.paused = false;
      this.activeQuestTarget = 'mailbox';
      this.stateFlags = {
        keyCollected: false,
        giftOpened: false,
        cakeBlown: false
      };

      this.player = {
        x: 0,
        z: 9.0,
        dir: 'down',
        walkTimer: 0,
        frame: 0,
        targetWalk: null,
        pendingInteractId: null
      };

      this.keysDown = new Set();
      this.virtualInput = { dx: 0, dz: 0 };
      this.nearInteractable = null;
      this.is2DFallback = false;

      // Scene definitions
      this.scenesData = {
        outdoor: {
          bounds: { minX: -12.8, maxX: 10.6, minZ: -3.2, maxZ: 10.4 },
          obstacles: [
            // Cottage house footprint
            { minX: -4.4, maxX: 4.4, minZ: -7.5, maxZ: -3.1 },
            // River north of bridge
            { minX: -7.2, maxX: -4.8, minZ: -6.0, maxZ: 2.3 },
            // River south of bridge
            { minX: -7.2, maxX: -4.8, minZ: 4.6, maxZ: 12.0 },
            // Fruit stall counter
            { minX: -12.2, maxX: -9.6, minZ: -0.5, maxZ: 1.4 },
            // Arcade machine
            { minX: 7.4, maxX: 9.2, minZ: 0.4, maxZ: 2.2 },
            // Photobooth backdrop
            { minX: 7.4, maxX: 9.6, minZ: 5.0, maxZ: 7.2 }
          ],
          interactables: [
            { id: 'mailbox', title: 'Kotak Surat', label: 'Baca Surat di Kotak Surat', x: 2.0, z: 7.4, radius: 2.2, anchorY: 1.9 },
            { id: 'grandpa', title: 'Kakek Taman', label: 'Sapa Kakek Taman', x: -2.4, z: 0.6, radius: 2.2, anchorY: 2.1 },
            { id: 'house_door', title: 'Pintu Rumah', label: 'Periksa Pintu Rumah', x: 0.0, z: -2.8, radius: 2.3, anchorY: 2.5 },
            { id: 'fruit_stall', title: 'Gerai Buah', label: 'Periksa Gerai Buah', x: -10.5, z: 2.0, radius: 2.6, anchorY: 2.4 },
            { id: 'arcade', title: 'Mesin Arcade', label: 'Mainkan Arcade', x: 7.8, z: 1.6, radius: 2.3, anchorY: 2.4 },
            { id: 'photobooth', title: 'Studio Foto', label: 'Masuk Studio Foto', x: 7.8, z: 6.1, radius: 2.3, anchorY: 2.4 }
          ]
        },
        indoor: {
          bounds: { minX: -6.2, maxX: 6.2, minZ: -3.8, maxZ: 4.4 },
          obstacles: [
            // Fireplace
            { minX: -4.6, maxX: -2.2, minZ: -5.0, maxZ: -3.4 },
            // Teal Sofa
            { minX: -6.4, maxX: -4.4, minZ: -2.0, maxZ: 1.0 },
            // Bookshelf
            { minX: 1.1, maxX: 3.7, minZ: -5.0, maxZ: -3.5 },
            // Coffee Table (Cake)
            { minX: -1.8, maxX: 0.3, minZ: -1.3, maxZ: 0.2 },
            // Side Table (Gift)
            { minX: -4.3, maxX: -2.9, minZ: 0.6, maxZ: 1.9 },
            // Desk (Laptop)
            { minX: 4.5, maxX: 6.4, minZ: -0.6, maxZ: 1.6 }
          ],
          interactables: [
            { id: 'sender', title: 'Temanmu', label: 'Bicara Dengannya', x: 1.6, z: -0.8, radius: 2.3, anchorY: 2.1 },
            { id: 'gift', title: 'Kotak Kado', label: 'Buka Kotak Kado', x: -3.6, z: 1.2, radius: 2.3, anchorY: 1.7 },
            { id: 'laptop', title: 'Laptop Meja', label: 'Buka Laptop Doa & Musik', x: 5.0, z: 0.5, radius: 2.3, anchorY: 1.9 },
            { id: 'cake', title: 'Kue Ulang Tahun', label: 'Lihat Kue Harapan', x: -0.8, z: -0.5, radius: 2.4, anchorY: 1.7 },
            { id: 'exit_door', title: 'Pintu Keluar', label: 'Keluar ke Taman Kecil', x: 0.0, z: 4.3, radius: 2.1, anchorY: 2.0 }
          ]
        }
      };

      this.animTime = 0;
      this.lastTick = performance.now();
    }

    init() {
      this._bindInput();
      if (typeof THREE !== 'undefined') {
        try {
          this._initThree();
        } catch (err) {
          console.warn('WebGL unavailable, activating 2D Pixel Diorama fallback:', err);
          this._init2DFallback();
        }
      } else {
        this._init2DFallback();
      }
      this._updateQuestArrowVisual();
      this._loop();
    }

    start() {
      this.started = true;
    }

    setPaused(paused) {
      this.paused = paused;
      if (paused) {
        this.keysDown.clear();
        this.virtualInput.dx = 0;
        this.virtualInput.dz = 0;
        this.player.targetWalk = null;
      }
    }

    setVirtualInput(dx, dz) {
      this.virtualInput.dx = dx;
      this.virtualInput.dz = dz;
      if (dx !== 0 || dz !== 0) {
        this.player.targetWalk = null;
        this.player.pendingInteractId = null;
      }
    }

    setActiveQuestTarget(targetId) {
      this.activeQuestTarget = targetId;
      this._updateQuestArrowVisual();
    }

    setKeyCollected(collected) {
      this.stateFlags.keyCollected = collected;
      const doorItem = this.scenesData.outdoor.interactables.find((i) => i.id === 'house_door');
      if (doorItem) {
        doorItem.label = collected ? 'Buka Pintu & Masuk Rumah' : 'Periksa Pintu Rumah';
      }
    }

    setGiftOpened(opened) {
      this.stateFlags.giftOpened = opened;
      if (this.giftLidMesh) {
        this.giftLidMesh.position.y = opened ? 0.56 : 0.42;
        this.giftLidMesh.rotation.z = opened ? -0.25 : 0;
      }
    }

    setCakeBlown(blown) {
      this.stateFlags.cakeBlown = blown;
      if (this.cakeFlameMesh) {
        this.cakeFlameMesh.visible = !blown;
      }
    }

    getCurrentScene() {
      return this.currentSceneName;
    }

    getInteractables(sceneName = this.currentSceneName) {
      return this.scenesData[sceneName]?.interactables || [];
    }

    switchScene(sceneName, spawnOverride) {
      if (!this.scenesData[sceneName]) return;
      this.currentSceneName = sceneName;
      this.player.targetWalk = null;
      this.player.pendingInteractId = null;

      if (spawnOverride) {
        this.player.x = spawnOverride.x;
        this.player.z = spawnOverride.z;
      } else if (sceneName === 'indoor') {
        this.player.x = 0;
        this.player.z = 3.2;
        this.player.dir = 'up';
      } else {
        this.player.x = 0;
        this.player.z = -1.6;
        this.player.dir = 'down';
      }

      if (!this.is2DFallback) {
        this.outdoorGroup.visible = sceneName === 'outdoor';
        this.indoorGroup.visible = sceneName === 'indoor';
        this.scene.background.set(sceneName === 'outdoor' ? 0x19231e : 0x1d1412);
        this.scene.fog.color.set(sceneName === 'outdoor' ? 0x19231e : 0x1d1412);
      }

      this._syncPlayerVisuals();
      this._updateQuestArrowVisual();
      this.onSceneChange(sceneName);
    }

    teleportTo(sceneName, targetId) {
      const target = this.scenesData[sceneName]?.interactables.find((i) => i.id === targetId);
      if (!target) {
        this.switchScene(sceneName);
        return;
      }
      // Place Annisa cleanly right in front of the target
      let offsetZ = 1.25;
      let offsetX = 0;
      let faceDir = 'up';
      if (targetId === 'exit_door') {
        offsetZ = -1.1;
        faceDir = 'down';
      } else if (targetId === 'arcade' || targetId === 'photobooth' || targetId === 'laptop') {
        offsetX = -1.25;
        offsetZ = 0;
        faceDir = 'right';
      }
      this.switchScene(sceneName, {
        x: Math.max(this.scenesData[sceneName].bounds.minX, Math.min(this.scenesData[sceneName].bounds.maxX, target.x + offsetX)),
        z: Math.max(this.scenesData[sceneName].bounds.minZ, Math.min(this.scenesData[sceneName].bounds.maxZ, target.z + offsetZ))
      });
      this.player.dir = faceDir;
      this._refreshPlayerSprite();
      this._syncPlayerVisuals();
    }

    triggerInteract() {
      if (!this.started || this.paused) return false;
      if (this.nearInteractable) {
        this.onInteract(this.nearInteractable);
        return true;
      }
      return false;
    }

    // --- Three.js Initialization ---
    _initThree() {
      const width = this.container.clientWidth || window.innerWidth;
      const height = this.container.clientHeight || window.innerHeight;

      this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      this.renderer.setSize(width, height);
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      this.renderer.outputColorSpace = THREE.SRGBColorSpace;
      this.container.innerHTML = '';
      this.container.appendChild(this.renderer.domElement);

      this.scene = new THREE.Scene();
      this.scene.background = new THREE.Color(0x19231e);
      this.scene.fog = new THREE.FogExp2(0x19231e, 0.018);

      this.camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
      this.camera.position.set(0, 10.5, 18.5);
      this.camera.lookAt(0, 0.8, 5.5);

      // Lighting: Warm Sunset / Garden Daylight + Soft Hemisphere Fill
      const hemi = new THREE.HemisphereLight(0xfff5e4, 0x3b4d38, 0.95);
      this.scene.add(hemi);

      const sun = new THREE.DirectionalLight(0xffe6b8, 1.35);
      sun.position.set(12, 18, 10);
      sun.castShadow = true;
      sun.shadow.mapSize.width = 1024;
      sun.shadow.mapSize.height = 1024;
      sun.shadow.camera.near = 2;
      sun.shadow.camera.far = 45;
      const d = 16;
      sun.shadow.camera.left = -d;
      sun.shadow.camera.right = d;
      sun.shadow.camera.top = d;
      sun.shadow.camera.bottom = -d;
      this.scene.add(sun);

      this.outdoorGroup = new THREE.Group();
      this.indoorGroup = new THREE.Group();
      this.indoorGroup.visible = false;
      this.scene.add(this.outdoorGroup);
      this.scene.add(this.indoorGroup);

      this._buildOutdoorScene();
      this._buildIndoorScene();
      this._buildPlayerBillboard();
      this._buildQuestArrow();

      this.raycaster = new THREE.Raycaster();
      this.groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

      window.addEventListener('resize', () => this._onResize());
      this.renderer.domElement.addEventListener('pointerdown', (e) => this._onPointerDown(e));
    }

    _makeBillboardSprite(kind, scale = 1.9, extra = {}) {
      const canvas = document.createElement('canvas');
      canvas.width = 96;
      canvas.height = 128;
      const ctx = canvas.getContext('2d');
      ctx.imageSmoothingEnabled = false;
      drawChibiSprite(ctx, kind, { scale: 4, x: 0, y: 0, ...extra });
      const tex = new THREE.CanvasTexture(canvas);
      tex.magFilter = THREE.NearestFilter;
      tex.minFilter = THREE.NearestFilter;
      tex.colorSpace = THREE.SRGBColorSpace;
      const mat = new THREE.SpriteMaterial({ map: tex, transparent: true });
      const sprite = new THREE.Sprite(mat);
      sprite.scale.set(scale * 0.75, scale, 1);
      return { sprite, canvas, ctx, tex };
    }

    _buildPlayerBillboard() {
      this.playerSpriteObj = this._makeBillboardSprite('annisa', 1.95, { dir: 'down', frame: 0 });
      this.playerSpriteObj.sprite.position.set(this.player.x, 0.98, this.player.z);
      this.scene.add(this.playerSpriteObj.sprite);
    }

    _refreshPlayerSprite() {
      if (this.is2DFallback || !this.playerSpriteObj) return;
      const { ctx, canvas, tex } = this.playerSpriteObj;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      drawChibiSprite(ctx, 'annisa', {
        dir: this.player.dir,
        frame: this.player.frame,
        scale: 4,
        x: 0,
        y: 0
      });
      tex.needsUpdate = true;
    }

    _buildQuestArrow() {
      const arrowTex = makeCanvasTexture(16, 16, (ctx) => {
        drawPixelRect(ctx, 6, 1, 4, 7, '#f3e5ab');
        drawPixelRect(ctx, 7, 2, 2, 6, '#d4af37');
        drawPixelRect(ctx, 3, 8, 10, 2, '#d4af37');
        drawPixelRect(ctx, 5, 10, 6, 2, '#d4af37');
        drawPixelRect(ctx, 7, 12, 2, 2, '#b8860b');
      });
      const mat = new THREE.SpriteMaterial({ map: arrowTex, transparent: true });
      this.questArrowSprite = new THREE.Sprite(mat);
      this.questArrowSprite.scale.set(0.75, 0.75, 1);
      this.scene.add(this.questArrowSprite);
    }

    _updateQuestArrowVisual() {
      if (this.is2DFallback || !this.questArrowSprite) return;
      const list = this.scenesData[this.currentSceneName].interactables;
      let target = list.find((i) => i.id === this.activeQuestTarget);
      if (!target) {
        // Point to door if quest target is in the other scene
        const doorId = this.currentSceneName === 'outdoor' ? 'house_door' : 'exit_door';
        target = list.find((i) => i.id === doorId);
      }
      if (target) {
        this.questArrowSprite.visible = true;
        this.questArrowBase = { x: target.x, y: target.anchorY + 0.35, z: target.z };
        this.questArrowSprite.position.set(target.x, target.anchorY + 0.35, target.z);
      } else {
        this.questArrowSprite.visible = false;
      }
    }

    _box(w, h, d, colorOrMat, x, y, z, parent) {
      const geo = new THREE.BoxGeometry(w, h, d);
      const mat = colorOrMat.isMaterial
        ? colorOrMat
        : new THREE.MeshLambertMaterial({ color: colorOrMat });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(x, y, z);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      parent.add(mesh);
      return mesh;
    }

    _buildOutdoorScene() {
      const g = this.outdoorGroup;
      const grassTex = createGrassTexture();
      const stoneTex = createStonePathTexture();
      this.waterTex = createWaterTexture();
      const awningTex = createAwningTexture();

      // Main grass ground
      const ground = new THREE.Mesh(
        new THREE.PlaneGeometry(34, 28),
        new THREE.MeshLambertMaterial({ map: grassTex })
      );
      ground.rotation.x = -Math.PI / 2;
      ground.receiveShadow = true;
      g.add(ground);

      // Stone walkway leading up to cottage & patio branches
      const stoneMat = new THREE.MeshLambertMaterial({ map: stoneTex });
      const mainPath = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.08, 13.8), stoneMat);
      mainPath.position.set(0, 0.04, 3.8);
      mainPath.receiveShadow = true;
      g.add(mainPath);

      // Stone terraced steps in front of house
      for (let s = 0; s < 4; s++) {
        this._box(3.8, 0.12, 0.75, 0xc4bbb0, 0, 0.06 + s * 0.08, 1.2 - s * 0.85, g);
      }

      // Cross path to bridge & right patio
      const crossPath = new THREE.Mesh(new THREE.BoxGeometry(19.5, 0.06, 2.2), stoneMat);
      crossPath.position.set(-1.0, 0.03, 3.5);
      crossPath.receiveShadow = true;
      g.add(crossPath);

      // Right stone patio for Arcade & Photobooth
      this._box(5.6, 0.07, 8.2, 0xbdb4a9, 8.2, 0.035, 3.8, g);

      // River strip along x = -6.0
      const river = new THREE.Mesh(
        new THREE.PlaneGeometry(2.6, 24),
        new THREE.MeshLambertMaterial({ map: this.waterTex })
      );
      river.rotation.x = -Math.PI / 2;
      river.position.set(-6.0, 0.03, 2.0);
      g.add(river);
      // Stone riverbanks
      this._box(0.35, 0.14, 24, 0x8f877d, -7.3, 0.07, 2.0, g);
      this._box(0.35, 0.14, 24, 0x8f877d, -4.7, 0.07, 2.0, g);

      // Wooden Bridge over river at z = 3.5
      this._box(3.6, 0.18, 2.4, 0x9b6b43, -6.0, 0.18, 3.5, g);
      this._box(3.6, 0.35, 0.15, 0x704829, -6.0, 0.45, 2.35, g);
      this._box(3.6, 0.35, 0.15, 0x704829, -6.0, 0.45, 4.65, g);

      // --- Cottage House (at z = -5.4) ---
      // Raised stone foundation
      this._box(9.0, 0.5, 4.8, 0xa89f94, 0, 0.25, -5.4, g);
      // Cream stucco walls
      this._box(8.4, 3.0, 4.2, 0xf6eedf, 0, 1.9, -5.4, g);
      // Dark green tiled roof (pitched tiers)
      this._box(9.2, 0.65, 4.9, 0x3b593f, 0, 3.65, -5.4, g);
      this._box(7.8, 0.7, 3.6, 0x2e4731, 0, 4.25, -5.4, g);
      this._box(5.8, 0.55, 2.3, 0x243827, 0, 4.78, -5.4, g);
      // Chimney
      this._box(0.75, 1.3, 0.75, 0x8f4e43, -2.5, 5.1, -6.0, g);
      // Front Door
      this._box(1.3, 2.1, 0.18, 0x784a2a, 0, 1.55, -3.26, g);
      this._box(0.14, 0.14, 0.22, 0xd4af37, 0.4, 1.45, -3.22, g); // gold knob
      // Glowing cottage windows
      const winMat = new THREE.MeshBasicMaterial({ color: 0xffe4a0 });
      [-2.8, -1.6, 2.2].forEach((wx) => {
        this._box(1.0, 1.05, 0.16, 0x3a5443, wx, 2.1, -3.26, g);
        this._box(0.8, 0.85, 0.18, winMat, wx, 2.1, -3.25, g);
      });
      // Hedge bushes in front of cottage
      [-2.8, 2.8].forEach((bx) => {
        this._box(2.2, 0.65, 1.0, 0x437838, bx, 0.35, -2.5, g);
        this._box(0.22, 0.22, 0.22, 0xfcf8f2, bx - 0.5, 0.72, -2.4, g);
        this._box(0.22, 0.22, 0.22, 0xe8b4b8, bx + 0.4, 0.72, -2.3, g);
      });

      // --- Kotak Surat (Mailbox) beside spawn ---
      this._box(0.22, 1.0, 0.22, 0x6b4423, 2.0, 0.5, 7.4, g);
      this._box(0.65, 0.52, 0.85, 0x9b6b43, 2.0, 1.15, 7.4, g);
      this._box(0.55, 0.18, 0.4, 0xfcf8f2, 2.0, 1.42, 7.4, g); // envelope peek
      this._box(0.08, 0.32, 0.12, 0xd94848, 2.35, 1.35, 7.4, g); // red mail flag
      // Wooden signpost next to mailbox
      this._box(0.15, 0.9, 0.15, 0x5c3820, 2.9, 0.45, 7.1, g);
      this._box(0.85, 0.55, 0.12, 0x82522d, 2.9, 1.0, 7.1, g);

      // --- Gerai Buah (Fruit Stall across bridge) ---
      this._box(2.6, 1.0, 1.3, 0x8a5832, -10.8, 0.5, 0.5, g); // wooden stall counter
      this._box(0.18, 2.2, 0.18, 0x5c3820, -11.9, 1.1, 0.0, g);
      this._box(0.18, 2.2, 0.18, 0x5c3820, -9.7, 1.1, 0.0, g);
      this._box(2.8, 0.25, 1.8, new THREE.MeshLambertMaterial({ map: awningTex }), -10.8, 2.25, 0.65, g);
      // Crates with green pears & red apples & blue clue crate
      this._box(0.7, 0.42, 0.65, 0x694222, -11.4, 1.2, 0.7, g);
      this._box(0.25, 0.25, 0.25, 0x85c440, -11.5, 1.48, 0.7, g);
      this._box(0.25, 0.25, 0.25, 0x85c440, -11.2, 1.48, 0.7, g);
      this._box(0.7, 0.42, 0.65, 0x3b82c4, -10.6, 1.2, 0.75, g); // blue key crate!
      this._box(0.7, 0.42, 0.65, 0x694222, -9.85, 1.2, 0.7, g);
      this._box(0.25, 0.25, 0.25, 0xd93b3b, -9.95, 1.48, 0.7, g);
      this._box(0.25, 0.25, 0.25, 0xd93b3b, -9.7, 1.48, 0.7, g);

      // --- Arcade Machine on Right Patio ---
      this._box(2.4, 0.18, 2.2, new THREE.MeshLambertMaterial({ map: awningTex }), 8.3, 2.6, 1.3, g);
      this._box(0.14, 2.5, 0.14, 0x4a2c2a, 7.2, 1.25, 0.4, g);
      this._box(0.14, 2.5, 0.14, 0x4a2c2a, 9.4, 1.25, 0.4, g);
      this._box(1.1, 1.9, 0.9, 0x6e2b33, 8.3, 0.95, 1.2, g); // cabinet body
      this._box(0.85, 0.65, 0.12, new THREE.MeshBasicMaterial({ color: 0x265c4b }), 8.3, 1.35, 1.65, g); // glowing screen
      this._box(0.95, 0.18, 0.35, 0x3a2623, 8.3, 0.95, 1.72, g); // control deck

      // --- Photobooth Station on Right Patio ---
      this._box(2.2, 2.1, 0.16, 0xf7f3ea, 8.6, 1.05, 5.2, g); // white photo backdrop
      this._box(0.14, 1.2, 0.14, 0x3a2623, 7.5, 0.6, 6.4, g); // tripod stand
      this._box(0.45, 0.35, 0.38, 0x2d2422, 7.5, 1.3, 6.4, g); // camera head
      this._box(0.22, 0.22, 0.12, 0x91d1e8, 7.5, 1.3, 6.2, g); // camera lens

      // --- Garden Trees & Lamp Posts ---
      const addTree = (tx, tz, leafColor = 0x498a3c) => {
        this._box(0.55, 1.5, 0.55, 0x6e472b, tx, 0.75, tz, g);
        this._box(2.1, 1.6, 2.1, leafColor, tx, 2.1, tz, g);
        this._box(1.5, 0.9, 1.5, leafColor, tx, 3.0, tz, g);
      };
      addTree(-3.8, 3.2, 0x529642);
      addTree(-9.2, -2.5, 0x9c3838); // autumn red tree across river!
      addTree(5.2, -3.6, 0x386632); // pine on right
      addTree(-11.4, 6.5, 0x4f8c3e);

      const addLamp = (lx, lz) => {
        this._box(0.14, 1.7, 0.14, 0x2a2422, lx, 0.85, lz, g);
        this._box(0.42, 0.45, 0.42, 0x2a2422, lx, 1.85, lz, g);
        this._box(0.28, 0.3, 0.28, new THREE.MeshBasicMaterial({ color: 0xffe49e }), lx, 1.85, lz, g);
      };
      addLamp(-2.1, 5.4);
      addLamp(2.1, 5.4);
      addLamp(2.1, 1.2);
      addLamp(-8.2, 4.8);
      addLamp(6.4, 4.5);

      // --- NPCs & Chickens in Taman Kecil ---
      const grandpaObj = this._makeBillboardSprite('grandpa', 1.9, { dir: 'down' });
      grandpaObj.sprite.position.set(-2.4, 0.95, 0.6);
      g.add(grandpaObj.sprite);

      const vendorObj = this._makeBillboardSprite('vendor', 1.9, { dir: 'down' });
      vendorObj.sprite.position.set(-9.1, 0.95, 1.2);
      g.add(vendorObj.sprite);

      const chickenTex = createChickenTexture();
      this.chickens = [
        { sprite: new THREE.Sprite(new THREE.SpriteMaterial({ map: chickenTex, transparent: true })), baseX: 3.4, baseZ: 7.8, phase: 0 },
        { sprite: new THREE.Sprite(new THREE.SpriteMaterial({ map: chickenTex, transparent: true })), baseX: 5.8, baseZ: 7.1, phase: 2.2 }
      ];
      this.chickens.forEach((c) => {
        c.sprite.scale.set(0.65, 0.65, 1);
        c.sprite.position.set(c.baseX, 0.32, c.baseZ);
        g.add(c.sprite);
      });
    }

    _buildIndoorScene() {
      const g = this.indoorGroup;
      const floorTex = createWoodFloorTexture(5, 4);
      const brickTex = createBrickTexture();
      const shelfTex = createBookshelfTexture();
      const rugTex = createRugTexture();

      // Floor
      const floor = new THREE.Mesh(
        new THREE.PlaneGeometry(14, 10),
        new THREE.MeshLambertMaterial({ map: floorTex })
      );
      floor.rotation.x = -Math.PI / 2;
      floor.receiveShadow = true;
      g.add(floor);

      // Warm cream walls (back + left + right)
      this._box(14.2, 4.2, 0.4, 0xf2e8d5, 0, 2.1, -5.0, g);
      this._box(14.2, 0.7, 0.45, 0x8a5a36, 0, 0.35, -4.96, g); // wood wainscoting
      this._box(0.4, 4.2, 10.2, 0xe8dcc6, -7.0, 2.1, 0, g);
      this._box(0.4, 4.2, 10.2, 0xe8dcc6, 7.0, 2.1, 0, g);
      // Glowing windows on left & right walls
      const winMat = new THREE.MeshBasicMaterial({ color: 0xffe6a3 });
      this._box(0.15, 1.5, 1.8, winMat, -6.78, 2.2, -1.0, g);
      this._box(0.15, 1.5, 1.8, winMat, 6.78, 2.2, -1.2, g);

      // Woven Central Rug
      const rug = new THREE.Mesh(
        new THREE.PlaneGeometry(6.8, 4.5),
        new THREE.MeshLambertMaterial({ map: rugTex })
      );
      rug.rotation.x = -Math.PI / 2;
      rug.position.set(-0.6, 0.02, -0.4);
      rug.receiveShadow = true;
      g.add(rug);

      // Brick Fireplace (Back-left)
      const brickMat = new THREE.MeshLambertMaterial({ map: brickTex });
      this._box(2.4, 2.2, 1.1, brickMat, -3.4, 1.1, -4.3, g);
      this._box(1.9, 2.0, 0.9, brickMat, -3.4, 3.1, -4.4, g);
      this._box(2.6, 0.18, 1.25, 0x704427, -3.4, 2.25, -4.25, g);
      this._box(1.1, 0.85, 0.2, 0x261715, -3.4, 0.45, -3.74, g);
      this.fireMesh = this._box(0.65, 0.45, 0.22, new THREE.MeshBasicMaterial({ color: 0xff8c32 }), -3.4, 0.35, -3.7, g);

      // Teal Sofa (Left)
      this._box(1.5, 0.75, 2.8, 0x6ba69d, -5.5, 0.38, -0.5, g);
      this._box(0.45, 1.2, 2.8, 0x589188, -6.05, 0.65, -0.5, g);
      this._box(1.5, 0.95, 0.38, 0x589188, -5.5, 0.55, -1.75, g);
      this._box(1.5, 0.95, 0.38, 0x589188, -5.5, 0.55, 0.75, g);

      // Bookshelf (Back-right)
      this._box(2.5, 2.8, 0.9, new THREE.MeshLambertMaterial({ map: shelfTex }), 2.4, 1.4, -4.3, g);

      // Cozy Armchair
      this._box(1.4, 0.75, 1.4, 0xe8ded1, 4.4, 0.38, -2.5, g);
      this._box(1.4, 1.2, 0.35, 0xd4c7b4, 4.4, 0.65, -3.05, g);

      // Wooden Work Desk + Retro Laptop (Right)
      this._box(1.6, 0.85, 2.2, 0x8a5832, 5.5, 0.42, 0.5, g);
      this._box(0.7, 0.08, 0.95, 0x3b3d42, 5.3, 0.9, 0.5, g); // laptop base
      this._box(0.08, 0.6, 0.95, new THREE.MeshBasicMaterial({ color: 0x7fd4ff }), 5.6, 1.22, 0.5, g); // glowing screen

      // Center Coffee Table + 2-Tier Birthday Cake
      this._box(1.9, 0.55, 1.3, 0x78492a, -0.8, 0.28, -0.5, g);
      this._box(0.75, 0.32, 0.75, 0xfcf4ea, -0.8, 0.7, -0.5, g); // cake base
      this._box(0.55, 0.24, 0.55, 0xf4b6c2, -0.8, 0.96, -0.5, g); // top pink tier
      this._box(0.08, 0.22, 0.08, 0xf3e5ab, -0.8, 1.18, -0.5, g); // candle
      this.cakeFlameMesh = this._box(0.12, 0.18, 0.12, new THREE.MeshBasicMaterial({ color: 0xffcc4d }), -0.8, 1.38, -0.5, g);

      // Side Table + Interactive Gift Box (Left-center)
      this._box(1.2, 0.55, 1.1, 0x78492a, -3.6, 0.28, 1.2, g);
      this._box(0.75, 0.55, 0.75, 0xb85d68, -3.6, 0.82, 1.2, g); // gift base
      this._box(0.16, 0.56, 0.77, 0xd4af37, -3.6, 0.82, 1.2, g); // ribbon
      this.giftLidMesh = new THREE.Group();
      this.giftLidMesh.position.set(-3.6, 0.42, 1.2);
      const lidBox = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.18, 0.84), new THREE.MeshLambertMaterial({ color: 0xdca194 }));
      lidBox.position.y = 0.72;
      const bowBox = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.16, 0.28), new THREE.MeshLambertMaterial({ color: 0xd4af37 }));
      bowBox.position.y = 0.86;
      this.giftLidMesh.add(lidBox, bowBox);
      g.add(this.giftLidMesh);

      // Exit Door Mat at bottom center
      this._box(1.6, 0.05, 0.85, 0x8c4a38, 0, 0.025, 4.45, g);

      // Sender NPC inside Ruang Keluarga
      const senderObj = this._makeBillboardSprite('sender', 1.9, { dir: 'down' });
      senderObj.sprite.position.set(1.6, 0.95, -0.8);
      g.add(senderObj.sprite);
    }

    // --- 2D Fallback Canvas Renderer (when WebGL is disabled/unavailable) ---
    _init2DFallback() {
      this.is2DFallback = true;
      const canvas = document.createElement('canvas');
      canvas.style.width = '100%';
      canvas.style.height = '100%';
      canvas.style.display = 'block';
      this.fallbackCanvas = canvas;
      this.fallbackCtx = canvas.getContext('2d');
      this.container.innerHTML = '';
      this.container.appendChild(canvas);

      this._onResize2D();
      window.addEventListener('resize', () => this._onResize2D());
      canvas.addEventListener('pointerdown', (e) => {
        if (!this.started || this.paused) return;
        const rect = canvas.getBoundingClientRect();
        const px = e.clientX - rect.left;
        const py = e.clientY - rect.top;
        const scale = Math.min(rect.width / 26, rect.height / 18);
        const cx = rect.width / 2;
        const cy = rect.height / 2;
        const wx = this.player.x + (px - cx) / scale;
        const wz = this.player.z + (py - cy) / scale;
        this._handleGroundClick(wx, wz);
      });
    }

    _onResize2D() {
      if (!this.fallbackCanvas) return;
      this.fallbackCanvas.width = this.container.clientWidth || window.innerWidth;
      this.fallbackCanvas.height = this.container.clientHeight || window.innerHeight;
    }

    _render2DFallback() {
      const ctx = this.fallbackCtx;
      const w = this.fallbackCanvas.width;
      const h = this.fallbackCanvas.height;
      const scale = Math.min(w / 24, h / 17);
      const cx = w / 2 - this.player.x * scale;
      const cy = h / 2 - this.player.z * scale;

      ctx.fillStyle = this.currentSceneName === 'outdoor' ? '#19231e' : '#1d1412';
      ctx.fillRect(0, 0, w, h);

      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(scale, scale);

      if (this.currentSceneName === 'outdoor') {
        // Grass
        ctx.fillStyle = '#5fa343';
        ctx.fillRect(-15, -10, 30, 24);
        // River
        ctx.fillStyle = '#5bb5b0';
        ctx.fillRect(-7.3, -9, 2.6, 22);
        // Bridge
        ctx.fillStyle = '#9b6b43';
        ctx.fillRect(-7.8, 2.3, 3.6, 2.4);
        // Stone paths
        ctx.fillStyle = '#b7aea2';
        ctx.fillRect(-1.7, -3.2, 3.4, 14);
        ctx.fillRect(-11.2, 2.4, 19.5, 2.2);
        ctx.fillRect(5.4, -0.3, 5.6, 8.2);
        // Cottage
        ctx.fillStyle = '#f6eedf';
        ctx.fillRect(-4.2, -7.4, 8.4, 4.2);
        ctx.fillStyle = '#3b593f';
        ctx.fillRect(-4.5, -7.8, 9.0, 2.4);
        ctx.fillStyle = '#784a2a';
        ctx.fillRect(-0.65, -3.8, 1.3, 0.8);
        // Props
        ctx.fillStyle = '#9b6b43';
        ctx.fillRect(1.6, 7.0, 0.8, 0.8); // Mailbox
        ctx.fillStyle = '#2f855a';
        ctx.fillRect(-12.2, -0.5, 2.8, 1.9); // Fruit stall
        ctx.fillStyle = '#6e2b33';
        ctx.fillRect(7.7, 0.8, 1.2, 1.0); // Arcade
        ctx.fillStyle = '#f7f3ea';
        ctx.fillRect(7.5, 5.2, 2.2, 1.2); // Photobooth
        drawChibiSprite(ctx, 'grandpa', { scale: 0.075, x: -3.3, y: -0.6 });
        drawChibiSprite(ctx, 'vendor', { scale: 0.075, x: -10.0, y: 0.1 });
      } else {
        ctx.fillStyle = '#c88e58';
        ctx.fillRect(-7, -5, 14, 10);
        ctx.fillStyle = '#73a39b';
        ctx.fillRect(-4.0, -2.6, 6.8, 4.5);
        ctx.fillStyle = '#a85343';
        ctx.fillRect(-4.6, -4.8, 2.4, 1.1); // Fireplace
        ctx.fillStyle = '#6ba69d';
        ctx.fillRect(-6.2, -1.9, 1.5, 2.8); // Sofa
        ctx.fillStyle = '#5c3828';
        ctx.fillRect(1.1, -4.8, 2.5, 1.0); // Bookshelf
        ctx.fillStyle = '#8a5832';
        ctx.fillRect(4.7, -0.6, 1.6, 2.2); // Desk
        ctx.fillStyle = '#fcf4ea';
        ctx.fillRect(-1.2, -0.9, 0.8, 0.8); // Cake
        ctx.fillStyle = '#b85d68';
        ctx.fillRect(-4.0, 0.8, 0.8, 0.8); // Gift
        drawChibiSprite(ctx, 'sender', { scale: 0.075, x: 0.7, y: -1.8 });
      }

      // Draw Player Annisa
      drawChibiSprite(ctx, 'annisa', {
        dir: this.player.dir,
        frame: this.player.frame,
        scale: 0.08,
        x: this.player.x - 0.95,
        y: this.player.z - 2.1
      });

      ctx.restore();
    }

    // --- Input & Movement ---
    _bindInput() {
      window.addEventListener('keydown', (e) => {
        if (!this.started || this.paused) return;
        const k = e.key.toLowerCase();
        if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) {
          this.keysDown.add(k);
          this.player.targetWalk = null;
          this.player.pendingInteractId = null;
        }
        if (k === 'e' || k === ' ' || k === 'enter') {
          if (this.nearInteractable) {
            e.preventDefault();
            this.onInteract(this.nearInteractable);
          }
        }
      });

      window.addEventListener('keyup', (e) => {
        this.keysDown.delete(e.key.toLowerCase());
      });
    }

    _onResize() {
      if (!this.renderer || !this.camera) return;
      const w = this.container.clientWidth || window.innerWidth;
      const h = this.container.clientHeight || window.innerHeight;
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
    }

    _onPointerDown(e) {
      if (!this.started || this.paused) return;
      const rect = this.renderer.domElement.getBoundingClientRect();
      const ndc = new THREE.Vector2(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1
      );
      this.raycaster.setFromCamera(ndc, this.camera);
      const hitPoint = new THREE.Vector3();
      if (this.raycaster.ray.intersectPlane(this.groundPlane, hitPoint)) {
        this._handleGroundClick(hitPoint.x, hitPoint.z);
      }
    }

    _handleGroundClick(wx, wz) {
      // Check if user clicked close to an interactable
      const interactables = this.scenesData[this.currentSceneName].interactables;
      const clickedTarget = interactables.find((item) => Math.hypot(wx - item.x, wz - item.z) < 1.65);

      if (clickedTarget) {
        const distNow = Math.hypot(this.player.x - clickedTarget.x, this.player.z - clickedTarget.z);
        if (distNow <= clickedTarget.radius) {
          this.onInteract(clickedTarget);
          return;
        }
        this.player.targetWalk = { x: clickedTarget.x, z: clickedTarget.z };
        this.player.pendingInteractId = clickedTarget.id;
      } else {
        const b = this.scenesData[this.currentSceneName].bounds;
        this.player.targetWalk = {
          x: Math.max(b.minX, Math.min(b.maxX, wx)),
          z: Math.max(b.minZ, Math.min(b.maxZ, wz))
        };
        this.player.pendingInteractId = null;
      }
    }

    _isBlocked(nx, nz) {
      const s = this.scenesData[this.currentSceneName];
      if (nx < s.bounds.minX || nx > s.bounds.maxX || nz < s.bounds.minZ || nz > s.bounds.maxZ) {
        return true;
      }
      const pad = 0.35;
      for (const box of s.obstacles) {
        if (nx > box.minX - pad && nx < box.maxX + pad && nz > box.minZ - pad && nz < box.maxZ + pad) {
          return true;
        }
      }
      return false;
    }

    _updatePlayer(dt) {
      if (!this.started || this.paused) return;

      let vx = this.virtualInput.dx;
      let vz = this.virtualInput.dz;

      if (this.keysDown.has('w') || this.keysDown.has('arrowup')) vz -= 1;
      if (this.keysDown.has('s') || this.keysDown.has('arrowdown')) vz += 1;
      if (this.keysDown.has('a') || this.keysDown.has('arrowleft')) vx -= 1;
      if (this.keysDown.has('d') || this.keysDown.has('arrowright')) vx += 1;

      if (vx === 0 && vz === 0 && this.player.targetWalk) {
        const dx = this.player.targetWalk.x - this.player.x;
        const dz = this.player.targetWalk.z - this.player.z;
        const dist = Math.hypot(dx, dz);
        if (this.player.pendingInteractId) {
          const targetObj = this.scenesData[this.currentSceneName].interactables.find(
            (i) => i.id === this.player.pendingInteractId
          );
          if (targetObj && Math.hypot(this.player.x - targetObj.x, this.player.z - targetObj.z) <= targetObj.radius * 0.85) {
            this.player.targetWalk = null;
            this.player.pendingInteractId = null;
            this.onInteract(targetObj);
            return;
          }
        }
        if (dist < 0.25) {
          this.player.targetWalk = null;
          this.player.pendingInteractId = null;
        } else {
          vx = dx / dist;
          vz = dz / dist;
        }
      }

      const speed = 5.4;
      const len = Math.hypot(vx, vz);
      if (len > 0.01) {
        const nx = vx / len;
        const nz = vz / len;
        const stepX = nx * speed * dt;
        const stepZ = nz * speed * dt;

        // Sliding collision check on X and Z independently
        if (!this._isBlocked(this.player.x + stepX, this.player.z)) {
          this.player.x += stepX;
        }
        if (!this._isBlocked(this.player.x, this.player.z + stepZ)) {
          this.player.z += stepZ;
        }

        // Update facing direction
        const prevDir = this.player.dir;
        if (Math.abs(nx) > Math.abs(nz)) {
          this.player.dir = nx > 0 ? 'right' : 'left';
        } else {
          this.player.dir = nz > 0 ? 'down' : 'up';
        }

        this.player.walkTimer += dt;
        const prevFrame = this.player.frame;
        this.player.frame = Math.floor(this.player.walkTimer * 6) % 2;
        if (prevDir !== this.player.dir || prevFrame !== this.player.frame) {
          this._refreshPlayerSprite();
        }
      } else if (this.player.frame !== 0) {
        this.player.frame = 0;
        this._refreshPlayerSprite();
      }

      this._syncPlayerVisuals();
      this._checkProximity();
    }

    _syncPlayerVisuals() {
      if (this.is2DFallback || !this.playerSpriteObj) return;
      this.playerSpriteObj.sprite.position.set(this.player.x, 0.98, this.player.z);
    }

    _checkProximity() {
      const list = this.scenesData[this.currentSceneName].interactables;
      let closest = null;
      let bestDist = Infinity;
      for (const item of list) {
        const d = Math.hypot(this.player.x - item.x, this.player.z - item.z);
        if (d <= item.radius && d < bestDist) {
          bestDist = d;
          closest = item;
        }
      }

      const screenPos = closest ? this._projectToScreen(closest.x, closest.anchorY, closest.z) : null;
      if (closest !== this.nearInteractable || closest) {
        this.nearInteractable = closest;
        this.onNearChange(closest, screenPos);
      }
    }

    _projectToScreen(x, y, z) {
      if (this.is2DFallback) {
        const w = this.fallbackCanvas.width;
        const h = this.fallbackCanvas.height;
        const scale = Math.min(w / 24, h / 17);
        return {
          x: w / 2 + (x - this.player.x) * scale,
          y: h / 2 + (z - this.player.z - 1.4) * scale
        };
      }
      if (!this.camera || !this.renderer) return null;
      const vec = new THREE.Vector3(x, y, z);
      vec.project(this.camera);
      const w = this.renderer.domElement.clientWidth;
      const h = this.renderer.domElement.clientHeight;
      return {
        x: (vec.x * 0.5 + 0.5) * w,
        y: (-vec.y * 0.5 + 0.5) * h
      };
    }

    _updateCamera(dt) {
      if (this.is2DFallback || !this.camera) return;

      if (!this.started) {
        // Gentle title-screen diorama pan overlooking Taman Kecil
        const sway = Math.sin(this.animTime * 0.35) * 1.4;
        this.camera.position.set(sway, 8.8, 17.5);
        this.camera.lookAt(0, 1.2, 1.0);
        return;
      }

      const camDistZ = this.currentSceneName === 'outdoor' ? 10.6 : 8.8;
      const camHeight = this.currentSceneName === 'outdoor' ? 8.2 : 7.0;
      const desiredX = this.player.x * 0.72;
      const desiredZ = this.player.z + camDistZ;

      const lerp = 1 - Math.exp(-5.5 * dt);
      this.camera.position.x += (desiredX - this.camera.position.x) * lerp;
      this.camera.position.y += (camHeight - this.camera.position.y) * lerp;
      this.camera.position.z += (desiredZ - this.camera.position.z) * lerp;
      this.camera.lookAt(this.player.x * 0.78, 0.9, this.player.z - 0.8);
    }

    _animateProps(dt) {
      this.animTime += dt;
      if (this.is2DFallback) return;

      // Water ripple UV drift
      if (this.waterTex) {
        this.waterTex.offset.y = (this.animTime * 0.25) % 1;
      }

      // Quest indicator bounce
      if (this.questArrowSprite && this.questArrowSprite.visible && this.questArrowBase) {
        this.questArrowSprite.position.y = this.questArrowBase.y + Math.sin(this.animTime * 4.2) * 0.16;
      }

      // Chickens gentle wandering
      if (this.chickens && this.currentSceneName === 'outdoor') {
        this.chickens.forEach((c) => {
          c.sprite.position.x = c.baseX + Math.sin(this.animTime * 1.2 + c.phase) * 0.55;
          c.sprite.position.z = c.baseZ + Math.cos(this.animTime * 0.9 + c.phase) * 0.35;
        });
      }

      // Fireplace & candle flicker
      if (this.fireMesh && this.currentSceneName === 'indoor') {
        this.fireMesh.scale.y = 0.85 + Math.sin(this.animTime * 11) * 0.22;
      }
      if (this.cakeFlameMesh && this.cakeFlameMesh.visible && this.currentSceneName === 'indoor') {
        this.cakeFlameMesh.scale.setScalar(0.9 + Math.sin(this.animTime * 13) * 0.18);
      }
    }

    _loop() {
      const now = performance.now();
      const dt = Math.min(0.05, (now - this.lastTick) / 1000);
      this.lastTick = now;

      this._updatePlayer(dt);
      this._updateCamera(dt);
      this._animateProps(dt);

      if (this.is2DFallback) {
        this._render2DFallback();
      } else if (this.renderer && this.scene && this.camera) {
        this.renderer.render(this.scene, this.camera);
      }

      requestAnimationFrame(() => this._loop());
    }
  }

  window.BirthdayWorld = BirthdayWorld;
})();
