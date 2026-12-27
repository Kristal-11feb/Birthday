const PASSCODE = "1234";
const GREETING_TEXT = "Here's to another year of laughter, growth, and unforgettable moments.";
const TARGET_LAPSE_SECONDS = 20;

const LETTER_PAGES = [
  {
    heading: "Page 1 · Happy Birthday",
    body: "Happy Birthday!\n\nMay this year bring steady peace, big wins, and people who show up for you every single day.",
    signoff: "Here's to a bright start"
  },
  {
    heading: "Page 2 · The Little Moments",
    body: "Keep building your story at your own pace.\n\nEven the quiet days, late talks, and small victories are worth celebrating.",
    signoff: "Always rooting for you"
  },
  {
    heading: "Page 3 · Looking Ahead",
    body: "Whatever comes next—new goals, new places, or fresh chapters—I hope you walk into it with confidence and joy.",
    signoff: "With warmth & appreciation"
  }
];

const CAKE_SLICES = [
  {
    title: "Slice 1",
    subtitle: "Golden hour memories",
    audio: "",
    photos: [
      { img: "photos/slice1-a.jpg", note: "Favorite afternoon walk", rot: "-3deg", tx: "0px", ty: "0px" },
      { img: "photos/slice1-b.jpg", note: "Laughs that lasted all night", rot: "2.5deg", tx: "0px", ty: "2px" }
    ]
  },
  {
    title: "Slice 2",
    subtitle: "Inside jokes & detours",
    audio: "",
    photos: [
      { img: "photos/slice2-a.jpg", note: "Wrong turn, right mood", rot: "2deg", tx: "0px", ty: "0px" },
      { img: "photos/slice2-b.jpg", note: "Still undefeated", rot: "-2.5deg", tx: "0px", ty: "-2px" }
    ]
  },
  {
    title: "Slice 3",
    subtitle: "Quiet wins",
    audio: "",
    photos: [
      { img: "photos/slice3-a.jpg", note: "A year of leveling up", rot: "-1.5deg", tx: "0px", ty: "0px" }
    ]
  }
];

const ALBUM_PAGES = [
  {
    tag: "Page 1",
    items: [
      { type: "image", src: "album/page1.jpg", caption: "A snapshot worth keeping." }
    ]
  },
  {
    tag: "Page 2",
    items: [
      { type: "video", src: "album/clip1.mp4", caption: "Tap play to watch — background music pauses automatically." }
    ]
  }
];

const bgMusic = document.getElementById("bgMusic");
const musicToggle = document.getElementById("musicToggle");
const gateScreen = document.getElementById("gateScreen");
const surpriseScreen = document.getElementById("surpriseScreen");
const mainCard = document.getElementById("mainCard");
const gateForm = document.getElementById("gateForm");
const passcodeInput = document.getElementById("passcodeInput");
const gateHint = document.getElementById("gateHint");
const typedGreeting = document.getElementById("typedGreeting");

const sideCakeStage = document.getElementById("sideCakeStage");
const candlesContainer = document.getElementById("candlesContainer");
const cakeStatus = document.getElementById("cakeStatus");
const blowAllBtn = document.getElementById("blowAllBtn");
const relightBtn = document.getElementById("relightBtn");
const candleActions = document.getElementById("candleActions");

const topCakeStage = document.getElementById("topCakeStage");
const cakeTopSvg = document.getElementById("cakeTopSvg");
const cutSliceBtn = document.getElementById("cutSliceBtn");

const sliceRevealStage = document.getElementById("sliceRevealStage");
const sliceTitle = document.getElementById("sliceTitle");
const sliceSubtitle = document.getElementById("sliceSubtitle");
const photoScatterBoard = document.getElementById("photoScatterBoard");
const nextAfterSliceBtn = document.getElementById("nextAfterSliceBtn");

const cherryStage = document.getElementById("cherryStage");
const cherrySplashBtn = document.getElementById("cherrySplashBtn");
const splashCanvas = document.getElementById("splashCanvas");

const albumStage = document.getElementById("albumStage");
const albumIndicator = document.getElementById("albumIndicator");
const albumCurrentPage = document.getElementById("albumCurrentPage");
const albumFlipSheet = document.getElementById("albumFlipSheet");
const albumFlipFront = document.getElementById("albumFlipFront");
const albumFlipBack = document.getElementById("albumFlipBack");
const prevPageBtn = document.getElementById("prevPageBtn");
const nextPageBtn = document.getElementById("nextPageBtn");

