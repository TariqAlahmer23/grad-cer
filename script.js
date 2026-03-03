const COPY = {
  languageTitle: "Welcome",
  languageSubtitle: "",
  rulesTitle: "Before we begin, a few tiny rules.",
  rulesConfirm: "I understand",
  drawLead1: "I heard you love drawing...",
  drawLead2: "Let's make you draw your wish...",
  yes: "Yes",
  no: "No",
  next: "Continue",
  questionLead: "Before we continue... one small question.",
  question: "Should I have just bought you flowers like a normal person?",
  yesLine1: "Fair. Normal works.",
  yesLine2: "But I wanted to build something instead.",
  noLine1: "I thought you'd say that.",
  noLine2: "Let's do this properly.",
  flowerLine: "I didn't buy you a flower. I generated one.",
  realFlowerLine: "Let's make it real.",
  realFlowerCaption: "I should get a point in Color Hunt.",
  herBuiltLine: "But it looks better somewhere else.",
  makeRealLine: "Let's make it real.",
  herRealAfterLine: "Haha, that's funny.",
  specialLine: "One more thing! Let's make something special for you.",
  constellationLine: "On the night you graduated, this was the sky above you.",
  starsLine1: "There were a lot of stars that night.",
  starsLine2: "You were one of them.",
  wishTitle: "Make a wish. Draw it with your hand.",
  wishSubtitle: "A tiny moment you can keep.",
  wishStatusCamera: "Camera is ready. Pinch thumb + index to draw.",
  wishStatusFallback: "Camera isn't available here, so drawing switched to touch or mouse.",
  wishStatusTracking: "Show your hand in the lower window, then pinch to draw.",
  wishSaved: "Saved as my-wish.png.",
  wishBlank: "You can still save a blank wish if you want to keep the moment.",
  binaryIntro: "You need to figure out something."
};

const ASSETS = {
  flower: "assets/flower.png",
  ascii: "assets/ascii.png",
  herBuilt: "assets/her-built.png",
  real: "assets/real.png",
  starmap: "assets/starmap.png"
};

const CONSTELLATION = {
  dateLabel: "15/2/2026",
  city: "Damascus, Syria"
};

const SECRET_MESSAGE = "I'm proud of the woman you're becoming. Not just for what you achieved, but for who you became while achieving it.";
const BINARY_MESSAGE = textToBinary(SECRET_MESSAGE, 8);

const PROGRESS_STOPS = [
  "welcome",
  "question",
  "reply",
  "crafted",
  "bloom",
  "portrait",
  "special",
  "starmap",
  "wish",
  "binary"
];

const STAGE_LABELS = {
  welcome: "Welcome",
  question: "Question",
  reply: "The answer",
  crafted: "Built flower",
  bloom: "Real bloom",
  portrait: "Your moments",
  special: "One more thing",
  starmap: "Graduation night",
  wish: "Saved wish",
  binary: "Secret message"
};

const app = document.getElementById("app");
const bgCanvas = document.getElementById("bgCanvas");
const fxCanvas = document.getElementById("fxCanvas");
const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");

const state = {
  currentScreen: "language",
  activeCard: null,
  currentCleanup: null,
  memoryTrail: [],
  savedWishImage: null,
  confettiPlayed: false,
  bg: null,
  fx: null
};

const mediaPipeLoader = {
  modulePromise: null,
  filesetPromise: null
};

const SCREEN_BUILDERS = {
  language: buildLanguageScreen,
  rules: buildRulesScreen,
  question: buildQuestionScreen,
  yesMessage1: () => buildSimpleScreen({
    title: COPY.yesLine1,
    kicker: "Noted",
    next: "yesMessage2",
    cap: "floating"
  }),
  yesMessage2: () => buildSimpleScreen({
    title: COPY.yesLine2,
    kicker: "Still",
    next: "flower",
    cap: "floating"
  }),
  noMessage1: () => buildSimpleScreen({
    title: COPY.noLine1,
    kicker: "Exactly",
    next: "noMessage2",
    cap: "floating"
  }),
  noMessage2: () => buildSimpleScreen({
    title: COPY.noLine2,
    kicker: "Good",
    next: "flower",
    cap: "floating"
  }),
  flower: buildFlowerScreen,
  realFlowerMessage: () => buildSimpleScreen({
    title: COPY.realFlowerLine,
    kicker: "First",
    next: "realFlowerPhoto"
  }),
  realFlowerPhoto: () => buildImageScreen({
    kicker: "Bloom",
    title: COPY.realFlowerLine,
    src: ASSETS.flower,
    caption: COPY.realFlowerCaption,
    next: "herBuiltMessage"
  }),
  herBuiltMessage: () => buildSimpleScreen({
    title: COPY.herBuiltLine,
    kicker: "Then",
    next: "herBuiltPhoto"
  }),
  herBuiltPhoto: () => buildImageScreen({
    kicker: "Somewhere else",
    title: COPY.herBuiltLine,
    src: ASSETS.herBuilt,
    next: "herRealMessage"
  }),
  herRealMessage: () => buildSimpleScreen({
    title: COPY.makeRealLine,
    kicker: "Again",
    next: "herRealPhoto"
  }),
  herRealPhoto: () => buildImageScreen({
    kicker: "Make it real",
    title: COPY.makeRealLine,
    src: ASSETS.real,
    next: "herRealAfter"
  }),
  herRealAfter: () => buildSimpleScreen({
    title: COPY.herRealAfterLine,
    kicker: "Worth it",
    next: "specialMessage"
  }),
  specialMessage: () => buildSimpleScreen({
    title: COPY.specialLine,
    kicker: "Before the end",
    next: "constellationMessage",
    cap: "floating"
  }),
  constellationMessage: () => buildSimpleScreen({
    title: COPY.constellationLine,
    kicker: "Graduation night",
    next: "constellationPhoto",
    cap: "floating"
  }),
  constellationPhoto: buildConstellationScreen,
  starsMessage1: () => buildSimpleScreen({
    title: COPY.starsLine1,
    kicker: "Look again",
    next: "starsMessage2"
  }),
  starsMessage2: () => buildSimpleScreen({
    title: COPY.starsLine2,
    kicker: "There it is",
    next: "wishIntro1"
  }),
  wishIntro1: () => buildSimpleScreen({
    title: COPY.drawLead1,
    kicker: "One more thing",
    next: "wishIntro2",
    cap: "floating"
  }),
  wishIntro2: () => buildSimpleScreen({
    title: COPY.drawLead2,
    kicker: "Just for you",
    next: "wishDrawing",
    cap: "floating"
  }),
  wishDrawing: buildWishDrawingScreen,
  binaryMessage: () => buildSimpleScreen({
    title: COPY.binaryIntro,
    kicker: "Last little thing",
    next: "binary"
  }),
  binary: buildBinaryScreen
};

