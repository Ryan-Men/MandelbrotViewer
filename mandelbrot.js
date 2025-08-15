// Mandelbrot Explorer - Canvas 2D
(() => {
  const canvas = document.getElementById('view');
  const ctx = canvas.getContext('2d', { alpha: false });
  let width = 0, height = 0, dpr = Math.max(1, window.devicePixelRatio || 1);

  // Vista inicial
  let centerX = -0.5, centerY = 0.0, scale = 4;
  let isDragging = false, lastX = 0, lastY = 0;

  function resize() {
    width = Math.floor(window.innerWidth * dpr);
    height = Math.floor(window.innerHeight * dpr);
    canvas.width = width;
    canvas.height = height;
    canvas.width = width; canvas.height = height;
    render();
  }

  function computeMaxIterations() {
    const pxScale = scale / Math.min(width, height);
    const zoom = Math.max(1, 1 / pxScale);
    const it = Math.floor(80 + 20 * Math.log2(zoom));
    return Math.max(50, Math.min(it, 1200));
  }

  function render() {
    if (!width || !height) return;
    const img = ctx.createImageData(width, height);
    const data = img.data;
    const spp = scale / Math.min(width, height);
    const maxIter = computeMaxIterations();

    let p = 0;
    for (let y = 0; y < height; y++) {
      const cy = centerY + (y - height / 2) * spp;
      for (let x = 0; x < width; x++) {
        const cx = centerX + (x - width / 2) * spp;
        let zr = 0, zi = 0, zr2 = 0, zi2 = 0, iter = 0;
        while (iter < maxIter && (zr2 + zi2) <= 4.0) {
          zi = 2 * zr * zi + cy;
          zr = zr2 - zi2 + cx;
          zr2 = zr * zr;
          zi2 = zi * zi;
          iter++;
        }
        let r=0,g=0,b=0;
        if (iter !== maxIter) {
          const mu = iter - Math.log2(Math.log2(Math.sqrt(zr2 + zi2))) + 4.0;
          const t = mu / maxIter;
          const h = 360 * (t * 0.95), s = 100, l = 50;
          [r,g,b] = hslToRgb(h, s, l);
        }
        data[p++] = r; data[p++] = g; data[p++] = b; data[p++] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function hslToRgb(h, s, l){
    s/=100; l/=100;
    const c=(1-Math.abs(2*l-1))*s, hp=h/60, x=c*(1-Math.abs((hp%2)-1));
    let r=0,g=0,b=0;
    if (0<=hp&&hp<1){r=c;g=x;b=0}
    else if (1<=hp&&hp<2){r=x;g=c;b=0}
    else if (2<=hp&&hp<3){r=0;g=c;b=x}
    else if (3<=hp&&hp<4){r=0;g=x;b=c}
    else if (4<=hp&&hp<5){r=x;g=0;b=c}
    else if (5<=hp&&hp<6){r=c;g=0;b=x}
    const m=l-c/2;
    return [Math.round((r+m)*255), Math.round((g+m)*255), Math.round((b+m)*255)];
  }

  // Interacción
  canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    const rect = canvas.getBoundingClientRect();
    const mx = (e.clientX - rect.left) * dpr;
    const my = (e.clientY - rect.top) * dpr;
    const spp = scale / Math.min(width, height);
    const wx = centerX + (mx - width/2) * spp;
    const wy = centerY + (my - height/2) * spp;
    const zoom = Math.exp(-e.deltaY * 0.0015);
    scale *= 1/zoom;
    const nspp = scale / Math.min(width, height);
    centerX = wx - (mx - width/2) * nspp;
    centerY = wy - (my - height/2) * nspp;
    render();
  }, { passive:false });

  canvas.addEventListener('mousedown', (e)=>{
    isDragging = true; lastX = e.clientX; lastY = e.clientY;
  });
  window.addEventListener('mouseup', ()=> isDragging = false);
  window.addEventListener('mousemove', (e)=>{
    if (!isDragging) return;
    const dx = (e.clientX - lastX) * dpr;
    const dy = (e.clientY - lastY) * dpr;
    lastX = e.clientX; lastY = e.clientY;
    const spp = scale / Math.min(width, height);
    centerX -= dx * spp; centerY -= dy * spp;
    render();
  });

  window.addEventListener('keydown', (e)=>{
    if (e.key.toLowerCase() === 'd'){
      centerX = -0.5; centerY = 0.0; scale = 4; render();
    }
  });

  window.addEventListener('resize', resize);
  resize();
})();