const wishesStage = document.getElementById("wishesStage");
const letterIndicator = document.getElementById("letterIndicator");
const vintageHeading = document.getElementById("vintageHeading");
const vintageLetterBody = document.getElementById("vintageLetterBody");
const vintageSignoff = document.getElementById("vintageSignoff");
const prevLetterBtn = document.getElementById("prevLetterBtn");
const nextLetterBtn = document.getElementById("nextLetterBtn");
const replayRow = document.getElementById("replayRow");
const replaySurpriseBtn = document.getElementById("replaySurpriseBtn");

const timelapseStage = document.getElementById("timelapseStage");
const childhoodVideo = document.getElementById("childhoodVideo");
const timelapseFill = document.getElementById("timelapseFill");
const backToLetterBtn = document.getElementById("backToLetterBtn");
const replayFromTimelapseBtn = document.getElementById("replayFromTimelapseBtn");
const confettiCanvas = document.getElementById("confettiCanvas");

const BASE_MUSIC_VOLUME = 0.7;
const DUCKED_MUSIC_VOLUME = 0.14;
const CANDLE_COUNT = 3;

let blownCandles = new Array(CANDLE_COUNT).fill(false);
let currentSliceIndex = 0;
let isCuttingSlice = false;
let albumPageIndex = 0;
let isFlippingPage = false;
let letterPageIndex = 0;
let letterTypingTimer = null;
let photoAudio = null;
let activePhotoAudioBtn = null;
let wasBgMusicPlayingBeforeVideo = false;

bgMusic.volume = BASE_MUSIC_VOLUME;

function setMusicState(shouldPlay) {
  if (shouldPlay) {
    bgMusic.play().then(() => {
      musicToggle.textContent = "Music: On";
      musicToggle.classList.add("playing");
      musicToggle.setAttribute("aria-pressed", "true");
    }).catch(() => {});
  } else {
    bgMusic.pause();
    musicToggle.textContent = "Music: Off";
    musicToggle.classList.remove("playing");
    musicToggle.setAttribute("aria-pressed", "false");
  }
}

musicToggle.addEventListener("click", () => {
  wasBgMusicPlayingBeforeVideo = false;
  setMusicState(bgMusic.paused);
});

function stopPhotoAudio() {
  if (photoAudio) {
    photoAudio.pause();
    photoAudio.currentTime = 0;
    photoAudio = null;
  }
  if (activePhotoAudioBtn) {
    activePhotoAudioBtn.classList.remove("playing");
    activePhotoAudioBtn.textContent = "Play Slice Track";
    activePhotoAudioBtn = null;
  }
  bgMusic.volume = BASE_MUSIC_VOLUME;
}

function pauseAllAlbumVideos() {
  albumStage.querySelectorAll("video").forEach((video) => video.pause());
}

function typeText(el, text, speed = 28) {
  el.textContent = "";
  let i = 0;
  const timer = setInterval(() => {
    el.textContent += text[i];
    i += 1;
    if (i >= text.length) clearInterval(timer);
  }, speed);
}

function typeLetterText(el, text, speed = 18) {
  clearInterval(letterTypingTimer);
  el.textContent = "";
  let i = 0;
  letterTypingTimer = setInterval(() => {
    el.textContent += text[i];
    i += 1;
    if (i >= text.length) clearInterval(letterTypingTimer);
  }, speed);
}

function renderLetterPage(index) {
  letterPageIndex = Math.max(0, Math.min(index, LETTER_PAGES.length - 1));
  const page = LETTER_PAGES[letterPageIndex];
  const isLastPage = letterPageIndex === LETTER_PAGES.length - 1;

  vintageHeading.textContent = page.heading;
  vintageSignoff.textContent = page.signoff;
  letterIndicator.textContent = `Page ${letterPageIndex + 1} of ${LETTER_PAGES.length}`;
  prevLetterBtn.disabled = letterPageIndex === 0;
  nextLetterBtn.disabled = false;
  nextLetterBtn.textContent = isLastPage ? "Watch Childhood Reel" : "Next Page";
  nextLetterBtn.classList.toggle("finished-btn", isLastPage);
  replayRow.classList.toggle("hidden", !isLastPage);

  typeLetterText(vintageLetterBody, page.body, 18);
}

prevLetterBtn.addEventListener("click", () => {
  renderLetterPage(letterPageIndex - 1);
});

nextLetterBtn.addEventListener("click", () => {
  if (letterPageIndex < LETTER_PAGES.length - 1) {
    renderLetterPage(letterPageIndex + 1);
  } else {
    clearInterval(letterTypingTimer);
    wishesStage.classList.add("hidden");
    timelapseStage.classList.remove("hidden");
    childhoodVideo.currentTime = 0;
    updateTimelapseUi();
  }
});