function init() {
  document.documentElement.lang = "en";
  document.documentElement.dir = "ltr";
  initBackground();
  initEffects();
  render();
}

function render() {
  teardownCurrentScreen();
  app.replaceChildren();

  const stage = document.createElement("section");
  stage.className = "stage";
  stage.appendChild(renderProgress());
  stage.appendChild(renderMemoryStack());

  const card = document.createElement("section");
  card.className = "screen-card";

  const builder = (SCREEN_BUILDERS[state.currentScreen] || SCREEN_BUILDERS.language)();
  card.appendChild(renderCap(builder.cap || "floating"));

  card.appendChild(builder.node);
  stage.appendChild(card);
  app.appendChild(stage);

  state.activeCard = card;
  state.currentCleanup = typeof builder.onUnmount === "function" ? builder.onUnmount : null;

  requestAnimationFrame(() => {
    card.classList.add("is-visible");
    if (typeof builder.onMount === "function") {
      builder.onMount();
    }
  });

  updateBackgroundMode();
  maybeTriggerConfetti();
}

function goTo(nextScreen) {
  if (nextScreen === state.currentScreen) {
    return;
  }

  const currentStage = getStageForScreen(state.currentScreen);
  const nextStage = getStageForScreen(nextScreen);
  if (currentStage !== nextStage) {
    rememberStage(currentStage);
  }

  teardownCurrentScreen();

  const swap = () => {
    state.currentScreen = nextScreen;
    render();
  };

  if (state.activeCard && !prefersReducedMotion()) {
    state.activeCard.classList.add("is-fading");
    window.setTimeout(swap, 240);
  } else {
    swap();
  }
}

function rememberStage(stage) {
  if (!stage) {
    return;
  }
  const last = state.memoryTrail[state.memoryTrail.length - 1];
  if (last === stage) {
    return;
  }
  state.memoryTrail.push(stage);
  if (state.memoryTrail.length > 14) {
    state.memoryTrail.shift();
  }
}

function teardownCurrentScreen() {
  if (typeof state.currentCleanup === "function") {
    state.currentCleanup();
  }
  state.currentCleanup = null;
}

function renderProgress() {
  const wrap = document.createElement("div");
  wrap.className = "pearl-progress";

  const activeIndex = PROGRESS_STOPS.indexOf(getStageForScreen(state.currentScreen));
  PROGRESS_STOPS.forEach((_, index) => {
    const dot = document.createElement("span");
    dot.className = "pearl-dot";
    if (index === activeIndex) {
      dot.classList.add("is-active");
    }
    wrap.appendChild(dot);
  });

  return wrap;
}

function renderMemoryStack() {
  const wrap = document.createElement("div");
  wrap.className = "memory-stack";

  const cards = getMemoryCards();
  const layouts = [
    { shift: -300, lift: -70, tilt: -9, scale: 0.94, opacity: 0.74 },
    { shift: 280, lift: 26, tilt: 8, scale: 0.9, opacity: 0.56 },
    { shift: -360, lift: 118, tilt: -13, scale: 0.86, opacity: 0.42 }
  ];

  cards.slice(0, 3).forEach((entry, index) => {
    const layout = layouts[index];
    const card = document.createElement("div");
    card.className = "memory-card";
    card.style.setProperty("--memory-shift", String(layout.shift));
    card.style.setProperty("--memory-lift", String(layout.lift));
    card.style.setProperty("--memory-tilt", String(layout.tilt));
    card.style.setProperty("--memory-scale", String(layout.scale));
    card.style.setProperty("--memory-opacity", String(layout.opacity));

    const thumb = document.createElement("div");
    thumb.className = "memory-thumb";
    if (entry.thumb) {
      card.classList.add("has-thumb");
      thumb.style.backgroundImage = `url("${entry.thumb}")`;
    }

    const label = document.createElement("div");
    label.className = "memory-label";
    label.textContent = entry.label;

    card.append(thumb, label);
    wrap.appendChild(card);
  });

  return wrap;
}

function refreshMemoryStack() {
  const stage = app.querySelector(".stage");
  if (!stage) {
    return;
  }
  const existing = stage.querySelector(".memory-stack");
  if (!existing) {
    return;
  }
  existing.replaceWith(renderMemoryStack());
}

function getMemoryCards() {
  const cards = [];
  if (state.savedWishImage) {
    cards.push({
      label: STAGE_LABELS.wish,
      thumb: state.savedWishImage
    });
  }

  const seen = new Set();
  for (let index = state.memoryTrail.length - 1; index >= 0; index -= 1) {
    const stage = state.memoryTrail[index];
    if (!stage || seen.has(stage)) {
      continue;
    }
    if (stage === "wish" && state.savedWishImage) {
      continue;
    }
    seen.add(stage);
    cards.push({
      label: STAGE_LABELS[stage] || stage
    });
    if (cards.length >= 3) {
      break;
    }
  }

  return cards;
}

function renderCap(mode) {
  const wrap = document.createElement("div");
  wrap.className = `cap-motif ${mode}`;

  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("viewBox", "0 0 96 72");
  svg.setAttribute("class", "cap-svg");
  svg.setAttribute("aria-hidden", "true");

  const board = document.createElementNS(ns, "path");
  board.setAttribute("d", "M12 26 48 11l36 15-36 15Z");
  board.setAttribute("class", "cap-board");

  const band = document.createElementNS(ns, "path");
  band.setAttribute("d", "M30 36h36c0 7-7 12-18 12S30 43 30 36Z");
  band.setAttribute("class", "cap-band");

  const knot = document.createElementNS(ns, "circle");
  knot.setAttribute("cx", "66");
  knot.setAttribute("cy", "22");
  knot.setAttribute("r", "3.5");
  knot.setAttribute("class", "cap-knot");

  const tassel = document.createElement("span");
  tassel.className = "cap-tassel";

  svg.append(board, band, knot);
  wrap.append(svg, tassel);
  return wrap;
}

