const scene = document.querySelector('#parallax');
const artworkWidth = Number(scene.querySelector('img').getAttribute('width'));
const dialog = document.querySelector('#profile-dialog');
const profileLink = dialog.querySelector('#profile-link');
const hotspots = scene.querySelectorAll('area');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const touchInput = matchMedia('(hover: none)');

let dialogTrigger;
if (typeof dialog.showModal === 'function') {
  for (const hotspot of hotspots) {
    hotspot.setAttribute('aria-haspopup', 'dialog');
    hotspot.addEventListener('click', (event) => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) {
        return;
      }
      event.preventDefault();
      dialogTrigger = hotspot;
      profileLink.setAttribute('href', hotspot.getAttribute('href'));
      profileLink.textContent = hotspot.dataset.linkLabel;
      dialog.setAttribute('aria-label', hotspot.alt);
      dialog.showModal();
    });
  }

  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) {
      dialog.close();
    }
  });

  dialog.addEventListener('close', () => {
    dialogTrigger?.focus();
  });
}

const layers = [...scene.querySelectorAll('[data-z]')].map((element) => {
  const hotspot = document.getElementById(`${element.classList[0]}area`);
  return {
    element,
    factor: Number(element.dataset.z) / 8000,
    hotspot,
    coordinates: hotspot?.coords.split(',').map(Number),
  };
});

let sceneScale = 1;
let motionX = 0;
let motionY = 0;

function moveLayers(dx, dy) {
  motionX = dx;
  motionY = dy;
  for (const { element, factor, hotspot, coordinates } of layers) {
    const x = dx * factor * sceneScale;
    const y = dy * factor * sceneScale;
    element.style.transform = `translate(${x}px, ${y}px)`;
    if (hotspot) {
      // Image maps use coordinates in the rendered image's CSS pixels.
      hotspot.coords = coordinates
        .map((value, index) => Math.round(value * sceneScale + (index % 2 === 0 ? x : y)))
        .join(',');
    }
  }
}

function resizeScene() {
  sceneScale = scene.getBoundingClientRect().width / artworkWidth;
  moveLayers(motionX, motionY);
}

resizeScene();
new ResizeObserver(resizeScene).observe(scene);

document.addEventListener('pointermove', (event) => {
  if (event.pointerType !== 'mouse' || reducedMotion.matches || dialog.open || !sceneScale) {
    return;
  }

  const { left, top, width, height } = scene.getBoundingClientRect();
  moveLayers(
    (event.clientX - left - width / 2) / sceneScale,
    (event.clientY - top - height / 2) / sceneScale,
  );
});

window.addEventListener('devicemotion', (event) => {
  if (!touchInput.matches || reducedMotion.matches || dialog.open) {
    return;
  }

  const acceleration = event.accelerationIncludingGravity;
  if (!Number.isFinite(acceleration?.x) || !Number.isFinite(acceleration?.y)) {
    return;
  }

  if (window.innerHeight > window.innerWidth) {
    moveLayers(-acceleration.x * 25, acceleration.y * 25);
  } else {
    moveLayers(acceleration.y * 25, acceleration.x * 25);
  }
});

reducedMotion.addEventListener('change', () => {
  if (reducedMotion.matches) {
    moveLayers(0, 0);
  }
});