function updateTimelapseUi() {
  const duration = Number.isFinite(childhoodVideo.duration) && childhoodVideo.duration > 0
    ? childhoodVideo.duration
    : TARGET_LAPSE_SECONDS;
  const current = Math.min(childhoodVideo.currentTime, duration);
  const pct = Math.min(100, (current / duration) * 100);

  timelapseFill.style.width = `${pct.toFixed(1)}%`;
}

childhoodVideo.addEventListener("timeupdate", updateTimelapseUi);
childhoodVideo.addEventListener("loadedmetadata", updateTimelapseUi);

childhoodVideo.addEventListener("play", () => {
  stopPhotoAudio();
  pauseAllAlbumVideos();
  wasBgMusicPlayingBeforeVideo = !bgMusic.paused;
  if (wasBgMusicPlayingBeforeVideo) setMusicState(false);
});

function resumeAfterTimelapse() {
  if (wasBgMusicPlayingBeforeVideo) {
    wasBgMusicPlayingBeforeVideo = false;
    setMusicState(true);
  }
}

childhoodVideo.addEventListener("pause", resumeAfterTimelapse);
childhoodVideo.addEventListener("ended", resumeAfterTimelapse);

backToLetterBtn.addEventListener("click", () => {
  childhoodVideo.pause();
  timelapseStage.classList.add("hidden");
  wishesStage.classList.remove("hidden");
  renderLetterPage(LETTER_PAGES.length - 1);
});

replaySurpriseBtn.addEventListener("click", replaySurprise);
replayFromTimelapseBtn.addEventListener("click", replaySurprise);

function replaySurprise() {
  clearInterval(letterTypingTimer);
  stopPhotoAudio();
  pauseAllAlbumVideos();
  childhoodVideo.pause();
  childhoodVideo.currentTime = 0;
  updateTimelapseUi();

  letterPageIndex = 0;
  vintageLetterBody.textContent = "";
  replayRow.classList.add("hidden");

  albumPageIndex = 0;
  isFlippingPage = false;
  albumCurrentPage.innerHTML = "";
  albumFlipSheet.classList.add("hidden");
  albumFlipSheet.classList.remove("turn-next", "turn-prev");
  mainCard.classList.remove("album-expanded");

  currentSliceIndex = 0;
  isCuttingSlice = false;
  cutSliceBtn.disabled = false;
  photoScatterBoard.innerHTML = "";
  cakeTopSvg.innerHTML = "";

  blownCandles = new Array(CANDLE_COUNT).fill(false);
  cakeStatus.textContent = "Tap each candle to blow it out, or use the button below.";

  timelapseStage.classList.add("hidden");
  wishesStage.classList.add("hidden");
  albumStage.classList.add("hidden");
  cherryStage.classList.add("hidden");
  sliceRevealStage.classList.add("hidden");
  topCakeStage.classList.add("hidden");
  candleActions.classList.remove("hidden");
  sideCakeStage.classList.remove("hidden");

  surpriseScreen.scrollTo({ top: 0, behavior: "smooth" });
  typeText(typedGreeting, GREETING_TEXT);
  renderCandles();
  launchConfetti();
}

gateForm.addEventListener("submit", (e) => {
  e.preventDefault();
  if (passcodeInput.value.trim() === PASSCODE) {
    gateHint.textContent = "";
    gateScreen.classList.remove("active");
    gateScreen.classList.add("hidden");
    surpriseScreen.classList.remove("hidden");
    surpriseScreen.classList.add("active");
    setMusicState(true);
    typeText(typedGreeting, GREETING_TEXT);
    renderCandles();
    launchConfetti();
  } else {
    gateHint.textContent = "Wrong passcode. Try again.";
    gateForm.classList.remove("shake");
    void gateForm.offsetWidth;
    gateForm.classList.add("shake");
  }
});

function renderCandles() {
  candlesContainer.innerHTML = "";
  for (let i = 0; i < CANDLE_COUNT; i += 1) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "candle" + (blownCandles[i] ? " blown" : "");
    btn.setAttribute("aria-label", `Candle ${i + 1}`);
    btn.innerHTML = '<span class="flame"></span><span class="smoke"></span>';
    btn.addEventListener("click", () => {
      blownCandles[i] = true;
      btn.classList.add("blown");
      checkAllCandlesBlown();
    });
    candlesContainer.appendChild(btn);
  }
}

function checkAllCandlesBlown() {
  const remaining = blownCandles.filter((b) => !b).length;
  if (remaining > 0) {
    cakeStatus.textContent = `${remaining} candle(s) still lit.`;
    return;
  }
  cakeStatus.textContent = "All candles out — time to slice!";
  candleActions.classList.add("hidden");
  setTimeout(() => {
    sideCakeStage.classList.add("hidden");
    topCakeStage.classList.remove("hidden");
    renderTopCake();
  }, 650);
}