function buildLanguageScreen() {
  const actions = createActionRow([
    createButton("Start", () => goTo("rules"), "primary")
  ]);

  return {
    node: createScreenContent({
      kicker: "A little keepsake",
      title: COPY.languageTitle,
      copy: COPY.languageSubtitle,
      actions
    }),
    cap: "floating"
  };
}

function buildRulesScreen() {
  const list = createBulletList([
    "No data is saved.",
    "We won't see you while drawing.",
    "Laptop is recommended.",
    "You need to finish the story once you begin.",
    "Take your time."
  ]);

  return {
    node: createScreenContent({
      kicker: "A quick note",
      title: COPY.rulesTitle,
      titleCompact: true,
      media: list,
      actions: createActionRow([
        createButton(COPY.rulesConfirm, () => goTo("question"), "primary")
      ])
    }),
    cap: "floating"
  };
}

function buildQuestionScreen() {
  const yesButton = createButton(COPY.yes, () => {
    if (yesButton.dataset.locked === "true") {
      return;
    }
    goTo("yesMessage1");
  }, "secondary");
  const noButton = createButton(COPY.no, () => goTo("noMessage1"), "primary");
  setupYesEvasion(yesButton);

  return {
    node: createScreenContent({
      kicker: COPY.questionLead,
      title: COPY.question,
      titleCompact: true,
      actions: createActionRow([noButton, yesButton])
    }),
    cap: "floating"
  };
}

function buildSimpleScreen(options) {
  return {
    node: createScreenContent({
      kicker: options.kicker,
      title: options.title,
      titleCompact: true,
      actions: createActionRow([
        createButton(COPY.next, () => goTo(options.next), "primary")
      ])
    }),
    cap: options.cap || null
  };
}

function buildFlowerScreen() {
  const nextButton = createButton(COPY.next, () => goTo("realFlowerMessage"), "primary");
  nextButton.disabled = true;

  const frame = createArtFrame(ASSETS.ascii, {
    label: ASSETS.ascii,
    onReveal: () => {
      nextButton.disabled = false;
    }
  });

  return {
    node: createScreenContent({
      kicker: "A better idea",
      title: COPY.flowerLine,
      titleCompact: true,
      media: frame,
      actions: createActionRow([nextButton])
    })
  };
}

function buildImageScreen(options) {
  const nextButton = createButton(COPY.next, () => goTo(options.next), "primary");
  nextButton.disabled = true;

  const frame = createArtFrame(options.src, {
    label: options.src,
    contain: Boolean(options.contain),
    minHeight: options.minHeight,
    onReveal: () => {
      nextButton.disabled = false;
    }
  });

  const extras = [frame];
  if (options.caption) {
    extras.push(createText("p", "frame-caption", options.caption));
  }

  return {
    node: createScreenContent({
      kicker: options.kicker,
      title: options.title,
      titleCompact: true,
      media: extras,
      actions: createActionRow([nextButton]),
      tight: true
    }),
    cap: options.cap || null
  };
}

function buildConstellationScreen() {
  const nextButton = createButton(COPY.next, () => goTo("starsMessage1"), "primary");
  nextButton.disabled = true;

  const frame = createArtFrame(ASSETS.starmap, {
    label: ASSETS.starmap,
    contain: true,
    minHeight: "min(54vw, 420px)",
    onReveal: () => {
      nextButton.disabled = false;
    }
  });

  const caption = createText(
    "p",
    "frame-caption",
    `${CONSTELLATION.dateLabel} | ${CONSTELLATION.city}`
  );

  return {
    node: createScreenContent({
      kicker: "Graduation night",
      title: COPY.constellationLine,
      titleCompact: true,
      media: [frame, caption],
      actions: createActionRow([nextButton]),
      tight: true
    }),
    cap: "landed"
  };
}

function buildWishDrawingScreen() {
  const controller = new WishDrawingController({
    onContinue: () => goTo("binaryMessage"),
    onSkip: () => goTo("binaryMessage")
  });

  return {
    node: controller.element,
    onMount: () => controller.mount(),
    onUnmount: () => controller.unmount(),
    cap: "floating"
  };
}

function buildBinaryScreen() {
  const pre = document.createElement("pre");
  pre.className = "binary-block";
  pre.textContent = BINARY_MESSAGE;

  return {
    node: createScreenContent({
      kicker: "The quiet part",
      title: COPY.binaryIntro,
      titleCompact: true,
      media: pre,
      tight: true
    })
  };
}

function createScreenContent(options) {
  const wrap = document.createElement("div");
  wrap.className = `screen-content is-centered${options.tight ? " tight" : ""}${options.alignStart ? " align-start" : ""}`;

  if (options.kicker) {
    wrap.appendChild(createKicker(options.kicker));
  }

  if (options.title) {
    const title = createText(
      "h1",
      `screen-title${options.titleCompact ? " compact" : ""}`,
      options.title
    );
    wrap.appendChild(title);
  }

  if (options.copy) {
    wrap.appendChild(createText("p", "screen-copy", options.copy));
  }

  if (options.note) {
    wrap.appendChild(createText("p", "screen-note", options.note));
  }

  if (options.media) {
    appendContent(wrap, options.media);
  }

  if (options.actions) {
    wrap.appendChild(options.actions);
  }

  return wrap;
}

function appendContent(parent, content) {
  if (!content) {
    return;
  }
  if (Array.isArray(content)) {
    content.forEach((entry) => {
      if (entry) {
        parent.appendChild(entry);
      }
    });
    return;
  }
  parent.appendChild(content);
}

function createKicker(text) {
  const kicker = document.createElement("div");
  kicker.className = "card-kicker";

  const dot = document.createElement("span");
  dot.className = "dot";

  const label = document.createElement("span");
  label.textContent = text;

  kicker.append(dot, label);
  return kicker;
}

function createActionRow(buttons, className = "section-actions") {
  const row = document.createElement("div");
  row.className = className;
  buttons.forEach((button) => {
    row.appendChild(button);
  });
  return row;
}

