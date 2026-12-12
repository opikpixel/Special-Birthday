/**
 * script.js — Special Birthday Pixel Quest 3D for Annisa
 * Coordinates:
 *  1. Gate Quiz verification ("Annisa") + Confetti celebration
 *  2. 6-Stage Quest State Machine connecting Taman Kecil & Ruang Keluarga
 *  3. Audio Synthesizer (Music Box + Garden Waltz + Optional MP3 + Cassette UI Sync)
 *  4. Interactive Gift Box, Laptop Retro OS, Make-a-Wish Cake & Starry Finale
 *  5. Bonus Mini-Games: Block Drop Arcade & 3-Shot Pixel Photobooth
 */

document.addEventListener('DOMContentLoaded', () => {
  // --- Core DOM References ---
  const worldStage = document.getElementById('world-stage');
  const titleGateScreen = document.getElementById('title-gate-screen');
  const gameHud = document.getElementById('game-hud');
  const liveAnnouncer = document.getElementById('live-announcer');

  // Gate Elements
  const gateForm = document.getElementById('gate-form');
  const nameInput = document.getElementById('birthday-name-input');
  const gateFeedback = document.getElementById('gate-feedback');
  const gateSubmitBtn = document.getElementById('gate-submit-btn');

  // HUD Elements
  const questTrackerBtn = document.getElementById('quest-tracker-btn');
  const questProgressCount = document.getElementById('quest-progress-count');
  const questCurrentTitle = document.getElementById('quest-current-title');
  const questCurrentHint = document.getElementById('quest-current-hint');
  const sceneLocationName = document.getElementById('scene-location-name');
  const interactPrompt = document.getElementById('interact-prompt');
  const interactPromptText = document.getElementById('interact-prompt-text');
  const hudToast = document.getElementById('hud-toast');

  // Top-right Controls
  const openMapBtn = document.getElementById('open-map-btn');
  const openHelpBtn = document.getElementById('open-help-btn');
  const musicToggleBtn = document.getElementById('music-toggle-btn');
  const musicLabel = document.getElementById('music-label');
  const bgAudioElement = document.getElementById('bg-audio');

  // Gift Elements
  const giftBoxBtn = document.getElementById('gift-box-btn');
  const giftTapBadge = document.getElementById('gift-tap-badge');
  const giftMessageCard = document.getElementById('gift-message-card');
  const giftNextBtn = document.getElementById('gift-next-btn');

  // --- Draw NPC Dialog Portraits using shared PixelArtSprites ---
  function renderNpcPortraits() {
    if (!window.PixelArtSprites) return;
    const grandpaCanvas = document.getElementById('grandpa-portrait');
    if (grandpaCanvas) {
      const ctx = grandpaCanvas.getContext('2d');
      ctx.clearRect(0, 0, 64, 64);
      window.PixelArtSprites.drawChibiSprite(ctx, 'grandpa', { scale: 2, x: 8, y: 2 });
    }
    const senderCanvas = document.getElementById('sender-portrait');
    if (senderCanvas) {
      const ctx = senderCanvas.getContext('2d');
      ctx.clearRect(0, 0, 64, 64);
      window.PixelArtSprites.drawChibiSprite(ctx, 'sender', { scale: 2, x: 8, y: 2 });
    }
  }
  renderNpcPortraits();

  // --- Toast & Announcer Helper ---
  let toastTimer = null;
  function showToast(msg) {
    if (liveAnnouncer) liveAnnouncer.textContent = msg;
    if (!hudToast) return;
    hudToast.textContent = msg;
    hudToast.classList.remove('is-hidden');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      hudToast.classList.add('is-hidden');
    }, 3200);
  }

  // --- Gentle Music Box Synthesizer + Optional MP3 Player ---
  class BirthdayMusicController {
    constructor(audioEl, toggleBtn, labelEl) {
      this.audioEl = audioEl;
      this.toggleBtn = toggleBtn;
      this.labelEl = labelEl;
      this.isPlaying = false;
      this.audioCtx = null;
      this.noteTimer = null;
      this.noteIndex = 0;
      this.trackIndex = 0;
      this.useHtmlAudio = Boolean(this.audioEl && this.audioEl.getAttribute('src'));

      this.tracks = [
        {
          name: 'Kotak Musik — Happy Birthday',
          tempoMs: 760,
          notes: [
            { f: 523.25, d: 0.45 }, { f: 523.25, d: 0.35 }, { f: 587.33, d: 0.75 },
            { f: 523.25, d: 0.75 }, { f: 698.46, d: 0.75 }, { f: 659.25, d: 1.35 },
            { f: 523.25, d: 0.45 }, { f: 523.25, d: 0.35 }, { f: 587.33, d: 0.75 },
            { f: 523.25, d: 0.75 }, { f: 783.99, d: 0.75 }, { f: 698.46, d: 1.35 },
            { f: 523.25, d: 0.45 }, { f: 523.25, d: 0.35 }, { f: 1046.50, d: 0.75 },
            { f: 880.00, d: 0.75 }, { f: 698.46, d: 0.75 }, { f: 659.25, d: 0.75 },
            { f: 587.33, d: 1.25 }, { f: 932.33, d: 0.45 }, { f: 932.33, d: 0.35 },
            { f: 880.00, d: 0.75 }, { f: 698.46, d: 0.75 }, { f: 783.99, d: 0.75 },
            { f: 698.46, d: 1.65 }
          ]
        },
        {
          name: 'Taman Kecil — Melodi Hangat',
          tempoMs: 680,
          notes: [
            { f: 523.25, d: 0.6 }, { f: 659.25, d: 0.6 }, { f: 783.99, d: 0.6 }, { f: 987.77, d: 1.1 },
            { f: 880.00, d: 0.6 }, { f: 783.99, d: 0.6 }, { f: 659.25, d: 1.1 },
            { f: 587.33, d: 0.6 }, { f: 698.46, d: 0.6 }, { f: 880.00, d: 0.6 }, { f: 783.99, d: 1.1 },
            { f: 659.25, d: 0.6 }, { f: 587.33, d: 0.6 }, { f: 523.25, d: 1.4 }
          ]
        }
      ];
    }

    initContext() {
      if (!this.audioCtx) {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (AudioContextClass) {
          this.audioCtx = new AudioContextClass();
          this.compressor = this.audioCtx.createDynamicsCompressor();
          this.compressor.threshold.setValueAtTime(-16, this.audioCtx.currentTime);
          this.compressor.knee.setValueAtTime(24, this.audioCtx.currentTime);
          this.compressor.ratio.setValueAtTime(8, this.audioCtx.currentTime);
          this.compressor.attack.setValueAtTime(0.005, this.audioCtx.currentTime);
          this.compressor.release.setValueAtTime(0.2, this.audioCtx.currentTime);
          this.compressor.connect(this.audioCtx.destination);
        }
      }
      if (this.audioCtx && this.audioCtx.state === 'suspended') {
        this.audioCtx.resume();
      }
    }

    playBellNote(freq, duration, vol = 0.24) {
      if (!this.audioCtx) return;
      const now = this.audioCtx.currentTime;
      const targetNode = this.compressor || this.audioCtx.destination;

      const mainOsc = this.audioCtx.createOscillator();
      const warmOsc = this.audioCtx.createOscillator();
      const mainGain = this.audioCtx.createGain();
      const warmGain = this.audioCtx.createGain();

      mainOsc.type = 'sine';
      mainOsc.frequency.setValueAtTime(freq, now);
      warmOsc.type = 'sine';
      warmOsc.frequency.setValueAtTime(freq * 0.5, now);

      mainGain.gain.setValueAtTime(0.001, now);
      mainGain.gain.linearRampToValueAtTime(vol, now + 0.025);
      mainGain.gain.exponentialRampToValueAtTime(0.001, now + duration + 0.6);

      warmGain.gain.setValueAtTime(0.001, now);
      warmGain.gain.linearRampToValueAtTime(vol * 0.6, now + 0.03);
      warmGain.gain.exponentialRampToValueAtTime(0.001, now + duration + 0.65);

      mainOsc.connect(mainGain);
      warmOsc.connect(warmGain);
      mainGain.connect(targetNode);
      warmGain.connect(targetNode);

      mainOsc.start(now);
      warmOsc.start(now);
      mainOsc.stop(now + duration + 0.65);
      warmOsc.stop(now + duration + 0.7);
    }

    playChime() {
      this.initContext();
      if (!this.audioCtx) return;
      [659.25, 880, 1046.5].forEach((f, idx) => {
        setTimeout(() => this.playBellNote(f, 0.3, 0.14), idx * 75);
      });
    }

    scheduleNextNote() {
      if (!this.isPlaying) return;
      const track = this.tracks[this.trackIndex];
      const note = track.notes[this.noteIndex];
      this.playBellNote(note.f, note.d);
      this.noteIndex = (this.noteIndex + 1) % track.notes.length;
      this.noteTimer = setTimeout(() => this.scheduleNextNote(), note.d * track.tempoMs);
    }

    start() {
      if (this.isPlaying) return;
      this.isPlaying = true;
      this.updateUI();

      if (this.useHtmlAudio) {
        this.audioEl.volume = 0.5;
        this.audioEl.play().catch(() => {
          this.useHtmlAudio = false;
          this.initContext();
          this.scheduleNextNote();
        });
      } else {
        this.initContext();
        this.scheduleNextNote();
      }
    }

    stop() {
      this.isPlaying = false;
      this.updateUI();
      if (this.noteTimer) {
        clearTimeout(this.noteTimer);
        this.noteTimer = null;
      }
      if (this.audioEl) {
        this.audioEl.pause();
      }
    }

    toggle() {
      if (this.isPlaying) this.stop();
      else this.start();
    }

    switchTrack(delta) {
      this.trackIndex = (this.trackIndex + delta + this.tracks.length) % this.tracks.length;
      this.noteIndex = 0;
      if (this.isPlaying && !this.useHtmlAudio) {
        if (this.noteTimer) clearTimeout(this.noteTimer);
        this.scheduleNextNote();
      }
      this.updateUI();
    }

    updateUI() {
      if (this.toggleBtn && this.labelEl) {
        this.toggleBtn.setAttribute('aria-pressed', String(this.isPlaying));
        this.labelEl.textContent = this.isPlaying ? 'Musik: Menyala' : 'Musik: Mati';
      }
      const cassetteEl = document.getElementById('pixel-cassette');
      const eqEl = document.getElementById('cassette-eq');
      const toggleCassetteBtn = document.getElementById('btn-cassette-toggle');
      const trackTitleEl = document.getElementById('cassette-track-title');

      if (cassetteEl) cassetteEl.classList.toggle('is-spinning', this.isPlaying);
      if (eqEl) eqEl.classList.toggle('is-playing', this.isPlaying);
      if (toggleCassetteBtn) toggleCassetteBtn.textContent = this.isPlaying ? '❚❚ Jeda' : '▶ Putar';
      if (trackTitleEl) trackTitleEl.textContent = this.tracks[this.trackIndex].name;
    }
  }

  const musicController = new BirthdayMusicController(bgAudioElement, musicToggleBtn, musicLabel);
  if (musicToggleBtn) {
    musicToggleBtn.addEventListener('click', () => musicController.toggle());
  }

  // --- Confetti Celebration Canvas ---
  const canvas = document.getElementById('confetti-canvas');
  const ctx = canvas ? canvas.getContext('2d') : null;
  let confettiPieces = [];
  let confettiAnimId = null;

  function resizeCanvas() {
    if (!canvas) return;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();

  function launchConfetti(particleCount = 95) {
    if (!ctx || !canvas) return;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const palette = ['#d4af37', '#f3e5ab', '#e8b4b8', '#dca194', '#fff5e4', '#c97b84'];
    for (let i = 0; i < particleCount; i++) {
      confettiPieces.push({
        x: canvas.width * 0.5 + (Math.random() - 0.5) * 220,
        y: canvas.height * 0.52,
        vx: (Math.random() - 0.5) * 14,
        vy: -(Math.random() * 12 + 5),
        size: Math.random() * 8 + 5,
        color: palette[Math.floor(Math.random() * palette.length)],
        rotation: Math.random() * 360,
        rotationSpeed: (Math.random() - 0.5) * 8,
        gravity: 0.24,
        opacity: 1,
        shape: Math.random() > 0.35 ? 'rect' : 'circle'
      });
    }

    if (!confettiAnimId) animateConfetti();
  }

  function animateConfetti() {
    if (!ctx || !canvas) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    confettiPieces.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += p.gravity;
      p.vx *= 0.99;
      p.rotation += p.rotationSpeed;
      if (p.y > canvas.height * 0.75) p.opacity -= 0.025;

      ctx.save();
      ctx.globalAlpha = Math.max(0, p.opacity);
      ctx.translate(p.x, p.y);
      ctx.rotate((p.rotation * Math.PI) / 180);
      ctx.fillStyle = p.color;
      if (p.shape === 'circle') {
        ctx.beginPath();
        ctx.arc(0, 0, p.size * 0.55, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
      }
      ctx.restore();
    });

    confettiPieces = confettiPieces.filter((p) => p.opacity > 0 && p.y < canvas.height + 40);
    if (confettiPieces.length > 0) {
      confettiAnimId = requestAnimationFrame(animateConfetti);
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      confettiAnimId = null;
    }
  }

  // --- Modal Manager ---
  let activeModalId = null;
  function openModal(modalId) {
    closeAllModals(false);
    const modalEl = document.getElementById(modalId);
    if (!modalEl) return;
    modalEl.classList.remove('is-hidden');
    activeModalId = modalId;
    if (world) world.setPaused(true);

    // Focus close button or primary action for accessibility
    const focusTarget = modalEl.querySelector('.pixel-action-btn, .starry-cta-btn, .pixel-close-btn');
    if (focusTarget) {
      setTimeout(() => focusTarget.focus({ preventScroll: true }), 40);
    }
  }

  function closeAllModals(resumeWorld = true) {
    document.querySelectorAll('.rpg-modal-backdrop').forEach((m) => m.classList.add('is-hidden'));
    activeModalId = null;
    if (resumeWorld && world) world.setPaused(false);
    if (blockDropGame) blockDropGame.pause();
  }

  document.querySelectorAll('[data-close-modal]').forEach((btn) => {
    btn.addEventListener('click', () => closeAllModals(true));
  });

  document.querySelectorAll('[data-jump-modal]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-jump-modal');
      if (targetId) openModal(targetId);
    });
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && activeModalId) {
      closeAllModals(true);
    }
  });

  // --- Quest State Machine ---
  const questState = {
    mailboxRead: false,
    keyCollected: false,
    enteredHouse: false,
    scrollRead: false,
    giftOpened: false,
    laptopOpened: false,
    cakeBlown: false
  };

  function updateQuestUI() {
    let completed = 0;
    if (questState.mailboxRead) completed++;
    if (questState.keyCollected) completed++;
    if (questState.enteredHouse) completed++;
    if (questState.scrollRead) completed++;
    if (questState.giftOpened && questState.laptopOpened) completed++;
    if (questState.cakeBlown) completed++;

    if (questProgressCount) questProgressCount.textContent = `${completed}/6`;

    let title = '';
    let hint = '';
    let targetId = null;

    if (!questState.mailboxRead) {
      title = 'Baca kotak surat di Taman Kecil';
      hint = 'Dekati kotak surat kayu di sebelah kanan tempatmu berdiri';
      targetId = 'mailbox';
    } else if (!questState.keyCollected) {
      title = 'Cari kunci rumah di Gerai Buah';
      hint = 'Sebrangi jembatan kayu sebelah kiri menuju gerai buah';
      targetId = 'fruit_stall';
    } else if (!questState.enteredHouse) {
      title = 'Buka pintu rumah utama';
      hint = 'Kembali ke tangga rumah utama & buka pintunya';
      targetId = 'house_door';
    } else if (!questState.scrollRead) {
      title = 'Bicara dengannya & baca surat';
      hint = 'Ajak bicara temanmu di Ruang Keluarga';
      targetId = 'sender';
    } else if (!questState.giftOpened) {
      title = 'Buka Kotak Kado spesialmu';
      hint = 'Hampiri kotak kado di meja samping kiri';
      targetId = 'gift';
    } else if (!questState.laptopOpened) {
      title = 'Cek Laptop Doa & Musik';
      hint = 'Buka laptop di meja kayu sebelah kanan ruangan';
      targetId = 'laptop';
    } else if (!questState.cakeBlown) {
      title = 'Tiup lilin kue ulang tahun';
      hint = 'Hampiri kue 2 tingkat di meja tengah ruang tamu';
      targetId = 'cake';
    } else {
      title = 'Petualangan Selesai ✨';
      hint = 'Bebas jelajahi Taman Kecil, Arcade & Studio Foto!';
      targetId = null;
    }

    if (questCurrentTitle) questCurrentTitle.textContent = title;
    if (questCurrentHint) questCurrentHint.textContent = hint;
    if (world) world.setActiveQuestTarget(targetId);

    // Update Map Badges
    const setBadge = (id, done, textDone = 'Selesai', textWait = 'Belum') => {
      const el = document.getElementById(id);
      if (!el) return;
      el.textContent = done ? textDone : textWait;
      el.classList.toggle('is-done', done);
    };
    setBadge('status-mailbox', questState.mailboxRead);
    setBadge('status-key', questState.keyCollected);
    setBadge('status-door', questState.keyCollected, 'Terbuka', 'Terkunci');
    setBadge('status-scroll', questState.scrollRead);
    setBadge('status-gift', questState.giftOpened);
    setBadge('status-laptop', questState.laptopOpened);
    setBadge('status-cake', questState.cakeBlown);

    // Update Grandpa Dialog dynamically
    const grandpaText = document.getElementById('grandpa-dialog-text');
    if (grandpaText) {
      if (!questState.keyCollected) {
        grandpaText.textContent = 'Selamat ulang tahun, Annisa! Ada seseorang yang menunggumu di dalam rumah. Tapi pintunya terkunci... katanya ia sempat menitipkan kunci di Gerai Buah di seberang jembatan kayu sebelah kiri.';
      } else if (!questState.enteredHouse) {
        grandpaText.textContent = 'Wah, kunci rumahnya sudah ketemu! Silakan langsung menuju pintu rumah utama di atas tangga batu ini yaa.';
      } else {
        grandpaText.textContent = 'Jangan lupa juga mampir ke Mesin Arcade dan Studio Foto di sebelah kanan taman kalau ingin bermain atau berfoto!';
      }
    }
  }

  // --- Initialize 3D / 2D Pixel World ---
  const world = window.BirthdayWorld
    ? new window.BirthdayWorld(worldStage, {
        onInteract(item) {
          handleWorldInteract(item);
        },
        onNearChange(item, screenPos) {
          if (!interactPrompt || !interactPromptText) return;
          if (!item || activeModalId) {
            interactPrompt.classList.add('is-hidden');
            return;
          }
          interactPromptText.textContent = item.label;
          if (screenPos) {
            const clampedX = Math.max(95, Math.min(window.innerWidth - 95, screenPos.x));
            const clampedY = Math.max(90, Math.min(window.innerHeight - 90, screenPos.y));
            interactPrompt.style.left = `${clampedX}px`;
            interactPrompt.style.top = `${clampedY}px`;
          }
          interactPrompt.classList.remove('is-hidden');
        },
        onSceneChange(sceneName) {
          if (sceneLocationName) {
            sceneLocationName.textContent = sceneName === 'outdoor' ? 'Taman Kecil' : 'Ruang Keluarga';
          }
        }
      })
    : null;

  if (world) {
    world.init();
  }

  function handleWorldInteract(item) {
    if (!item) return;
    switch (item.id) {
      case 'mailbox':
        questState.mailboxRead = true;
        updateQuestUI();
        musicController.playChime();
        openModal('modal-mailbox');
        break;
      case 'grandpa':
        openModal('modal-grandpa');
        break;
      case 'house_door':
        if (!questState.keyCollected) {
          openModal('modal-locked');
        } else {
          questState.enteredHouse = true;
          updateQuestUI();
          musicController.playChime();
          world.switchScene('indoor');
          showToast('Selamat datang di Ruang Keluarga! 🏡');
        }
        break;
      case 'fruit_stall':
        if (!questState.keyCollected) {
          openModal('modal-key-found');
        } else {
          showToast('Kunci rumah sudah kamu simpan. Menuju pintu rumah utama yuk!');
        }
        break;
      case 'sender':
        openModal('modal-apology');
        break;
      case 'gift':
        openModal('modal-gift');
        break;
      case 'laptop':
        questState.laptopOpened = true;
        updateQuestUI();
        openModal('modal-laptop');
        break;
      case 'cake':
        if (questState.cakeBlown) {
          openModal('modal-finale');
        } else {
          openModal('modal-cake');
        }
        break;
      case 'exit_door':
        world.switchScene('outdoor');
        showToast('Kembali ke Taman Kecil 🌿');
        break;
      case 'arcade':
        openModal('modal-arcade');
        if (blockDropGame) {
          if (!blockDropGame.hasStarted) blockDropGame.start();
          else blockDropGame.resume();
        }
        break;
      case 'photobooth':
        openModal('modal-photobooth');
        if (photoboothApp) photoboothApp.renderLive();
        break;
      default:
        break;
    }
  }

  if (interactPrompt) {
    interactPrompt.addEventListener('click', () => {
      if (world) world.triggerInteract();
    });
  }

  // --- Modal Action Buttons ---
  const btnSaveMailbox = document.getElementById('btn-save-mailbox-clue');
  if (btnSaveMailbox) {
    btnSaveMailbox.addEventListener('click', () => {
      questState.mailboxRead = true;
      updateQuestUI();
      closeAllModals(true);
      showToast('Petunjuk disimpan! Coba periksa pintu rumah atau jembatan di kiri.');
    });
  }

  const btnHintFindKey = document.getElementById('btn-hint-find-key');
  if (btnHintFindKey) {
    btnHintFindKey.addEventListener('click', () => {
      closeAllModals(true);
      showToast('Petunjuk: Sebrangi jembatan kayu di sebelah kiri ke Gerai Buah! 🍎');
    });
  }

  const btnCollectKey = document.getElementById('btn-collect-key');
  if (btnCollectKey) {
    btnCollectKey.addEventListener('click', () => {
      questState.keyCollected = true;
      if (world) world.setKeyCollected(true);
      updateQuestUI();
      musicController.playChime();
      launchConfetti(45);
      closeAllModals(true);
      showToast('Kunci rumah didapatkan! Sekarang kamu bisa membuka pintu rumah utama 🗝️');
    });
  }

  const btnOpenScroll = document.getElementById('btn-open-scroll-letter');
  if (btnOpenScroll) {
    btnOpenScroll.addEventListener('click', () => {
      questState.scrollRead = true;
      updateQuestUI();
      openModal('modal-scroll-letter');
    });
  }

  const btnFinishScroll = document.getElementById('btn-finish-scroll');
  if (btnFinishScroll) {
    btnFinishScroll.addEventListener('click', () => {
      questState.scrollRead = true;
      updateQuestUI();
      closeAllModals(true);
      showToast('Sekarang buka Kotak Kado di meja samping kiri ya! 🎁');
    });
  }

  // Gift Box Unwrapping
  if (giftBoxBtn) {
    giftBoxBtn.addEventListener('click', () => {
      if (questState.giftOpened) return;
      questState.giftOpened = true;
      if (world) world.setGiftOpened(true);

      giftBoxBtn.setAttribute('aria-expanded', 'true');
      if (giftTapBadge) {
        giftTapBadge.textContent = 'Hadiah Terbuka! 🎉';
      }
      if (giftMessageCard) {
        giftMessageCard.classList.add('is-revealed');
        giftMessageCard.removeAttribute('aria-hidden');
      }
      if (giftNextBtn) {
        giftNextBtn.removeAttribute('disabled');
      }

      updateQuestUI();
      musicController.playChime();
      launchConfetti(70);
      if (liveAnnouncer) {
        liveAnnouncer.textContent = 'Kado terbuka! Sebagai bentuk biar jadi teman lagi, terima hadiahnya ygy.';
      }
    });
  }

  if (giftNextBtn) {
    giftNextBtn.addEventListener('click', () => {
      if (world) world.teleportTo('indoor', 'laptop');
      questState.laptopOpened = true;
      updateQuestUI();
      openModal('modal-laptop');
    });
  }

  // Cake Candle Blow -> Starry Finale
  const btnBlowCandle = document.getElementById('btn-blow-candle');
  const cakeFlame = document.getElementById('cake-flame');
  if (btnBlowCandle) {
    btnBlowCandle.addEventListener('click', () => {
      if (cakeFlame) cakeFlame.classList.add('is-blown');
      questState.cakeBlown = true;
      if (world) world.setCakeBlown(true);
      updateQuestUI();
      musicController.playChime();
      launchConfetti(125);
      setTimeout(() => {
        openModal('modal-finale');
      }, 650);
    });
  }

  // Restart Book / Quest Button
  const restartBookBtn = document.getElementById('restart-book-btn');
  if (restartBookBtn) {
    restartBookBtn.addEventListener('click', () => {
      Object.keys(questState).forEach((k) => {
        questState[k] = false;
      });
      if (world) {
        world.setKeyCollected(false);
        world.setGiftOpened(false);
        world.setCakeBlown(false);
        world.switchScene('outdoor', { x: 0, z: 9.0 });
      }
      if (giftBoxBtn) giftBoxBtn.setAttribute('aria-expanded', 'false');
      if (giftTapBadge) giftTapBadge.textContent = 'Ketuk kado untuk membuka ✨';
      if (giftMessageCard) {
        giftMessageCard.classList.remove('is-revealed');
        giftMessageCard.setAttribute('aria-hidden', 'true');
      }
      if (cakeFlame) cakeFlame.classList.remove('is-blown');
      updateQuestUI();
      closeAllModals(true);
      showToast('Petualangan dimulai ulang dari Taman Kecil! ✨');
    });
  }

  // --- Laptop Retro OS Tabs & Cassette Controls ---
  const dockButtons = document.querySelectorAll('[data-os-tab]');
  const osTabMap = {
    wishes: { panelId: 'os-tab-wishes', title: '📋 Catatan & Doa-Doa' },
    letters: { panelId: 'os-tab-letters', title: '✉️ Arsip Surat' },
    album: { panelId: 'os-tab-album', title: '🖼️ Kenangan Kita' },
    music: { panelId: 'os-tab-music', title: '📼 Pemutar Kaset Musik' }
  };
  const osTitleEl = document.getElementById('laptop-os-title');

  dockButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-os-tab');
      const info = osTabMap[key];
      if (!info) return;

      dockButtons.forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');

      document.querySelectorAll('.os-tab-panel').forEach((panel) => {
        const match = panel.id === info.panelId;
        panel.hidden = !match;
        panel.classList.toggle('is-active', match);
      });
      if (osTitleEl) osTitleEl.textContent = info.title;
    });
  });

  const btnCassetteToggle = document.getElementById('btn-cassette-toggle');
  const btnPrevTrack = document.getElementById('btn-prev-track');
  const btnNextTrack = document.getElementById('btn-next-track');
  if (btnCassetteToggle) btnCassetteToggle.addEventListener('click', () => musicController.toggle());
  if (btnPrevTrack) btnPrevTrack.addEventListener('click', () => musicController.switchTrack(-1));
  if (btnNextTrack) btnNextTrack.addEventListener('click', () => musicController.switchTrack(1));

  // --- Map, Help & Teleport Buttons ---
  if (questTrackerBtn) questTrackerBtn.addEventListener('click', () => openModal('modal-quest-map'));
  if (openMapBtn) openMapBtn.addEventListener('click', () => openModal('modal-quest-map'));
  if (openHelpBtn) openHelpBtn.addEventListener('click', () => openModal('modal-controls-help'));

  document.querySelectorAll('[data-teleport-scene]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetScene = btn.getAttribute('data-teleport-scene');
      const targetId = btn.getAttribute('data-teleport-target');
      if (targetScene === 'indoor' && !questState.keyCollected) {
        questState.keyCollected = true;
        questState.enteredHouse = true;
        if (world) world.setKeyCollected(true);
        updateQuestUI();
      }
      if (world) world.teleportTo(targetScene, targetId);
      closeAllModals(true);
      showToast(`Pindah ke lokasi tujuan! Tekan E atau ketuk untuk berinteraksi.`);
    });
  });

  // --- Virtual Touch D-Pad Controls ---
  const dirVectors = {
    up: { dx: 0, dz: -1 },
    down: { dx: 0, dz: 1 },
    left: { dx: -1, dz: 0 },
    right: { dx: 1, dz: 0 }
  };

  document.querySelectorAll('.dpad-btn[data-dir]').forEach((btn) => {
    const dir = btn.getAttribute('data-dir');
    const vec = dirVectors[dir];
    if (!vec) return;

    const press = (e) => {
      e.preventDefault();
      if (world) world.setVirtualInput(vec.dx, vec.dz);
    };
    const release = () => {
      if (world) world.setVirtualInput(0, 0);
    };

    btn.addEventListener('pointerdown', press);
    btn.addEventListener('pointerup', release);
    btn.addEventListener('pointercancel', release);
    btn.addEventListener('pointerleave', release);
  });

  const dpadInteractBtn = document.getElementById('dpad-interact-btn');
  if (dpadInteractBtn) {
    dpadInteractBtn.addEventListener('click', () => {
      if (world) world.triggerInteract();
    });
  }

  // --- Gate Quiz Validation ("Annisa") ---
  function isAnswerAnnisa(rawVal) {
    const cleaned = rawVal.trim().toLowerCase();
    return cleaned === 'annisa' || cleaned.includes('annisa');
  }

  function showGateError(message) {
    if (!nameInput || !gateFeedback) return;
    nameInput.setAttribute('aria-invalid', 'true');
    gateFeedback.textContent = message;
    gateFeedback.className = 'gate-feedback is-error';
    if (liveAnnouncer) liveAnnouncer.textContent = message;
  }

  function clearGateError() {
    if (!nameInput || !gateFeedback) return;
    nameInput.removeAttribute('aria-invalid');
    if (gateFeedback.classList.contains('is-error')) {
      gateFeedback.textContent = '';
      gateFeedback.className = 'gate-feedback';
    }
  }

  if (nameInput) {
    nameInput.addEventListener('input', () => clearGateError());
    nameInput.addEventListener('blur', () => {
      const val = nameInput.value.trim();
      if (val.length > 0 && !isAnswerAnnisa(val)) {
        showGateError('Hmm, belum tepat nih. Coba ketik nama yang sesuai ✨');
      }
    });
  }

  if (gateForm) {
    gateForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!nameInput) return;

      const value = nameInput.value;
      if (!value.trim()) {
        showGateError('Isi dulu yaa namanya sebelum membuka buku ini 😊');
        nameInput.focus();
        return;
      }

      if (!isAnswerAnnisa(value)) {
        showGateError('Hmm, sepertinya bukan itu namanya. Coba ketik nama yang sesuai 🌸');
        nameInput.focus();
        return;
      }

      clearGateError();
      if (gateSubmitBtn) gateSubmitBtn.disabled = true;

      const successMsg = 'Yeah kamu orang yang tepat ! ✨';
      if (gateFeedback) {
        gateFeedback.textContent = successMsg;
        gateFeedback.className = 'gate-feedback is-success';
      }
      if (liveAnnouncer) liveAnnouncer.textContent = successMsg;

      musicController.start();
      launchConfetti(110);

      setTimeout(() => {
        if (titleGateScreen) titleGateScreen.classList.remove('is-visible');
        if (gameHud) {
          gameHud.classList.remove('is-hidden');
          gameHud.setAttribute('aria-hidden', 'false');
        }
        if (world) world.start();
        updateQuestUI();
        showToast('Selamat datang di Taman Kecil, Annisa! 🌿');
      }, 1250);
    });
  }

  // =========================================================
  // MINI-GAME 1: BLOCK DROP ARCADE (Tetris)
  // =========================================================
  class BlockDropGame {
    constructor() {
      this.boardCanvas = document.getElementById('tetris-board');
      this.nextCanvas = document.getElementById('tetris-next-canvas');
      if (!this.boardCanvas || !this.nextCanvas) return;

      this.bCtx = this.boardCanvas.getContext('2d');
      this.nCtx = this.nextCanvas.getContext('2d');
      this.cols = 10;
      this.rows = 20;
      this.blockSize = 20;

      this.colors = [
        null,
        '#d4af37', // I
        '#e8b4b8', // O
        '#6ba69d', // T
        '#8aa882', // S
        '#e07a5f', // Z
        '#9bb1c9', // J
        '#f3e5ab'  // L
      ];

      this.shapes = [
        [],
        [[1, 1, 1, 1]],
        [[2, 2], [2, 2]],
        [[0, 3, 0], [3, 3, 3]],
        [[0, 4, 4], [4, 4, 0]],
        [[5, 5, 0], [0, 5, 5]],
        [[6, 0, 0], [6, 6, 6]],
        [[0, 0, 7], [7, 7, 7]]
      ];

      this.grid = this.createGrid();
      this.score = 0;
      this.lines = 0;
      this.level = 1;
      this.hasStarted = false;
      this.running = false;
      this.timerId = null;
      this.bindEvents();
      this.draw();
    }

    createGrid() {
      return Array.from({ length: this.rows }, () => Array(this.cols).fill(0));
    }

    randomPiece() {
      const id = Math.floor(Math.random() * 7) + 1;
      const shape = this.shapes[id].map((r) => [...r]);
      return {
        shape,
        x: Math.floor(this.cols / 2) - Math.ceil(shape[0].length / 2),
        y: 0
      };
    }

    start() {
      this.grid = this.createGrid();
      this.score = 0;
      this.lines = 0;
      this.level = 1;
      this.current = this.randomPiece();
      this.next = this.randomPiece();
      this.hasStarted = true;
      this.running = true;
      this.updateStats();
      if (this.timerId) clearInterval(this.timerId);
      this.timerId = setInterval(() => this.tick(), 520);
      this.draw();
    }

    resume() {
      if (!this.hasStarted || this.running) return;
      this.running = true;
      if (this.timerId) clearInterval(this.timerId);
      this.timerId = setInterval(() => this.tick(), 520);
    }

    pause() {
      this.running = false;
      if (this.timerId) {
        clearInterval(this.timerId);
        this.timerId = null;
      }
    }

    collide(piece, dx = 0, dy = 0, testShape = piece.shape) {
      for (let r = 0; r < testShape.length; r++) {
        for (let c = 0; c < testShape[r].length; c++) {
          if (!testShape[r][c]) continue;
          const nx = piece.x + c + dx;
          const ny = piece.y + r + dy;
          if (nx < 0 || nx >= this.cols || ny >= this.rows) return true;
          if (ny >= 0 && this.grid[ny][nx]) return true;
        }
      }
      return false;
    }

    merge() {
      this.current.shape.forEach((row, r) => {
        row.forEach((val, c) => {
          if (val && this.current.y + r >= 0) {
            this.grid[this.current.y + r][this.current.x + c] = val;
          }
        });
      });
    }

    clearLines() {
      let cleared = 0;
      for (let r = this.rows - 1; r >= 0; r--) {
        if (this.grid[r].every((v) => v !== 0)) {
          this.grid.splice(r, 1);
          this.grid.unshift(Array(this.cols).fill(0));
          cleared++;
          r++;
        }
      }
      if (cleared > 0) {
        this.lines += cleared;
        this.score += cleared * 100 * this.level;
        this.level = Math.floor(this.lines / 5) + 1;
        this.updateStats();
        musicController.playChime();
      }
    }

    tick() {
      if (!this.running || !this.current) return;
      if (!this.collide(this.current, 0, 1)) {
        this.current.y++;
      } else {
        this.merge();
        this.clearLines();
        this.current = this.next;
        this.next = this.randomPiece();
        if (this.collide(this.current, 0, 0)) {
          this.pause();
          showToast(`Game Over! Skor kamu: ${this.score} 🎮`);
        }
      }
      this.draw();
    }

    move(dx) {
      if (!this.running || !this.current) return;
      if (!this.collide(this.current, dx, 0)) {
        this.current.x += dx;
        this.draw();
      }
    }

    rotate() {
      if (!this.running || !this.current) return;
      const rotated = this.current.shape[0].map((_, idx) =>
        this.current.shape.map((row) => row[idx]).reverse()
      );
      if (!this.collide(this.current, 0, 0, rotated)) {
        this.current.shape = rotated;
        this.draw();
      }
    }

    hardDrop() {
      if (!this.running || !this.current) return;
      while (!this.collide(this.current, 0, 1)) {
        this.current.y++;
      }
      this.tick();
    }

    updateStats() {
      const s = document.getElementById('tetris-score');
      const l = document.getElementById('tetris-lines');
      const lv = document.getElementById('tetris-level');
      if (s) s.textContent = String(this.score);
      if (l) l.textContent = String(this.lines);
      if (lv) lv.textContent = String(this.level);
    }

    draw() {
      const ctx = this.bCtx;
      ctx.fillStyle = '#0d1f15';
      ctx.fillRect(0, 0, this.boardCanvas.width, this.boardCanvas.height);

      // Subtle grid lines
      ctx.strokeStyle = 'rgba(255,255,255,0.05)';
      for (let x = 0; x <= this.cols; x++) {
        ctx.beginPath();
        ctx.moveTo(x * this.blockSize, 0);
        ctx.lineTo(x * this.blockSize, 400);
        ctx.stroke();
      }

      const drawBlock = (gx, gy, val, targetCtx = ctx, size = this.blockSize) => {
        targetCtx.fillStyle = this.colors[val];
        targetCtx.fillRect(gx * size + 1, gy * size + 1, size - 2, size - 2);
        targetCtx.fillStyle = 'rgba(255,255,255,0.25)';
        targetCtx.fillRect(gx * size + 2, gy * size + 2, size - 4, 3);
      };

      this.grid.forEach((row, r) => row.forEach((v, c) => v && drawBlock(c, r, v)));
      if (this.current) {
        this.current.shape.forEach((row, r) =>
          row.forEach((v, c) => v && drawBlock(this.current.x + c, this.current.y + r, v))
        );
      }

      // Next piece preview
      this.nCtx.fillStyle = '#f5ebd6';
      this.nCtx.fillRect(0, 0, 72, 72);
      if (this.next) {
        this.next.shape.forEach((row, r) =>
          row.forEach((v, c) => v && drawBlock(c + 0.5, r + 0.5, v, this.nCtx, 16))
        );
      }
    }

    bindEvents() {
      const startBtn = document.getElementById('tetris-start-btn');
      if (startBtn) startBtn.addEventListener('click', () => this.start());

      const bindBtn = (id, fn) => {
        const el = document.getElementById(id);
        if (el) el.addEventListener('click', fn);
      };
      bindBtn('tet-left', () => this.move(-1));
      bindBtn('tet-right', () => this.move(1));
      bindBtn('tet-rotate', () => this.rotate());
      bindBtn('tet-down', () => this.tick());
      bindBtn('tet-drop', () => this.hardDrop());

      window.addEventListener('keydown', (e) => {
        if (activeModalId !== 'modal-arcade' || !this.running) return;
        if (e.key === 'ArrowLeft' || e.key === 'a') { e.preventDefault(); this.move(-1); }
        else if (e.key === 'ArrowRight' || e.key === 'd') { e.preventDefault(); this.move(1); }
        else if (e.key === 'ArrowUp' || e.key === 'w') { e.preventDefault(); this.rotate(); }
        else if (e.key === 'ArrowDown' || e.key === 's') { e.preventDefault(); this.tick(); }
        else if (e.key === ' ') { e.preventDefault(); this.hardDrop(); }
      });
    }
  }
  const blockDropGame = new BlockDropGame();

  // =========================================================
  // MINI-GAME 2: STUDIO FOTO 3-JEPRET (Photobooth Pixel)
  // =========================================================
  class PhotoboothApp {
    constructor() {
      this.liveCanvas = document.getElementById('booth-live-canvas');
      this.stripCanvas = document.getElementById('booth-strip-canvas');
      if (!this.liveCanvas || !this.stripCanvas) return;

      this.liveCtx = this.liveCanvas.getContext('2d');
      this.stripCtx = this.stripCanvas.getContext('2d');

      this.pose = 'idle';
      this.bg = 'stars';
      this.frameColor = '#fcf8f2';
      this.shots = [];
      this.isCounting = false;

      this.bindEvents();
      this.renderLive();
      this.renderStrip();
    }

    drawBackdrop(ctx, w, h, bgType) {
      if (bgType === 'stars') {
        ctx.fillStyle = '#121833';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#3b6e3c';
        ctx.fillRect(0, h - 55, w, 55);
        ctx.fillStyle = '#fff5b8';
        ctx.beginPath();
        ctx.arc(w - 36, 36, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        [[24, 30], [60, 18], [110, 48], [140, 82], [38, 92], [180, 110]].forEach(([sx, sy]) => {
          ctx.fillRect(sx, sy, 3, 3);
        });
      } else if (bgType === 'garden') {
        ctx.fillStyle = '#87ceeb';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#5fa343';
        ctx.fillRect(0, h - 65, w, 65);
        ctx.fillStyle = '#ffdf6b';
        ctx.beginPath();
        ctx.arc(36, 36, 18, 0, Math.PI * 2);
        ctx.fill();
      } else if (bgType === 'sunset') {
        const grad = ctx.createLinearGradient(0, 0, 0, h);
        grad.addColorStop(0, '#4a2545');
        grad.addColorStop(0.6, '#e07a5f');
        grad.addColorStop(1, '#f2cc8f');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#3d2c2e';
        ctx.fillRect(0, h - 45, w, 45);
      } else {
        ctx.fillStyle = '#fde2e4';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#fad2e1';
        ctx.fillRect(0, h - 50, w, 50);
      }
    }

    renderLive() {
      const ctx = this.liveCtx;
      const w = this.liveCanvas.width;
      const h = this.liveCanvas.height;
      this.drawBackdrop(ctx, w, h, this.bg);

      if (window.PixelArtSprites) {
        window.PixelArtSprites.drawChibiSprite(ctx, 'annisa', {
          pose: this.pose,
          scale: 6,
          x: (w - 24 * 6) / 2,
          y: h - 220
        });
      }

      // Viewfinder corner brackets
      ctx.strokeStyle = 'rgba(255,255,255,0.75)';
      ctx.lineWidth = 3;
      const m = 10;
      const l = 16;
      [[m, m, 1, 1], [w - m, m, -1, 1], [m, h - m, 1, -1], [w - m, h - m, -1, -1]].forEach(([cx, cy, dx, dy]) => {
        ctx.beginPath();
        ctx.moveTo(cx + dx * l, cy);
        ctx.lineTo(cx, cy);
        ctx.lineTo(cx, cy + dy * l);
        ctx.stroke();
      });
    }

    renderStrip() {
      const ctx = this.stripCtx;
      const w = this.stripCanvas.width;
      const h = this.stripCanvas.height;
      ctx.fillStyle = this.frameColor;
      ctx.fillRect(0, 0, w, h);

      ctx.strokeStyle = '#3a2623';
      ctx.lineWidth = 2;
      ctx.strokeRect(1, 1, w - 2, h - 2);

      for (let i = 0; i < 3; i++) {
        const y = 12 + i * 102;
        if (this.shots[i]) {
          ctx.drawImage(this.shots[i], 10, y, 112, 92);
          ctx.strokeStyle = '#3a2623';
          ctx.strokeRect(10, y, 112, 92);
        } else {
          ctx.fillStyle = 'rgba(58,38,35,0.12)';
          ctx.fillRect(10, y, 112, 92);
          ctx.fillStyle = this.frameColor === '#2c201d' ? '#f3e5ab' : '#6e524d';
          ctx.font = 'bold 11px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(`Jepret ${i + 1}`, w / 2, y + 50);
        }
      }

      ctx.fillStyle = this.frameColor === '#2c201d' ? '#f3e5ab' : '#3a2623';
      ctx.font = 'bold 10px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('09 • 11 • 2007 • Annisa', w / 2, h - 18);

      const counterEl = document.getElementById('booth-shot-counter');
      if (counterEl) counterEl.textContent = String(this.shots.length);
      const dlBtn = document.getElementById('booth-download-btn');
      if (dlBtn) dlBtn.disabled = this.shots.length < 3;
    }

    takeSnapshot() {
      if (this.isCounting || this.shots.length >= 3) return;
      this.isCounting = true;
      const countdownEl = document.getElementById('booth-countdown');
      const flashEl = document.getElementById('booth-flash');
      let count = 3;

      const step = () => {
        if (count > 0) {
          if (countdownEl) {
            countdownEl.textContent = String(count);
            countdownEl.classList.remove('is-hidden');
          }
          count--;
          setTimeout(step, 420);
        } else {
          if (countdownEl) countdownEl.classList.add('is-hidden');
          if (flashEl) {
            flashEl.classList.add('is-flashing');
            setTimeout(() => flashEl.classList.remove('is-flashing'), 200);
          }

          const snap = document.createElement('canvas');
          snap.width = this.liveCanvas.width;
          snap.height = this.liveCanvas.height;
          const sCtx = snap.getContext('2d');
          this.drawBackdrop(sCtx, snap.width, snap.height, this.bg);
          if (window.PixelArtSprites) {
            window.PixelArtSprites.drawChibiSprite(sCtx, 'annisa', {
              pose: this.pose,
              scale: 6,
              x: (snap.width - 24 * 6) / 2,
              y: snap.height - 220
            });
          }

          this.shots.push(snap);
          this.renderStrip();
          musicController.playChime();
          this.isCounting = false;

          if (this.shots.length === 3) {
            launchConfetti(60);
            showToast('3 foto kenangan siap! Kamu bisa klik Unduh PNG 📸');
          }
        }
      };
      step();
    }

    bindEvents() {
      document.querySelectorAll('#booth-pose-list [data-pose]').forEach((btn) => {
        btn.addEventListener('click', () => {
          document.querySelectorAll('#booth-pose-list .booth-opt-btn').forEach((b) => b.classList.remove('is-selected'));
          btn.classList.add('is-selected');
          this.pose = btn.getAttribute('data-pose');
          this.renderLive();
        });
      });

      document.querySelectorAll('#booth-bg-list [data-bg]').forEach((btn) => {
        btn.addEventListener('click', () => {
          document.querySelectorAll('#booth-bg-list .booth-opt-btn').forEach((b) => b.classList.remove('is-selected'));
          btn.classList.add('is-selected');
          this.bg = btn.getAttribute('data-bg');
          this.renderLive();
        });
      });

      document.querySelectorAll('#booth-frame-list [data-frame]').forEach((btn) => {
        btn.addEventListener('click', () => {
          document.querySelectorAll('#booth-frame-list .booth-swatch').forEach((b) => b.classList.remove('is-selected'));
          btn.classList.add('is-selected');
          this.frameColor = btn.getAttribute('data-frame');
          this.renderStrip();
        });
      });

      const snapBtn = document.getElementById('booth-snap-btn');
      if (snapBtn) snapBtn.addEventListener('click', () => this.takeSnapshot());

      const resetBtn = document.getElementById('booth-reset-btn');
      if (resetBtn) {
        resetBtn.addEventListener('click', () => {
          this.shots = [];
          this.renderStrip();
        });
      }

      const dlBtn = document.getElementById('booth-download-btn');
      if (dlBtn) {
        dlBtn.addEventListener('click', () => {
          const link = document.createElement('a');
          link.download = 'annisa-birthday-strip.png';
          link.href = this.stripCanvas.toDataURL('image/png');
          link.click();
        });
      }
    }
  }
  const photoboothApp = new PhotoboothApp();
});