blowAllBtn.addEventListener("click", () => {
  blownCandles.fill(true);
  renderCandles();
  checkAllCandlesBlown();
});

relightBtn.addEventListener("click", () => {
  blownCandles.fill(false);
  candleActions.classList.remove("hidden");
  sideCakeStage.classList.remove("hidden");
  topCakeStage.classList.add("hidden");
  cakeStatus.textContent = "Candles relit. Make a wish!";
  renderCandles();
});

function renderSliceBannerIcon(sliceIndex = 0) {
  const container = document.querySelector(".slice-wedge-icon");
  if (!container) return;

  const palette = [
    { sponge: "#f4b8c4", cream: "#fff5f7", icing: "#fb7185", glaze: "#ffe4e6" },
    { sponge: "#d8b4fe", cream: "#faf5ff", icing: "#a855f7", glaze: "#f3e8ff" },
    { sponge: "#f9a8d4", cream: "#fdf2f8", icing: "#ec4899", glaze: "#fce7f3" }
  ];
  const c = palette[sliceIndex % palette.length];

  container.innerHTML = `
    <svg viewBox="0 0 80 72" aria-hidden="true">
      <defs>
        <linearGradient id="sliceSideGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${c.sponge}" />
          <stop offset="100%" stop-color="#e87999" />
        </linearGradient>
        <linearGradient id="sliceTopGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${c.glaze}" />
          <stop offset="100%" stop-color="${c.icing}" />
        </linearGradient>
      </defs>
      <ellipse cx="42" cy="64" rx="30" ry="6" fill="rgba(131, 24, 67, 0.16)" />
      <path d="M14 56 L48 63 L70 46 L70 25 L48 39 L14 34 Z" fill="url(#sliceSideGrad)" stroke="#9d174d" stroke-width="1.2" />
      <path d="M14 45 L48 51 L70 35 L70 41 L48 57 L14 51 Z" fill="${c.cream}" opacity="0.95" />
      <path d="M14 34 L48 39 L70 25 L38 18 Z" fill="url(#sliceTopGrad)" stroke="#be185d" stroke-width="1.2" />
      <circle cx="38" cy="28" r="1.8" fill="#facc15" />
      <circle cx="49" cy="31" r="1.8" fill="#38bdf8" />
      <circle cx="56" cy="26" r="1.8" fill="#fef08a" />
      <path d="M44 18 Q48 7 56 6" fill="none" stroke="#15803d" stroke-width="2" stroke-linecap="round" />
      <circle cx="43" cy="20" r="6.5" fill="#e11d48" />
      <circle cx="41" cy="18" r="2" fill="#fda4af" />
    </svg>
  `;
}