function createButton(label, onClick, variant = "primary") {
  const button = document.createElement("button");
  button.type = "button";
  button.className = `btn ${variant}`;
  button.textContent = label;
  button.addEventListener("click", onClick);
  return button;
}

function createText(tag, className, text) {
  const element = document.createElement(tag);
  element.className = className;
  element.textContent = text;
  return element;
}

function createBulletList(items) {
  const list = document.createElement("ul");
  list.className = "bullet-list";

  items.forEach((item) => {
    const entry = document.createElement("li");
    entry.textContent = item;
    list.appendChild(entry);
  });

  return list;
}

function createArtFrame(src, options = {}) {
  const frame = document.createElement("div");
  frame.className = `art-frame${options.contain ? " contain" : ""}`;
  if (options.minHeight) {
    frame.style.minHeight = options.minHeight;
  }

  const image = new Image();
  image.alt = options.alt || options.label || src;
  image.decoding = "async";

  const label = document.createElement("div");
  label.className = "frame-label";
  label.textContent = "";

  const reveal = document.createElement("div");
  reveal.className = "frame-reveal";

  image.addEventListener("load", () => {
    frame.classList.add("is-revealing");
    const revealDelay = prefersReducedMotion() ? 60 : 5200;
    window.setTimeout(() => {
      frame.classList.add("is-loaded");
      frame.dataset.loaded = "true";
      if (typeof options.onReveal === "function") {
        options.onReveal();
      }
    }, revealDelay);
  });

  image.addEventListener("error", () => {
    label.textContent = "Add the image to /assets";
    if (typeof options.onReveal === "function") {
      options.onReveal();
    }
  });

  image.src = src;
  frame.append(image, reveal, label);

  return frame;
}

function setupYesEvasion(button) {
  button.dataset.locked = "true";
  button.setAttribute("aria-disabled", "true");

  if (prefersReducedMotion()) {
    window.setTimeout(() => {
      button.dataset.locked = "false";
      button.setAttribute("aria-disabled", "false");
    }, 420);
    return;
  }

  let evades = 0;
  const maxEvades = 2;

  const unlock = window.setTimeout(() => {
    button.dataset.locked = "false";
    button.setAttribute("aria-disabled", "false");
  }, 1800);

  const moveAway = () => {
    if (evades >= maxEvades) {
      return;
    }
    evades += 1;
    const offset = evades % 2 === 0 ? 34 : -34;
    button.style.transform = `translateX(${offset}px)`;
    window.setTimeout(() => {
      if (button.dataset.locked === "true") {
        button.style.transform = "";
      }
    }, 220);
    if (evades >= maxEvades) {
      window.clearTimeout(unlock);
      button.dataset.locked = "false";
      button.setAttribute("aria-disabled", "false");
      button.style.transform = "";
    }
  };

  button.addEventListener("mouseenter", moveAway);
  button.addEventListener("focus", moveAway);
}

class WishDrawingController {
  constructor(options) {
    this.onContinue = options.onContinue;
    this.onSkip = options.onSkip;
    this.element = this.buildElement();
    this.ctx = null;
    this.stream = null;
    this.handLandmarker = null;
    this.animationId = 0;
    this.lastVideoTime = -1;
    this.filteredPoint = null;
    this.lastDrawPoint = null;
    this.hasDrawing = false;
    this.isPointerDrawing = false;
    this.inputMode = "loading";
    this.destroyed = false;
    this.size = { width: 0, height: 0, dpr: 1 };

    this.handleResize = this.handleResize.bind(this);
    this.processFrame = this.processFrame.bind(this);
    this.handlePointerDown = this.handlePointerDown.bind(this);
    this.handlePointerMove = this.handlePointerMove.bind(this);
    this.handlePointerUp = this.handlePointerUp.bind(this);
  }

  buildElement() {
    const root = document.createElement("div");
    root.className = "screen-content tight align-start";

    root.appendChild(createKicker("Make a wish"));
    root.appendChild(createText("h1", "screen-title compact", COPY.wishTitle));
    root.appendChild(createText("p", "screen-note", COPY.wishSubtitle));

    const layout = document.createElement("div");
    layout.className = "wish-layout";

    const drawPanel = document.createElement("div");
    drawPanel.className = "draw-panel";

    this.statusEl = createText("p", "wish-status", COPY.wishStatusTracking);

    this.drawSurface = document.createElement("div");
    this.drawSurface.className = "draw-surface";

    this.canvas = document.createElement("canvas");
    this.canvas.className = "draw-canvas";

    this.cursorDot = document.createElement("div");
    this.cursorDot.className = "cursor-dot";

    this.drawSurface.append(this.canvas, this.cursorDot);

    this.toastEl = document.createElement("div");
    this.toastEl.className = "toast";
    this.toastEl.textContent = COPY.wishBlank;

    const toolbar = document.createElement("div");
    toolbar.className = "wish-toolbar";
    this.eraseButton = createButton("Erase", () => this.clearDrawing(), "secondary");
    this.downloadButton = createButton("Download", () => this.downloadDrawing(), "primary");
    this.continueButton = createButton(COPY.next, () => this.onContinue(), "secondary");
    toolbar.append(this.eraseButton, this.downloadButton, this.continueButton);

    drawPanel.append(this.statusEl, this.drawSurface, toolbar, this.toastEl);

    const sidePanel = document.createElement("div");
    sidePanel.className = "camera-panel";

    this.cameraWindow = document.createElement("div");
    this.cameraWindow.className = "camera-window is-empty";

    this.video = document.createElement("video");
    this.video.autoplay = true;
    this.video.muted = true;
    this.video.playsInline = true;
    this.video.className = "hidden";

    this.cameraFallback = createText(
      "p",
      "camera-note",
      "Only the lower hand area is shown here so it feels like drawing, not a selfie."
    );

    const focus = document.createElement("div");
    focus.className = "camera-focus";

    const veil = document.createElement("div");
    veil.className = "privacy-veil";

    this.cameraWindow.append(this.video, focus, veil, this.cameraFallback);

    const instructions = document.createElement("ul");
    instructions.className = "instruction-list";
    [
      "Pinch (thumb + index) to draw.",
      "Open hand to stop.",
      "Tap 'Erase' to clear.",
      "Tap 'Download' to save."
    ].forEach((line) => {
      const item = document.createElement("li");
      item.textContent = line;
      instructions.appendChild(item);
    });

    this.savedPanel = document.createElement("div");
    this.savedPanel.className = "saved-wish is-hidden";
    this.savedPanel.appendChild(createText("p", "screen-note", "Saved wish card"));
    this.savedThumb = document.createElement("div");
    this.savedThumb.className = "saved-thumb";
    this.savedPanel.appendChild(this.savedThumb);

    const skipRow = createActionRow([
      createButton("Skip", () => this.onSkip(), "ghost")
    ], "inline-actions");

    sidePanel.append(this.cameraWindow, instructions, this.savedPanel, skipRow);
    layout.append(drawPanel, sidePanel);
    root.appendChild(layout);

    return root;
  }

