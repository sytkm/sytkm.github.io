imageMapResize();

document.querySelectorAll('area[data-dialog]').forEach(function(trigger) {
  var dialog = document.querySelector(trigger.dataset.dialog);

  trigger.addEventListener('click', function(event) {
    event.preventDefault();
    dialog.showModal();
  });

  dialog.addEventListener('click', function(event) {
    if (event.target !== dialog) {
      return;
    }

    var bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX >= bounds.right ||
        event.clientY < bounds.top || event.clientY >= bounds.bottom) {
      dialog.close();
    }
  });
});

var parallax = document.getElementById('parallax');
var bounds = parallax.getBoundingClientRect();
var baseX = bounds.left + window.scrollX + 180;
var baseY = bounds.top + window.scrollY + 120;
var layers = Array.from(parallax.querySelectorAll('[data-z]'), function(element) {
  var area = document.getElementById(element.className + 'area');
  var position = getComputedStyle(element);

  return {
    element: element,
    area: area,
    factor: Number(element.dataset.z) / 8000,
    baseX: parseFloat(position.left),
    baseY: parseFloat(position.top),
    coords: area ? area.coords.split(',').map(Number) : []
  };
});

function moveLayers(dx, dy) {
  layers.forEach(function(layer) {
    var x = dx * layer.factor;
    var y = dy * layer.factor;

    if (layer.area) {
      layer.area.coords = layer.coords.map(function(coord, index) {
        return Math.trunc(coord + (index % 2 === 0 ? x : y));
      }).join(',');
    }

    layer.element.style.left = layer.baseX + x + 'px';
    layer.element.style.top = layer.baseY + y + 'px';
  });
}

if (/(iPhone|iPad|Android)/.test(navigator.userAgent)) {
  window.addEventListener('devicemotion', function(event) {
    var gravity = event.accelerationIncludingGravity;
    if (!gravity || gravity.x === null || gravity.y === null) {
      return;
    }

    if (window.innerHeight > window.innerWidth) {
      moveLayers(baseX / 2 - gravity.x * 25, baseY / 2 + gravity.y * 25);
    } else {
      moveLayers(baseX / 2 + gravity.y * 25, baseY / 2 + gravity.x * 25);
    }
  });
} else {
  document.body.addEventListener('mousemove', function(event) {
    moveLayers(event.pageX - baseX, event.pageY - baseY);
  });
}