function renderTopCake() {
  const total = CAKE_SLICES.length;
  const cx = 120;
  const cy = 120;
  const r = 96;
  const colors = ["#fda4af", "#c084fc", "#f9a8d4"];

  let svg = `
    <defs>
      <radialGradient id="cakeSheen" cx="35%" cy="30%" r="70%">
        <stop offset="0%" stop-color="#ffffff" stop-opacity="0.45" />
        <stop offset="65%" stop-color="#ffffff" stop-opacity="0.05" />
        <stop offset="100%" stop-color="#831843" stop-opacity="0.18" />
      </radialGradient>
    </defs>
    <circle cx="${cx}" cy="${cy}" r="${r + 16}" fill="#fff1f2" stroke="#f9a8d4" stroke-width="3" />
    <circle cx="${cx}" cy="${cy}" r="${r + 8}" fill="none" stroke="#fbcfe8" stroke-width="2" stroke-dasharray="6 6" />
  `;

  for (let i = 0; i < total; i += 1) {
    const startAngle = (i / total) * Math.PI * 2 - Math.PI / 2;
    const endAngle = ((i + 1) / total) * Math.PI * 2 - Math.PI / 2;
    const x1 = cx + r * Math.cos(startAngle);
    const y1 = cy + r * Math.sin(startAngle);
    const x2 = cx + r * Math.cos(endAngle);
    const y2 = cy + r * Math.sin(endAngle);
    const largeArc = endAngle - startAngle > Math.PI ? 1 : 0;

    const classes = [
      "cake-wedge-path",
      i < currentSliceIndex ? "cut" : "",
      i === currentSliceIndex ? "active-target" : ""
    ].filter(Boolean).join(" ");

    const midAngle = (startAngle + endAngle) / 2;
    const pushOut = i === currentSliceIndex ? 6 : 0;
    const ox = Math.cos(midAngle) * pushOut;
    const oy = Math.sin(midAngle) * pushOut;

    const cherryX = cx + r * 0.56 * Math.cos(midAngle);
    const cherryY = cy + r * 0.56 * Math.sin(midAngle);

    svg += `
      <g class="cake-slice-group" data-index="${i}" data-mid-angle="${midAngle}"
         style="transform: translate(${ox.toFixed(1)}px, ${oy.toFixed(1)}px)">
        <path class="${classes}" fill="${colors[i % colors.length]}" stroke="#fff5f7" stroke-width="2"
          d="M ${cx} ${cy} L ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r} ${r} 0 ${largeArc} 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z" />
        <path fill="url(#cakeSheen)" pointer-events="none"
          d="M ${cx} ${cy} L ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r} ${r} 0 ${largeArc} 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z" />
        <g class="cake-cherry-group ${i < currentSliceIndex ? "eaten" : ""}">
          <path d="M ${cherryX.toFixed(2)} ${(cherryY - 4).toFixed(2)} Q ${(cherryX + 5).toFixed(2)} ${(cherryY - 13).toFixed(2)} ${(cherryX + 9).toFixed(2)} ${(cherryY - 12).toFixed(2)}"
            fill="none" stroke="#166534" stroke-width="1.8" stroke-linecap="round" />
          <circle cx="${cherryX.toFixed(2)}" cy="${cherryY.toFixed(2)}" r="7.5" fill="#e11d48" />
          <circle cx="${(cherryX - 2.2).toFixed(2)}" cy="${(cherryY - 2.2).toFixed(2)}" r="2.2" fill="#ffe4e6" />
        </g>
      </g>
    `;
  }

  cakeTopSvg.innerHTML = svg;
}

cutSliceBtn.addEventListener("click", () => {
  if (isCuttingSlice || currentSliceIndex >= CAKE_SLICES.length) return;
  isCuttingSlice = true;
  cutSliceBtn.disabled = true;

  const slice = CAKE_SLICES[currentSliceIndex];
  const activeGroup = cakeTopSvg.querySelector(`.cake-slice-group[data-index="${currentSliceIndex}"]`);

  sliceTitle.textContent = slice.title;
  sliceSubtitle.textContent = slice.subtitle;
  photoScatterBoard.innerHTML = "";

  slice.photos.forEach((p) => {
    const card = document.createElement("div");
    card.className = "polaroid-card";
    card.style.setProperty("--rot", p.rot || "0deg");
    card.style.setProperty("--tx", p.tx || "0px");
    card.style.setProperty("--ty", p.ty || "0px");
    card.innerHTML = `
      <img src="${p.img}" alt="${p.note}" />
      <p class="polaroid-note">${p.note}</p>
    `;
    photoScatterBoard.appendChild(card);
  });

  if (slice.audio) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "photo-audio-btn";
    btn.textContent = "Play Slice Track";
    btn.addEventListener("click", () => {
      if (photoAudio && activePhotoAudioBtn === btn) {
        stopPhotoAudio();
        return;
      }
      stopPhotoAudio();
      photoAudio = new Audio(slice.audio);
      activePhotoAudioBtn = btn;
      bgMusic.volume = DUCKED_MUSIC_VOLUME;
      btn.classList.add("playing");
      btn.textContent = "Stop Slice Track";
      photoAudio.play().catch(() => {});
      photoAudio.addEventListener("ended", stopPhotoAudio);
    });
    photoScatterBoard.appendChild(btn);
  }

  renderSliceBannerIcon(currentSliceIndex);

  if (activeGroup) {
    const angle = parseFloat(activeGroup.dataset.midAngle);
    const slideX = Math.cos(angle) * 72;
    const slideY = Math.sin(angle) * 72;
    activeGroup.classList.add("sliding-out");
    activeGroup.style.transform = `translate(${slideX.toFixed(1)}px, ${slideY.toFixed(1)}px) scale(1.06)`;
  }

  setTimeout(() => {
    topCakeStage.classList.add("hidden");
    sliceRevealStage.classList.remove("hidden");
    cutSliceBtn.disabled = false;
    isCuttingSlice = false;
  }, 620);
});

nextAfterSliceBtn.addEventListener("click", () => {
  stopPhotoAudio();
  currentSliceIndex += 1;
  sliceRevealStage.classList.add("hidden");
  if (currentSliceIndex < CAKE_SLICES.length) {
    topCakeStage.classList.remove("hidden");
    renderTopCake();
  } else {
    cherryStage.classList.remove("hidden");
  }
});