  async mount() {
    this.destroyed = false;
    this.setupCanvas();
    this.attachPointerEvents();
    window.addEventListener("resize", this.handleResize);
    await this.initializeCameraMode();
  }

  unmount() {
    this.destroyed = true;
    window.removeEventListener("resize", this.handleResize);
    this.detachPointerEvents();
    this.stopTracking();
    this.stopCamera();
    this.hideCursor();
    if (this.handLandmarker && typeof this.handLandmarker.close === "function") {
      this.handLandmarker.close();
    }
    this.handLandmarker = null;
  }

  async initializeCameraMode() {
    this.setStatus(COPY.wishStatusTracking);

    if (!navigator.mediaDevices || typeof navigator.mediaDevices.getUserMedia !== "function") {
      this.enablePointerFallback(COPY.wishStatusFallback);
      return;
    }

    try {
      this.stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: {
          facingMode: "user",
          width: { ideal: 1280 },
          height: { ideal: 720 }
        }
      });
    } catch (error) {
      this.enablePointerFallback(COPY.wishStatusFallback);
      return;
    }

    if (this.destroyed) {
      this.stopCamera();
      return;
    }

    this.video.srcObject = this.stream;

    try {
      await waitForVideo(this.video);
    } catch (error) {
      this.enablePointerFallback(COPY.wishStatusFallback);
      return;
    }

    if (this.destroyed) {
      this.stopCamera();
      return;
    }

    this.cameraWindow.classList.remove("is-empty");
    this.video.classList.remove("hidden");
    this.cameraFallback.textContent = "Only the lower center stays visible so your face stays out of the frame.";

    try {
      this.handLandmarker = await createHandLandmarker();
    } catch (error) {
      this.stopCamera();
      this.enablePointerFallback(COPY.wishStatusFallback);
      return;
    }

    if (this.destroyed) {
      return;
    }

    this.inputMode = "camera";
    this.setStatus(COPY.wishStatusCamera);
    this.startTracking();
  }

  enablePointerFallback(statusText) {
    this.inputMode = "pointer";
    this.stopTracking();
    this.stopCamera();
    this.video.classList.add("hidden");
    this.cameraWindow.classList.add("is-empty");
    this.cameraFallback.textContent = "Camera hand tracking isn't available here. Draw directly on the card instead.";
    this.setStatus(statusText);
  }

  startTracking() {
    this.stopTracking();
    this.lastVideoTime = -1;
    this.animationId = requestAnimationFrame(this.processFrame);
  }

  stopTracking() {
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
      this.animationId = 0;
    }
  }

  stopCamera() {
    if (this.stream) {
      this.stream.getTracks().forEach((track) => track.stop());
    }
    this.stream = null;
    if (this.video) {
      this.video.srcObject = null;
    }
  }

  processFrame(now) {
    if (this.destroyed || this.inputMode !== "camera" || !this.handLandmarker) {
      return;
    }

    if (this.video.readyState >= 2 && this.video.currentTime !== this.lastVideoTime) {
      this.lastVideoTime = this.video.currentTime;
      let result = null;
      try {
        result = this.handLandmarker.detectForVideo(this.video, now);
      } catch (error) {
        this.enablePointerFallback(COPY.wishStatusFallback);
        return;
      }
      this.handleTrackingResult(result);
    }

    this.animationId = requestAnimationFrame(this.processFrame);
  }

  handleTrackingResult(result) {
    const landmarks = result && result.landmarks && result.landmarks[0];
    if (!landmarks || !landmarks[8] || !landmarks[4]) {
      this.lastDrawPoint = null;
      this.hideCursor();
      return;
    }

    const indexTip = landmarks[8];
    const thumbTip = landmarks[4];
    const targetPoint = {
      x: clamp((1 - indexTip.x) * this.size.width, 0, this.size.width),
      y: clamp(indexTip.y * this.size.height, 0, this.size.height)
    };

    const alpha = 0.22;
    if (!this.filteredPoint) {
      this.filteredPoint = { ...targetPoint };
    } else {
      this.filteredPoint.x += (targetPoint.x - this.filteredPoint.x) * alpha;
      this.filteredPoint.y += (targetPoint.y - this.filteredPoint.y) * alpha;
    }

    this.showCursor(this.filteredPoint.x, this.filteredPoint.y);

    const pinchDistance = Math.hypot(
      indexTip.x - thumbTip.x,
      indexTip.y - thumbTip.y
    );
    const isPinching = pinchDistance < 0.065;

    if (!isPinching) {
      this.lastDrawPoint = null;
      return;
    }

    const point = {
      x: this.filteredPoint.x,
      y: this.filteredPoint.y
    };

    if (!this.lastDrawPoint) {
      this.drawDot(point);
      this.lastDrawPoint = point;
      this.hasDrawing = true;
      return;
    }

    if (distance(point, this.lastDrawPoint) < 2.6) {
      return;
    }

    this.drawLine(this.lastDrawPoint, point);
    this.lastDrawPoint = point;
    this.hasDrawing = true;
  }

  setupCanvas() {
    const previous = document.createElement("canvas");
    if (this.canvas.width && this.canvas.height) {
      previous.width = this.canvas.width;
      previous.height = this.canvas.height;
      const copy = previous.getContext("2d");
      copy.drawImage(this.canvas, 0, 0);
    }

    const rect = this.drawSurface.getBoundingClientRect();
    const width = Math.max(1, Math.round(rect.width));
    const height = Math.max(1, Math.round(rect.height));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.size = { width, height, dpr };
    this.canvas.width = width * dpr;
    this.canvas.height = height * dpr;
    this.ctx = this.canvas.getContext("2d");
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.ctx.lineCap = "round";
    this.ctx.lineJoin = "round";
    this.ctx.lineWidth = 4;
    this.ctx.strokeStyle = "rgba(248, 245, 255, 0.95)";
    this.ctx.fillStyle = "rgba(248, 245, 255, 0.95)";
    this.ctx.shadowColor = "rgba(183, 165, 255, 0.28)";
    this.ctx.shadowBlur = 10;

    if (previous.width && previous.height) {
      this.ctx.drawImage(previous, 0, 0, width, height);
    }
  }

  handleResize() {
    this.setupCanvas();
  }

  attachPointerEvents() {
    this.canvas.addEventListener("pointerdown", this.handlePointerDown);
    this.canvas.addEventListener("pointermove", this.handlePointerMove);
    this.canvas.addEventListener("pointerup", this.handlePointerUp);
    this.canvas.addEventListener("pointerleave", this.handlePointerUp);
    this.canvas.addEventListener("pointercancel", this.handlePointerUp);
  }

  detachPointerEvents() {
    this.canvas.removeEventListener("pointerdown", this.handlePointerDown);
    this.canvas.removeEventListener("pointermove", this.handlePointerMove);
    this.canvas.removeEventListener("pointerup", this.handlePointerUp);
    this.canvas.removeEventListener("pointerleave", this.handlePointerUp);
    this.canvas.removeEventListener("pointercancel", this.handlePointerUp);
  }

  handlePointerDown(event) {
    if (this.inputMode !== "pointer") {
      return;
    }
    if (typeof this.canvas.setPointerCapture === "function") {
      this.canvas.setPointerCapture(event.pointerId);
    }
    const point = this.getPointerPoint(event);
    this.isPointerDrawing = true;
    this.lastDrawPoint = point;
    this.drawDot(point);
    this.hasDrawing = true;
  }

  handlePointerMove(event) {
    if (this.inputMode !== "pointer" || !this.isPointerDrawing) {
      return;
    }
    const point = this.getPointerPoint(event);
    if (distance(point, this.lastDrawPoint) < 1.5) {
      return;
    }
    this.drawLine(this.lastDrawPoint, point);
    this.lastDrawPoint = point;
    this.hasDrawing = true;
  }

  handlePointerUp(event) {
    if (
      event &&
      typeof event.pointerId === "number" &&
      typeof this.canvas.hasPointerCapture === "function" &&
      this.canvas.hasPointerCapture(event.pointerId) &&
      typeof this.canvas.releasePointerCapture === "function"
    ) {
      this.canvas.releasePointerCapture(event.pointerId);
    }
    this.isPointerDrawing = false;
    this.lastDrawPoint = null;
  }

  getPointerPoint(event) {
    const rect = this.canvas.getBoundingClientRect();
    return {
      x: clamp(event.clientX - rect.left, 0, rect.width),
      y: clamp(event.clientY - rect.top, 0, rect.height)
    };
  }

  drawDot(point) {
    this.ctx.beginPath();
    this.ctx.arc(point.x, point.y, 2.2, 0, Math.PI * 2);
    this.ctx.fill();
  }

  drawLine(from, to) {
    this.ctx.beginPath();
    this.ctx.moveTo(from.x, from.y);
    this.ctx.lineTo(to.x, to.y);
    this.ctx.stroke();
  }

  clearDrawing() {
    this.ctx.clearRect(0, 0, this.size.width, this.size.height);
    this.hasDrawing = false;
    this.lastDrawPoint = null;
    this.filteredPoint = null;
    this.toastEl.textContent = COPY.wishBlank;
  }

  downloadDrawing() {
    const exportCanvas = document.createElement("canvas");
    const exportScale = 2;
    exportCanvas.width = this.size.width * exportScale;
    exportCanvas.height = this.size.height * exportScale;
    const exportCtx = exportCanvas.getContext("2d");

    const gradient = exportCtx.createLinearGradient(0, 0, 0, exportCanvas.height);
    gradient.addColorStop(0, "#1c1726");
    gradient.addColorStop(1, "#0e0b16");
    exportCtx.fillStyle = gradient;
    exportCtx.fillRect(0, 0, exportCanvas.width, exportCanvas.height);

    exportCtx.strokeStyle = "rgba(255, 255, 255, 0.08)";
    exportCtx.lineWidth = 8;
    exportCtx.strokeRect(18, 18, exportCanvas.width - 36, exportCanvas.height - 36);

    exportCtx.drawImage(this.canvas, 0, 0, exportCanvas.width, exportCanvas.height);

    const dataUrl = exportCanvas.toDataURL("image/png");
    const anchor = document.createElement("a");
    anchor.href = dataUrl;
    anchor.download = "my-wish.png";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();

    state.savedWishImage = dataUrl;
    this.savedThumb.style.backgroundImage = `url("${dataUrl}")`;
    this.savedPanel.classList.remove("is-hidden");
    this.toastEl.textContent = COPY.wishSaved;
    refreshMemoryStack();
  }

  setStatus(text) {
    this.statusEl.textContent = text;
  }

  showCursor(x, y) {
    this.cursorDot.classList.add("is-visible");
    this.cursorDot.style.left = `${x}px`;
    this.cursorDot.style.top = `${y}px`;
  }

  hideCursor() {
    this.cursorDot.classList.remove("is-visible");
  }
}

