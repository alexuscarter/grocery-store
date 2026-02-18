// ===============================
// SELECT ELEMENTS
// ===============================

const container = document.querySelector(".brain");
const fragmentElements = document.querySelectorAll(".fragment");
const toggleButton = document.querySelector("#toggleMode");

const fragments = [];

let activeFragment = null;
let highestZ = 1;
let mode = "chaos";

// ===============================
// UTILITIES
// ===============================

function randomBetween(min, max) {
  return Math.random() * (max - min) + min;
}

// ===============================
// INITIAL SETUP
// ===============================

window.addEventListener("load", () => {
  fragmentElements.forEach((element, index) => {
    const img = element.querySelector("img");
    if (img) img.setAttribute("draggable", "false");

    const rotation = randomBetween(-30, 30);
    const scale = randomBetween(0.8, 1.2);

    const width = element.offsetWidth * scale;
    const height = element.offsetHeight * scale;

    const x = randomBetween(0, container.clientWidth - width);
    const y = randomBetween(0, container.clientHeight - height);

    const fragmentData = {
      element,
      category: element.dataset.category,

      chaosX: x,
      chaosY: y,
      chaosRotation: rotation,
      chaosScale: scale,

      systemX: 0,
      systemY: 0,

      zIndex: index,
    };

    fragments.push(fragmentData);
    highestZ = index;
  });

  render();
  setupDragging();
});

// ===============================
// RENDER
// ===============================

function render() {
  fragments.forEach((fragment) => {
    const x = mode === "chaos" ? fragment.chaosX : fragment.systemX;
    const y = mode === "chaos" ? fragment.chaosY : fragment.systemY;
    const rotation = mode === "chaos" ? fragment.chaosRotation : 0;
    const scale = mode === "chaos" ? fragment.chaosScale : 1;

    fragment.element.style.transform = `
      translate(${x}px, ${y}px)
      rotate(${rotation}deg)
      scale(${scale})
    `;

    fragment.element.style.zIndex = fragment.zIndex;
  });
}

// ===============================
// DRAGGING
// ===============================

function setupDragging() {
  fragments.forEach((fragment) => {
    fragment.element.addEventListener("pointerdown", () => {
      if (mode !== "chaos") return; // only draggable in chaos mode

      activeFragment = fragment;

      highestZ++;
      fragment.zIndex = highestZ;

      fragment.element.classList.add("dragging");

      render();
    });
  });

  document.addEventListener("pointermove", (e) => {
    if (!activeFragment || mode !== "chaos") return;

    activeFragment.chaosX += e.movementX;
    activeFragment.chaosY += e.movementY;

    clampToBounds(activeFragment);

    render();
  });

  document.addEventListener("pointerup", () => {
    if (activeFragment) {
      activeFragment.element.classList.remove("dragging");
    }

    activeFragment = null;
  });
}

// ===============================
// SYSTEM LAYOUT (AISLES)
// ===============================

function calculateSystemLayout() {
  const aisleSpacing = 180;
  const itemSpacing = 120;
  const startX = 100;
  const startY = 100;

  const grouped = {};

  fragments.forEach((fragment) => {
    if (!grouped[fragment.category]) {
      grouped[fragment.category] = [];
    }
    grouped[fragment.category].push(fragment);
  });

  let aisleIndex = 0;

  for (let category in grouped) {
    const items = grouped[category];

    items.forEach((fragment, index) => {
      fragment.systemX = startX + index * itemSpacing;
      fragment.systemY = startY + aisleIndex * aisleSpacing;
    });

    aisleIndex++;
  }
}

// ===============================
// MODE TOGGLE
// ===============================

toggleButton.addEventListener("click", () => {
  if (mode === "chaos") {
    calculateSystemLayout();
    mode = "system";
  } else {
    mode = "chaos";
  }

  render();
});

// ===============================
// BOUNDARY CLAMPING
// ===============================

function clampToBounds(fragment) {
  const width = fragment.element.offsetWidth * fragment.chaosScale;
  const height = fragment.element.offsetHeight * fragment.chaosScale;

  const maxX = container.clientWidth - width;
  const maxY = container.clientHeight - height;

  fragment.chaosX = Math.max(0, Math.min(fragment.chaosX, maxX));
  fragment.chaosY = Math.max(0, Math.min(fragment.chaosY, maxY));
}