cherrySplashBtn.addEventListener("click", () => {
  const pop = document.createElement("div");
  pop.className = "cherry-pop";
  pop.textContent = "🍒";
  document.body.appendChild(pop);
  surpriseScreen.classList.add("screen-splashed");

  const ctx = splashCanvas.getContext("2d");
  splashCanvas.width = window.innerWidth;
  splashCanvas.height = window.innerHeight;
  const drops = Array.from({ length: 42 }, () => ({
    x: splashCanvas.width / 2 + (Math.random() - 0.5) * 80,
    y: splashCanvas.height / 2,
    vx: (Math.random() - 0.5) * 14,
    vy: -Math.random() * 11 - 3,
    r: Math.random() * 8 + 4
  }));
  let frame = 0;
  function animateSplash() {
    ctx.clearRect(0, 0, splashCanvas.width, splashCanvas.height);
    drops.forEach((d) => {
      d.x += d.vx;
      d.y += d.vy;
      d.vy += 0.45;
      ctx.fillStyle = "rgba(225, 29, 72, 0.85)";
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fill();
    });
    frame += 1;
    if (frame < 55) requestAnimationFrame(animateSplash);
    else ctx.clearRect(0, 0, splashCanvas.width, splashCanvas.height);
  }
  animateSplash();

  setTimeout(() => {
    pop.remove();
    surpriseScreen.classList.remove("screen-splashed");
    cherryStage.classList.add("hidden");
    albumStage.classList.remove("hidden");
    mainCard.classList.add("album-expanded");
    renderAlbumPage(albumPageIndex);
  }, 680);
});

function buildAlbumPageMarkup(page) {
  const slots = page.items.map((item) => {
    const media = item.type === "video"
      ? `<video src="${item.src}" controls playsinline preload="metadata"></video>`
      : `<img src="${item.src}" alt="${item.caption}" />`;
    return `
      <div class="album-media-card">
        ${media}
        <p class="album-caption">${item.caption}</p>
      </div>
    `;
  }).join("");
  return `<div class="album-page-tag">${page.tag}</div><div class="album-slots">${slots}</div>`;
}

function renderAlbumPage(index) {
  albumPageIndex = index;
  const page = ALBUM_PAGES[index];
  albumCurrentPage.innerHTML = buildAlbumPageMarkup(page);
  albumIndicator.textContent = `Page ${index + 1} of ${ALBUM_PAGES.length}`;
  prevPageBtn.disabled = index === 0;
  nextPageBtn.textContent = index === ALBUM_PAGES.length - 1 ? "Read Final Letter" : "Next Page";
  nextPageBtn.classList.toggle("finished-btn", index === ALBUM_PAGES.length - 1);
}

function flipAlbumTo(targetIndex, direction) {
  if (isFlippingPage || targetIndex < 0 || targetIndex >= ALBUM_PAGES.length) return;
  pauseAllAlbumVideos();
  isFlippingPage = true;

  albumFlipFront.innerHTML = buildAlbumPageMarkup(ALBUM_PAGES[albumPageIndex]);
  albumFlipBack.innerHTML = buildAlbumPageMarkup(ALBUM_PAGES[targetIndex]);
  albumFlipSheet.classList.remove("hidden", "turn-next", "turn-prev");
  void albumFlipSheet.offsetWidth;
  albumFlipSheet.classList.add(direction === "next" ? "turn-next" : "turn-prev");

  setTimeout(() => {
    renderAlbumPage(targetIndex);
    albumFlipSheet.classList.add("hidden");
    albumFlipSheet.classList.remove("turn-next", "turn-prev");
    isFlippingPage = false;
  }, 640);
}

prevPageBtn.addEventListener("click", () => flipAlbumTo(albumPageIndex - 1, "prev"));

nextPageBtn.addEventListener("click", () => {
  if (albumPageIndex < ALBUM_PAGES.length - 1) {
    flipAlbumTo(albumPageIndex + 1, "next");
  } else {
    pauseAllAlbumVideos();
    albumStage.classList.add("hidden");
    wishesStage.classList.remove("hidden");
    renderLetterPage(0);
  }
});

// Auto-pause bgMusic while an album video plays; restore only if it was playing beforehand.
albumStage.addEventListener("play", (e) => {
  if (e.target.tagName !== "VIDEO") return;
  stopPhotoAudio();
  wasBgMusicPlayingBeforeVideo = !bgMusic.paused;
  if (wasBgMusicPlayingBeforeVideo) {
    setMusicState(false);
  }
}, true);