async function createHandLandmarker() {
  const vision = await loadVisionModule();
  const fileset = await loadVisionFileset(vision);
  return vision.HandLandmarker.createFromOptions(fileset, {
    baseOptions: {
      modelAssetPath:
        "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task"
    },
    runningMode: "VIDEO",
    numHands: 1,
    minHandDetectionConfidence: 0.55,
    minHandPresenceConfidence: 0.55,
    minTrackingConfidence: 0.55
  });
}

async function loadVisionModule() {
  if (!mediaPipeLoader.modulePromise) {
    mediaPipeLoader.modulePromise = import(
      "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/vision_bundle.mjs"
    );
  }
  return mediaPipeLoader.modulePromise;
}

async function loadVisionFileset(vision) {
  if (!mediaPipeLoader.filesetPromise) {
    mediaPipeLoader.filesetPromise = vision.FilesetResolver.forVisionTasks(
      "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm"
    );
  }
  return mediaPipeLoader.filesetPromise;
}

function maybeTriggerConfetti() {
  if (state.confettiPlayed || state.currentScreen !== "starsMessage2") {
    return;
  }
  state.confettiPlayed = true;
  triggerConfetti();
}

function initBackground() {
  if (!bgCanvas) {
    return;
  }

  state.bg = {
    canvas: bgCanvas,
    ctx: bgCanvas.getContext("2d"),
    stars: [],
    width: 0,
    height: 0,
    dpr: 1,
    frameId: 0,
    config: getBackgroundConfig()
  };

  const resize = () => {
    resizeManagedCanvas(state.bg);
    state.bg.stars = createStars(state.bg.config.count, state.bg.width, state.bg.height);
  };

  window.addEventListener("resize", resize);
  resize();
  animateBackground();
}

function updateBackgroundMode() {
  if (!state.bg) {
    return;
  }

  const nextConfig = getBackgroundConfig();
  const countChanged = nextConfig.count !== state.bg.config.count;
  state.bg.config = nextConfig;
  if (countChanged) {
    state.bg.stars = createStars(state.bg.config.count, state.bg.width, state.bg.height);
  }
}

function getBackgroundConfig() {
  const stage = getStageForScreen(state.currentScreen);

  if (stage === "crafted") {
    return { count: 88, speed: 0.08, twinkle: 0.34, grid: 0.06, tint: "blush" };
  }

  if (stage === "starmap") {
    return { count: 136, speed: 0.14, twinkle: 0.9, grid: 0, tint: "night" };
  }

  if (stage === "wish") {
    return { count: 104, speed: 0.1, twinkle: 0.48, grid: 0.03, tint: "lilac" };
  }

  return { count: 98, speed: 0.1, twinkle: 0.56, grid: 0.01, tint: "soft" };
}

function createStars(count, width, height) {
  const stars = [];
  for (let index = 0; index < count; index += 1) {
    stars.push({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: Math.random() * 1.4 + 0.35,
      speed: Math.random() * 0.24 + 0.04,
      phase: Math.random() * Math.PI * 2,
      depth: Math.random() * 0.8 + 0.2
    });
  }
  return stars;
}

function animateBackground() {
  if (!state.bg) {
    return;
  }

  const { ctx, width, height, stars, config } = state.bg;
  ctx.clearRect(0, 0, width, height);

  const base = ctx.createLinearGradient(0, 0, 0, height);
  base.addColorStop(0, "#130f1a");
  base.addColorStop(0.5, "#0b0911");
  base.addColorStop(1, "#09070d");
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, width, height);

  drawBackgroundGlow(ctx, width, height, config.tint);

  if (config.grid > 0) {
    ctx.globalAlpha = config.grid;
    ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
    ctx.lineWidth = 1;
    const gap = 110;
    for (let x = 0; x < width; x += gap) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let y = 0; y < height; y += gap) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }
  }

  const motionScale = prefersReducedMotion() ? 0.24 : 1;
  stars.forEach((star) => {
    star.phase += star.speed * config.speed * motionScale;
    star.y += star.speed * 0.09 * motionScale;
    star.x += Math.sin(star.phase * 0.7) * 0.08 * motionScale;

    if (star.y > height + 2) {
      star.y = -2;
    }
    if (star.x > width + 2) {
      star.x = -2;
    } else if (star.x < -2) {
      star.x = width + 2;
    }

    const alpha = clamp(
      0.18 + Math.sin(star.phase) * 0.2 + config.twinkle * 0.2 * star.depth,
      0.1,
      0.92
    );

    ctx.globalAlpha = alpha;
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.globalAlpha = 1;
  state.bg.frameId = requestAnimationFrame(animateBackground);
}

function drawBackgroundGlow(ctx, width, height, tint) {
  const accents = {
    soft: [
      { x: width * 0.18, y: height * 0.2, color: "rgba(243, 164, 217, 0.08)" },
      { x: width * 0.82, y: height * 0.16, color: "rgba(183, 165, 255, 0.08)" }
    ],
    blush: [
      { x: width * 0.26, y: height * 0.28, color: "rgba(243, 164, 217, 0.12)" },
      { x: width * 0.72, y: height * 0.7, color: "rgba(183, 165, 255, 0.08)" }
    ],
    lilac: [
      { x: width * 0.2, y: height * 0.26, color: "rgba(127, 212, 255, 0.08)" },
      { x: width * 0.76, y: height * 0.18, color: "rgba(183, 165, 255, 0.14)" }
    ],
    night: [
      { x: width * 0.18, y: height * 0.24, color: "rgba(183, 165, 255, 0.1)" },
      { x: width * 0.72, y: height * 0.62, color: "rgba(127, 212, 255, 0.08)" }
    ]
  };

  (accents[tint] || accents.soft).forEach((glow) => {
    const radius = Math.max(width, height) * 0.22;
    const gradient = ctx.createRadialGradient(glow.x, glow.y, 0, glow.x, glow.y, radius);
    gradient.addColorStop(0, glow.color);
    gradient.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);
  });
}

function initEffects() {
  if (!fxCanvas) {
    return;
  }

  state.fx = {
    canvas: fxCanvas,
    ctx: fxCanvas.getContext("2d"),
    particles: [],
    sparkles: [],
    streamers: [],
    width: 0,
    height: 0,
    dpr: 1,
    frameId: 0
  };

  const resize = () => {
    resizeManagedCanvas(state.fx);
    state.fx.sparkles = createSparkles(18, state.fx.width, state.fx.height);
    state.fx.streamers = createStreamers(24, state.fx.width, state.fx.height);
  };

  window.addEventListener("resize", resize);
  resize();
  animateEffects();
}

function triggerConfetti() {
  if (!state.fx || prefersReducedMotion()) {
    return;
  }

  const colors = ["#ffe5f5", "#f3a4d9", "#c6bbff", "#b7a5ff", "#9bdcff"];
  const burstX = state.fx.width * 0.5;
  const burstY = state.fx.height * 0.22;

  for (let index = 0; index < 50; index += 1) {
    const speed = Math.random() * 4 + 2.2;
    const angle = (-Math.PI / 2) + (Math.random() - 0.5) * 1.1;
    state.fx.particles.push({
      x: burstX,
      y: burstY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      size: Math.random() * 5 + 3,
      gravity: Math.random() * 0.08 + 0.05,
      life: 1,
      spin: (Math.random() - 0.5) * 0.3,
      tilt: Math.random() * Math.PI * 2,
      color: colors[index % colors.length]
    });
  }

}