function resumeBgIfNeeded(e) {
  if (e.target.tagName !== "VIDEO") return;
  if (wasBgMusicPlayingBeforeVideo) {
    wasBgMusicPlayingBeforeVideo = false;
    setMusicState(true);
  }
}

albumStage.addEventListener("pause", resumeBgIfNeeded, true);
albumStage.addEventListener("ended", resumeBgIfNeeded, true);

function launchConfetti() {
  const ctx = confettiCanvas.getContext("2d");
  confettiCanvas.width = window.innerWidth;
  confettiCanvas.height = window.innerHeight;
  const palette = ["#ec4899", "#f472b6", "#c084fc", "#facc15", "#fb7185"];
  const pieces = Array.from({ length: 85 }, () => ({
    x: Math.random() * confettiCanvas.width,
    y: Math.random() * -confettiCanvas.height,
    w: Math.random() * 8 + 4,
    h: Math.random() * 5 + 3,
    vy: Math.random() * 3 + 1.5,
    vx: (Math.random() - 0.5) * 2,
    rot: Math.random() * Math.PI * 2,
    color: palette[Math.floor(Math.random() * palette.length)]
  }));

  let frames = 0;
  function tick() {
    ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    pieces.forEach((p) => {
      p.y += p.vy;
      p.x += p.vx;
      p.rot += 0.05;
      if (p.y > confettiCanvas.height) {
        p.y = -12;
        p.x = Math.random() * confettiCanvas.width;
      }
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    });
    frames += 1;
    if (frames < 240) requestAnimationFrame(tick);
    else ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
  }
  tick();
}

const HEART_SVG = `
  <svg viewBox="0 0 24 24">
    <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
  </svg>
`;