function animateEffects() {
  if (!state.fx) {
    return;
  }

  const { ctx, width, height, particles, sparkles, streamers } = state.fx;
  ctx.clearRect(0, 0, width, height);

  const sparkleScale = prefersReducedMotion() ? 0 : 1;
  sparkles.forEach((sparkle) => {
    sparkle.phase += sparkle.speed * 0.02 * sparkleScale;
    const alpha = 0.02 + ((Math.sin(sparkle.phase) + 1) * 0.04);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = sparkle.color;
    ctx.beginPath();
    ctx.arc(sparkle.x, sparkle.y, sparkle.radius, 0, Math.PI * 2);
    ctx.fill();
  });

  const streamerScale = prefersReducedMotion() ? 0.3 : 1;
  streamers.forEach((streamer) => {
    streamer.y += streamer.speedY * streamerScale;
    streamer.x += Math.sin(streamer.phase) * streamer.drift * streamerScale;
    streamer.phase += streamer.phaseSpeed * streamerScale;

    if (streamer.y > height + 18) {
      resetStreamer(streamer, width, height);
    }

    ctx.save();
    ctx.globalAlpha = streamer.alpha;
    ctx.translate(streamer.x, streamer.y);
    ctx.rotate(Math.sin(streamer.phase) * 0.8);
    ctx.fillStyle = streamer.color;
    ctx.fillRect(-streamer.width / 2, -streamer.height / 2, streamer.width, streamer.height);
    ctx.restore();
  });

  const remaining = [];
  particles.forEach((particle) => {
    particle.x += particle.vx;
    particle.y += particle.vy;
    particle.vy += particle.gravity;
    particle.life -= 0.018;
    particle.tilt += particle.spin;

    if (particle.life <= 0 || particle.y > height + 20) {
      return;
    }

    remaining.push(particle);
    ctx.save();
    ctx.globalAlpha = particle.life;
    ctx.translate(particle.x, particle.y);
    ctx.rotate(particle.tilt);
    ctx.fillStyle = particle.color;
    ctx.fillRect(-particle.size / 2, -particle.size / 2, particle.size, particle.size * 0.6);
    ctx.restore();
  });

  state.fx.particles = remaining;
  ctx.globalAlpha = 1;
  state.fx.frameId = requestAnimationFrame(animateEffects);
}

function createSparkles(count, width, height) {
  const sparkles = [];
  for (let index = 0; index < count; index += 1) {
    sparkles.push({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: Math.random() * 1.6 + 0.5,
      phase: Math.random() * Math.PI * 2,
      speed: Math.random() * 2 + 0.5,
      color: index % 3 === 0 ? "rgba(243, 164, 217, 0.9)" : "rgba(255, 255, 255, 0.9)"
    });
  }
  return sparkles;
}

function createStreamers(count, width, height) {
  const streamers = [];
  for (let index = 0; index < count; index += 1) {
    const streamer = {};
    resetStreamer(streamer, width, height, true);
    streamers.push(streamer);
  }
  return streamers;
}

function resetStreamer(streamer, width, height, initial = false) {
  const colors = [
    "rgba(255, 229, 245, 0.28)",
    "rgba(243, 164, 217, 0.24)",
    "rgba(198, 187, 255, 0.24)",
    "rgba(155, 220, 255, 0.2)"
  ];

  streamer.x = Math.random() * width;
  streamer.y = initial ? Math.random() * height : -18;
  streamer.width = Math.random() * 5 + 3;
  streamer.height = Math.random() * 12 + 8;
  streamer.speedY = Math.random() * 0.75 + 0.25;
  streamer.drift = Math.random() * 0.3 + 0.08;
  streamer.phase = Math.random() * Math.PI * 2;
  streamer.phaseSpeed = Math.random() * 0.04 + 0.01;
  streamer.alpha = Math.random() * 0.16 + 0.08;
  streamer.color = colors[Math.floor(Math.random() * colors.length)];
}

function resizeManagedCanvas(store) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const width = window.innerWidth;
  const height = window.innerHeight;

  store.width = width;
  store.height = height;
  store.dpr = dpr;
  store.canvas.width = Math.floor(width * dpr);
  store.canvas.height = Math.floor(height * dpr);
  store.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function getStageForScreen(screen) {
  switch (screen) {
    case "language":
    case "rules":
      return "welcome";
    case "question":
      return "question";
    case "yesMessage1":
    case "yesMessage2":
    case "noMessage1":
    case "noMessage2":
      return "reply";
    case "flower":
      return "crafted";
    case "realFlowerMessage":
    case "realFlowerPhoto":
      return "bloom";
    case "herBuiltMessage":
    case "herBuiltPhoto":
    case "herRealMessage":
    case "herRealPhoto":
    case "herRealAfter":
      return "portrait";
    case "specialMessage":
      return "special";
    case "constellationMessage":
    case "constellationPhoto":
    case "starsMessage1":
    case "starsMessage2":
      return "starmap";
    case "wishDrawing":
    case "wishIntro1":
    case "wishIntro2":
      return "wish";
    case "binaryMessage":
    case "binary":
      return "binary";
    default:
      return "welcome";
  }
}

function waitForVideo(video) {
  return new Promise((resolve, reject) => {
    const cleanup = () => {
      video.removeEventListener("loadedmetadata", onReady);
      video.removeEventListener("error", onError);
    };

    const onReady = () => {
      cleanup();
      video.play().then(resolve).catch(reject);
    };

    const onError = () => {
      cleanup();
      reject(new Error("Video failed to load"));
    };

    if (video.readyState >= 1) {
      onReady();
      return;
    }

    video.addEventListener("loadedmetadata", onReady, { once: true });
    video.addEventListener("error", onError, { once: true });
  });
}

function prefersReducedMotion() {
  return motionPreference.matches;
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function distance(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function textToBinary(text, bits) {
  return Array.from(text)
    .map((char) => char.codePointAt(0).toString(2).padStart(bits, "0"))
    .join(" ");
}

init();