/* GPU-safe ambient floating hearts (immune to Android CSS var/vh keyframe stalls) */
function initAmbientHearts(count = 14) {
  if (document.querySelector(".ambient-hearts")) return;

  const layer = document.createElement("div");
  layer.className = "ambient-hearts";
  layer.setAttribute("aria-hidden", "true");
  document.body.prepend(layer);

  const palette = [
    "rgba(225, 29, 72, 0.36)",
    "rgba(244, 114, 182, 0.44)",
    "rgba(183, 110, 121, 0.40)",
    "rgba(217, 119, 6, 0.28)"
  ];

  const items = [];

  for (let i = 0; i < count; i += 1) {
    const heart = document.createElement("span");
    heart.className = "ambient-heart";
    heart.innerHTML = HEART_SVG;

    const size = Math.round(15 + Math.random() * 16);
    const color = palette[i % palette.length];
    heart.style.width = `${size}px`;
    heart.style.height = `${size}px`;
    heart.style.color = color;
    layer.appendChild(heart);

    items.push({
      el: heart,
      xPct: ((i + 0.5) / count) * 100 + (Math.random() * 6 - 3),
      progress: Math.random(),
      speed: 0.055 + Math.random() * 0.045,
      swayAmp: 12 + Math.random() * 22,
      swayPhase: Math.random() * Math.PI * 2,
      rotBase: (Math.random() - 0.5) * 28,
      peakOpacity: 0.36 + Math.random() * 0.32
    });
  }

  let lastTime = performance.now();

  function frame(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

    const vw = window.innerWidth || 360;
    const vh = window.innerHeight || 800;

    for (let i = 0; i < items.length; i += 1) {
      const it = items[i];
      it.progress += it.speed * dt;
      if (it.progress >= 1) {
        it.progress -= 1;
        it.xPct = 4 + Math.random() * 92;
        it.swayPhase = Math.random() * Math.PI * 2;
      }

      const p = it.progress;
      const y = vh + 36 - p * (vh + 110);
      const sway = Math.sin(p * Math.PI * 2 + it.swayPhase) * it.swayAmp;
      const x = (it.xPct / 100) * vw + sway;
      const rot = it.rotBase + Math.sin(p * Math.PI * 2 + it.swayPhase) * 14;

      let alpha = it.peakOpacity;
      if (p < 0.14) alpha *= p / 0.14;
      else if (p > 0.84) alpha *= (1 - p) / 0.16;

      it.el.style.opacity = alpha.toFixed(3);
      it.el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${rot.toFixed(1)}deg)`;
    }

    requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);
}

/* Mobile-safe button tap heart bloom using WAAPI + rAF fallback */
function initButtonHeartBloom(heartsPerPress = 9) {
  let layer = document.querySelector(".tap-hearts-layer");
  if (!layer) {
    layer = document.createElement("div");
    layer.className = "tap-hearts-layer";
    layer.setAttribute("aria-hidden", "true");
    document.body.appendChild(layer);
  }

  const colors = ["#fb7185", "#ec4899", "#e11d48", "#f472b6", "#c084fc", "#fda4af"];
  let lastBloomAt = 0;

  function animateHeartFallback(el, x, y, dx, dy, rotStart, rotEnd, scaleEnd, duration) {
    const start = performance.now();
    function step(now) {
      const t = Math.min(1, (now - start) / duration);
      const ease = 1 - Math.pow(1 - t, 3);
      const curX = x + dx * ease;
      const curY = y + dy * ease;
      const curRot = rotStart + (rotEnd - rotStart) * ease;
      const curScale = 0.35 + (scaleEnd - 0.35) * ease;
      const alpha = t < 0.25 ? 1 : Math.max(0, 1 - (t - 0.25) / 0.75);

      el.style.opacity = alpha.toFixed(3);
      el.style.transform = `translate3d(${curX.toFixed(1)}px, ${curY.toFixed(1)}px, 0) translate(-50%, -50%) scale(${curScale.toFixed(2)}) rotate(${curRot.toFixed(1)}deg)`;

      if (t < 1) requestAnimationFrame(step);
      else el.remove();
    }
    requestAnimationFrame(step);
  }

  function spawnBloom(x, y) {
    for (let i = 0; i < heartsPerPress; i += 1) {
      const heart = document.createElement("span");
      heart.className = "tap-heart";
      heart.innerHTML = HEART_SVG;

      const size = Math.round(13 + Math.random() * 11);
      heart.style.width = `${size}px`;
      heart.style.height = `${size}px`;
      heart.style.color = colors[Math.floor(Math.random() * colors.length)];

      const angle = (i / heartsPerPress) * Math.PI * 2 + (Math.random() * 0.5 - 0.25);
      const distance = 36 + Math.random() * 54;
      const dx = Math.cos(angle) * distance;
      const dy = Math.sin(angle) * distance - 18;
      const duration = Math.round(580 + Math.random() * 320);
      const rotStart = Math.round((Math.random() - 0.5) * 32);
      const rotEnd = rotStart + Math.round((Math.random() - 0.5) * 55);
      const scaleEnd = 0.95 + Math.random() * 0.45;

      layer.appendChild(heart);

      const fromTransform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%) scale(0.35) rotate(${rotStart}deg)`;
      const midTransform = `translate3d(${(x + dx * 0.35).toFixed(1)}px, ${(y + dy * 0.35).toFixed(1)}px, 0) translate(-50%, -50%) scale(${(scaleEnd * 0.85).toFixed(2)}) rotate(${((rotStart + rotEnd) * 0.5).toFixed(1)}deg)`;
      const toTransform = `translate3d(${(x + dx).toFixed(1)}px, ${(y + dy).toFixed(1)}px, 0) translate(-50%, -50%) scale(${scaleEnd.toFixed(2)}) rotate(${rotEnd}deg)`;

      if (typeof heart.animate === "function") {
        const anim = heart.animate(
          [
            { opacity: 0.98, transform: fromTransform },
            { opacity: 1, offset: 0.28, transform: midTransform },
            { opacity: 0, transform: toTransform }
          ],
          { duration, easing: "cubic-bezier(0.16, 0.88, 0.32, 1)", fill: "forwards" }
        );
        anim.onfinish = () => heart.remove();
        anim.oncancel = () => heart.remove();
      } else {
        animateHeartFallback(heart, x, y, dx, dy, rotStart, rotEnd, scaleEnd, duration);
      }
    }
  }

  function getPoint(e, btn) {
    if (e.touches && e.touches.length > 0) {
      return { x: e.touches[0].clientX, y: e.touches[0].clientY };
    }
    if (e.changedTouches && e.changedTouches.length > 0) {
      return { x: e.changedTouches[0].clientX, y: e.changedTouches[0].clientY };
    }
    if (typeof e.clientX === "number" && typeof e.clientY === "number" && (e.clientX !== 0 || e.clientY !== 0)) {
      return { x: e.clientX, y: e.clientY };
    }
    const rect = btn.getBoundingClientRect();
    return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
  }

  function handlePress(e) {
    const btn = e.target && e.target.closest ? e.target.closest("button") : null;
    if (!btn || btn.disabled) return;

    const now = Date.now();
    if (now - lastBloomAt < 90) return;
    lastBloomAt = now;

    const pt = getPoint(e, btn);
    spawnBloom(pt.x, pt.y);
  }

  window.addEventListener("pointerdown", handlePress, { passive: true, capture: true });
  window.addEventListener("touchstart", handlePress, { passive: true, capture: true });
  window.addEventListener("click", handlePress, { passive: true, capture: true });
}

initAmbientHearts(14);
initButtonHeartBloom(9);