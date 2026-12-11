(() => {
  const land = document.querySelector('#landscape').getContext('2d');
  let seed = 241;

  function random(max) {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return Math.floor(seed / 4294967296 * max);
  }

  function rect(context, color, x, y, width, height) {
    context.fillStyle = color;
    context.fillRect(x, y, width, height);
  }

  const catMotion = window.matchMedia('(prefers-reduced-motion: no-preference)');

  function animateCatBlink(context, eyes, fur, period, pet) {
    function drawEyes(closed) {
      for (const [x, y, width, height] of eyes) {
        rect(context, closed ? fur : '#96f1bd', x, y, width, height);
        if (closed) rect(context, '#747186', x, y + height - 1, width, 1);
      }
    }

    let interval;
    let reopen;
    let petBlink;
    let petting = false;
    function syncMotion() {
      window.clearInterval(interval);
      window.clearTimeout(reopen);
      drawEyes(petting);
      if (catMotion.matches) {
        interval = window.setInterval(() => {
          if (petting) return;
          drawEyes(true);
          reopen = window.setTimeout(() => drawEyes(false), 145);
        }, period);
      }
    }

    syncMotion();
    catMotion.addEventListener('change', syncMotion);
    pet?.addEventListener('click', () => {
      clearTimeout(reopen);
      clearTimeout(petBlink);
      petting = true;
      drawEyes(true);
      petBlink = setTimeout(() => {
        petting = false;
        drawEyes(false);
      }, 820);
    });
  }

  function sparkle(context, x, y, color) {
    rect(context, color, x - 2, y, 5, 1);
    rect(context, color, x, y - 2, 1, 5);
  }

  function ridge(context, color, points, bottom) {
    for (let i = 1; i < points.length; i++) {
      const [left, peak] = points[i - 1];
      const [right, end] = points[i];
      for (let x = left; x < right; x++) {
        const y = Math.round((peak + (end - peak) * (x - left) / (right - left)) / 2) * 2;
        rect(context, color, x, y, 1, bottom - y);
      }
    }
  }

  function pine(x, ground, height, shade, highlight) {
    rect(land, shade, x - 1, ground - height + 1, 3, height - 1);
    for (let y = 0; y < height - 3; y++) {
      const width = 1 + Math.floor(y / 3) - Math.floor(y % 8 / 4);
      rect(land, shade, x - width, ground - height + y, width * 2 + 1, 1);
      if (y % 8 === 3) rect(land, highlight, x - width, ground - height + y, width + 1, 1);
    }
  }

  function person(context, x, y, scale, wave = 0) {
    const palette = {
      o: '#141526', h: '#382c43', H: '#59435b', s: '#ffd0a5', S: '#d99b8a',
      g: '#292b32', G: '#17181d', w: '#535762', b: '#252832', B: '#171920',
    };
    const rows = [
      '....oooo......', '..ooHHHHooo...', '.oHHHHHHhhho..', '.oHhhhHHHhho..',
      '..ohhhsshhSo..', '..ohsosossSo..', '...ossssssSoo.', '....oSSSSo....',
      '...ogggggGoo..', '..ogswwggGob..', '..oSgggggGoB..', '...oGGGGGoo...',
      '....obbBbo....', '....obooBo....', '...ooBoBoo....', '...ooooooo....',
    ];
    rows.forEach((row, dy) => [...row].forEach((pixel, dx) => {
      if (wave && dx >= 11 && dy >= 8 && dy <= 11) return;
      if (pixel in palette) rect(context, palette[pixel], x + dx * scale, y + dy * scale, scale, scale);
    }));
    if (wave) {
      const arm = wave === 1
        ? [[10, 8, 4, 3, 'o'], [11, 8, 2, 2, 'g'], [12, 6, 3, 3, 'o'], [13, 5, 2, 3, 's']]
        : [[10, 8, 5, 3, 'o'], [11, 8, 3, 2, 'g'], [14, 7, 3, 3, 'o'], [15, 6, 2, 3, 's']];
      for (const [dx, dy, width, height, pixel] of arm) {
        rect(context, palette[pixel], x + dx * scale, y + dy * scale, width * scale, height * scale);
      }
    }
  }

  const sky = ['#19182e', '#1d1b37', '#231f40', '#2b234a', '#332852', '#3b2e59', '#44345f', '#4a3967', '#503e6d', '#594673'];
  sky.forEach((color, i) => rect(land, color, 0, i * 12, 400, 12));
  for (let i = 0; i < 210; i++) {
    const x = random(400);
    const y = random(112);
    rect(land, ['#6e6093', '#9a84b7', '#dbc9f4', '#4e456e'][random(4)], x, y, 1, 1);
  }
  [[201, 23], [228, 47], [259, 9], [288, 57], [350, 19], [370, 48], [386, 11]].forEach(([x, y]) => sparkle(land, x, y, '#c7b5e9'));

  // Stair-step moon and cloud edges keep the scene on the pixel grid.
  for (let y = -16; y <= 16; y++) {
    for (let x = -16; x <= 16; x++) {
      if (x * x + y * y > 256) continue;
      rect(land, y > 7 ? '#e4b0ce' : '#ffe1ce', x + 319, y + 38, 1, 1);
    }
  }
  rect(land, '#edc4ce', 309, 29, 7, 2);
  rect(land, '#edc4ce', 307, 31, 5, 3);
  rect(land, '#edc4ce', 322, 40, 8, 3);
  rect(land, '#edc4ce', 324, 43, 5, 2);
  for (const [x, y, width] of [[188, 65, 42], [248, 62, 35], [297, 52, 50], [344, 78, 46], [211, 84, 22]]) {
    rect(land, '#5e4a78', x + 7, y - 2, width - 18, 2);
    rect(land, '#69527f', x, y, width, 2);
    rect(land, '#735786', x + 11, y + 2, width - 5, 1);
  }
  ridge(land, '#554172', [[0, 122], [155, 116], [218, 89], [240, 98], [270, 68], [289, 86], [311, 75], [346, 103], [369, 78], [400, 98]], 152);
  ridge(land, '#423762', [[0, 131], [143, 123], [194, 106], [225, 117], [254, 97], [275, 107], [307, 85], [337, 108], [363, 94], [400, 112]], 154);
  ridge(land, '#2c304e', [[0, 132], [152, 137], [196, 116], [234, 131], [274, 112], [301, 127], [340, 115], [371, 123], [400, 106]], 163);

  rect(land, '#334259', 173, 138, 227, 43);
  for (let i = 0; i < 120; i++) {
    rect(land, ['#3b5061', '#52607b', '#625b7c'][random(3)], 173 + random(220), 139 + random(42), 2 + random(13), 1);
  }
  for (let x = 311; x < 362; x += 3) rect(land, '#b7889a', x, 143 + random(15), 3 + random(8), 1);
  ridge(land, '#223342', [[0, 150], [124, 150], [176, 135], [211, 137], [240, 149], [266, 149], [284, 160], [305, 162], [327, 148], [359, 142], [376, 134], [400, 137]], 188);
  for (let i = 0; i < 21; i++) {
    const x = i < 12 ? 148 + i * 6 : 350 + (i - 12) * 6;
    pine(x, i < 12 ? 146 + random(10) : 146 + random(7), 10 + random(17), '#202f43', '#374358');
  }
  ridge(land, '#1b3338', [[0, 166], [146, 168], [201, 160], [245, 163], [272, 173], [302, 173], [330, 164], [363, 159], [400, 158]], 188);
  ridge(land, '#26464a', [[0, 182], [146, 178], [201, 176], [246, 173], [267, 179], [298, 183], [335, 172], [364, 175], [400, 167]], 188);
  for (let i = 0; i < 240; i++) {
    rect(land, ['#315153', '#39605d', '#28434a', '#527267'][random(4)], 130 + random(270), 175 + random(13), 1 + random(5), 1);
  }

  for (const [x, ground, size] of [[203, 173, 42], [223, 181, 27], [373, 169, 42], [391, 182, 50], [357, 178, 27], [238, 174, 20]]) {
    pine(x, ground, size, '#142b32', '#335554');
  }
  rect(land, '#302839', 326, 149, 24, 15);
  rect(land, '#604252', 328, 151, 20, 12);
  rect(land, '#362c45', 344, 138, 4, 8);
  for (let y = 0; y < 9; y++) rect(land, y % 2 ? '#645071' : '#846586', 337 - y - 4, 142 + y, 8 + y * 2, 1);
  rect(land, '#352a41', 324, 151, 28, 2);
  rect(land, '#ffe0a2', 330, 154, 4, 5);
  rect(land, '#ffb987', 331, 155, 2, 3);
  rect(land, '#3a2d42', 339, 155, 5, 9);
  rect(land, '#c18c72', 342, 159, 1, 1);
  rect(land, '#816c6d', 338, 164, 9, 1);

  rect(land, '#17272d', 280, 181, 26, 3);
  const heroCanvas = document.querySelector('#landscape-character');
  const hero = heroCanvas.getContext('2d');
  function drawHero(wave = 0) {
    hero.clearRect(0, 0, heroCanvas.width, heroCanvas.height);
    person(hero, 279, 150, 2, wave);
  }
  drawHero();
  const greeting = document.querySelector('.hero-greeting');
  if (greeting) {
    let waveTimer;
    let greetingTimer;
    function greet() {
      clearInterval(waveTimer);
      clearTimeout(greetingTimer);
      greeting.classList.add('is-waving');
      let wave = 1;
      drawHero(catMotion.matches ? wave : 0);
      if (catMotion.matches) {
        waveTimer = setInterval(() => {
          wave = wave === 1 ? 2 : 1;
          drawHero(wave);
        }, 210);
      }
      greetingTimer = setTimeout(() => {
        clearInterval(waveTimer);
        drawHero();
        greeting.classList.remove('is-waving');
      }, 1700);
    }
    greeting.addEventListener('click', greet);
    catMotion.addEventListener('change', () => {
      if (!catMotion.matches) {
        clearInterval(waveTimer);
        drawHero();
      }
    });
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      const title = document.querySelector('#site-start');
      if (title.open) {
        title.addEventListener('close', () => {
          const bounds = heroCanvas.getBoundingClientRect();
          if (bounds.bottom > 0 && bounds.top < window.innerHeight) greet();
        }, { once: true });
      } else {
        greet();
      }
      observer.disconnect();
    }, { threshold: 0.35 });
    observer.observe(heroCanvas);
  }
  const cat = [
    [305, 180, 22, 2, '#17272d'],
    [320, 173, 5, 6, '#151522'], [323, 166, 3, 10, '#151522'], [321, 165, 4, 3, '#151522'],
    [324, 167, 1, 7, '#404252'],
    [309, 172, 13, 8, '#151522'], [311, 173, 10, 5, '#242532'],
    [310, 178, 4, 3, '#151522'], [317, 178, 4, 3, '#151522'],
    [305, 166, 11, 9, '#151522'], [305, 163, 2, 5, '#151522'], [314, 163, 2, 5, '#151522'],
    [306, 165, 2, 3, '#404252'], [313, 165, 2, 3, '#404252'],
    [306, 168, 9, 5, '#242532'], [307, 167, 7, 1, '#404252'],
    [310, 172, 1, 1, '#ba8a94'],
  ];
  for (const [x, y, width, height, color] of cat) rect(land, color, x, y, width, height);
  [[244, 155], [256, 174], [306, 169], [313, 157], [348, 171], [366, 163], [246, 182], [326, 181]].forEach(([x, y], i) => {
    if (i % 3) rect(land, '#a6da95', x, y, 1, 1);
    else sparkle(land, x, y, '#a6da95');
  });
  animateCatBlink(land, [[307, 170, 2, 2], [312, 170, 2, 2]], '#242532', 4700, document.querySelector('.companion-cat'));

  const peekingCat = document.querySelector('#peeking-cat').getContext('2d');
  const peek = [
    [4, 7, 5, 10, '#68647e'], [23, 7, 5, 10, '#68647e'],
    [4, 4, 3, 5, '#68647e'], [25, 4, 3, 5, '#68647e'],
    [6, 6, 2, 6, '#1a1a27'], [24, 6, 2, 6, '#1a1a27'],
    [7, 9, 18, 3, '#68647e'], [4, 11, 24, 9, '#68647e'],
    [6, 11, 20, 9, '#222333'], [7, 12, 4, 2, '#424357'],
    [15, 17, 2, 1, '#d79ba5'],
    [2, 20, 8, 4, '#151522'], [22, 20, 8, 4, '#151522'],
    [3, 20, 6, 2, '#454457'], [23, 20, 6, 2, '#454457'],
  ];
  for (const [x, y, width, height, color] of peek) rect(peekingCat, color, x, y, width, height);
  animateCatBlink(peekingCat, [[8, 14, 4, 2], [20, 14, 4, 2]], '#222333', 3400);

  const avatar = document.querySelector('#avatar').getContext('2d');
  rect(avatar, '#24223c', 0, 0, 48, 48);
  rect(avatar, '#302c4a', 4, 4, 40, 40);
  sparkle(avatar, 8, 12, '#ae96d2');
  sparkle(avatar, 39, 19, '#8bd4ba');
  person(avatar, 10, 8, 2);

  const titleScene = document.querySelector('#title-scene').getContext('2d');
  const titleSky = ['#243456', '#284a69', '#2f6880', '#3b8b8e', '#65a69a', '#9cbe9b'];
  titleSky.forEach((color, index) => rect(titleScene, color, 0, index * 18, 256, 18));
  for (let i = 0; i < 58; i++) {
    rect(titleScene, '#c0d9b8', random(256), random(79), 1, 1);
  }
  for (const [x, y, width] of [[19, 29, 36], [107, 20, 32], [164, 26, 39], [213, 44, 34], [38, 53, 56]]) {
    rect(titleScene, '#8ebaab', x, y, width, 2);
    rect(titleScene, '#9dc4b1', x + 6, y - 2, width - 18, 2);
  }
  ridge(titleScene, '#4c507c', [[0, 87], [30, 68], [63, 86], [103, 59], [128, 79], [163, 56], [197, 84], [224, 65], [256, 81]], 112);
  ridge(titleScene, '#343e66', [[0, 97], [39, 83], [78, 94], [113, 73], [150, 93], [183, 81], [220, 95], [256, 81]], 112);
  ridge(titleScene, '#202a48', [[0, 104], [60, 97], [101, 101], [154, 93], [197, 99], [229, 95], [256, 102]], 112);
  for (let i = 0; i < 40; i++) {
    rect(titleScene, i % 3 ? '#566c79' : '#f2c888', random(256), 96 + random(15), 1 + random(3), 1);
  }
  [[157, 43], [218, 22], [236, 57], [247, 74], [156, 80]].forEach(([x, y]) => sparkle(titleScene, x, y, '#ffe2a4'));

  // The cup mascot sits on the ridge beside the title.
  rect(titleScene, '#151b32', 170, 101, 70, 4);
  rect(titleScene, '#577a78', 179, 99, 53, 2);
  const mascot = document.querySelector('#title-mascot').getContext('2d');
  const cup = [
    [183, 61, 37, 36, '#292039'], [187, 95, 29, 5, '#292039'],
    [220, 68, 13, 20, '#292039'], [220, 71, 10, 14, '#ce7952'],
    [220, 74, 7, 7, '#343e66'], [220, 81, 7, 4, '#8a4f58'],
    [186, 66, 31, 25, '#e49963'], [188, 91, 27, 5, '#b66657'],
    [188, 68, 5, 19, '#f4b476'], [213, 67, 4, 24, '#be6e5b'],
    [181, 61, 41, 6, '#292039'], [184, 60, 35, 4, '#ffce8b'],
    [186, 52, 30, 8, '#f4b476'], [191, 48, 20, 5, '#ffda9b'],
    [195, 44, 13, 5, '#ffe5b0'], [198, 41, 8, 4, '#fff0c4'],
    [185, 55, 5, 5, '#a45354'], [213, 55, 5, 5, '#a45354'],
    [192, 75, 4, 6, '#292039'], [206, 75, 4, 6, '#292039'],
    [192, 75, 1, 2, '#fff0c4'], [206, 75, 1, 2, '#fff0c4'],
    [198, 83, 6, 2, '#804254'], [190, 84, 4, 2, '#f4aa86'], [209, 84, 4, 2, '#f4aa86'],
    [184, 88, 35, 4, '#4a8b80'], [184, 88, 35, 2, '#96f1bd'],
    [213, 91, 7, 5, '#73c4a3'], [218, 93, 4, 4, '#96f1bd'],
    [191, 97, 7, 3, '#ce7952'], [206, 97, 7, 3, '#ce7952'],
    [190, 32, 2, 8, '#b9d7db'], [192, 28, 3, 5, '#b9d7db'],
    [206, 29, 2, 8, '#e4ddf0'], [208, 25, 3, 5, '#e4ddf0'],
  ];
  for (const [x, y, width, height, color] of cup) rect(mascot, color, x, y, width, height);

  window.drawProject = (canvas, illustration) => {
    const context = canvas.getContext('2d');
    const palette = {
      satellite: ['#161c37', '#292e50', '#b9a9fa'],
      mystery: ['#251e3a', '#3b3055', '#b8a3ff'],
      calculator: ['#302647', '#3d3159', '#bda2f2'],
      planner: ['#203246', '#294158', '#8ad4ef'],
      maze: ['#1c3b37', '#254b43', '#96e0ad'],
    };
    const [background, pattern, accent] = palette[illustration] || palette.calculator;
    rect(context, background, 0, 0, 136, 54);
    for (let x = 4; x < 136; x += 8) {
      for (let y = 4; y < 54; y += 8) rect(context, pattern, x, y, 1, 1);
    }
    sparkle(context, 35, 18, accent);
    sparkle(context, 103, 34, accent);
    rect(context, accent, 27, 34, 1, 1);
    rect(context, accent, 110, 15, 1, 1);

    if (illustration === 'mystery') {
      rect(context, '#191529', 54, 11, 33, 35);
      rect(context, '#65508e', 52, 8, 32, 34);
      rect(context, accent, 52, 8, 32, 2);
      rect(context, accent, 52, 8, 2, 32);
      rect(context, '#392b58', 55, 11, 26, 28);
      rect(context, '#e9dcff', 64, 15, 9, 3);
      rect(context, '#e9dcff', 61, 18, 3, 4);
      rect(context, '#e9dcff', 73, 18, 3, 6);
      rect(context, '#e9dcff', 68, 24, 5, 3);
      rect(context, '#e9dcff', 65, 27, 3, 4);
      rect(context, '#96f1bd', 65, 34, 3, 3);
      sparkle(context, 92, 14, '#96f1bd');
    } else if (illustration === 'satellite') {
      ridge(context, '#252d50', [[0, 54], [25, 45], [49, 39], [74, 36], [99, 38], [120, 43], [136, 50]], 54);
      ridge(context, '#333f67', [[0, 54], [28, 49], [53, 43], [77, 40], [101, 42], [122, 48], [136, 53]], 54);
      for (const [x, y] of [[45, 9], [84, 10], [98, 24], [32, 28], [76, 35], [60, 9]]) rect(context, '#e5ccff', x, y, 1, 1);
      rect(context, '#0e1429', 46, 20, 44, 12);
      for (const x of [47, 79]) {
        rect(context, '#8a7bd0', x, 20, 10, 10);
        rect(context, '#4b5593', x + 1, 21, 8, 8);
        for (const dx of [2, 5, 8]) rect(context, '#7c88cc', x + dx, 21, 1, 8);
        rect(context, '#9399de', x + 1, 25, 8, 1);
      }
      rect(context, '#d4d0ef', 57, 24, 22, 2);
      rect(context, '#10192e', 62, 18, 12, 15);
      rect(context, '#d4d0ef', 63, 19, 10, 12);
      rect(context, '#7980a4', 64, 28, 8, 2);
      rect(context, '#79e9b5', 65, 22, 6, 4);
      rect(context, '#b5aae7', 67, 15, 2, 4);
      rect(context, '#e4d8fb', 65, 14, 6, 1);
      rect(context, '#a8ead6', 64, 11, 8, 1);
      rect(context, '#68a4ae', 61, 7, 14, 1);
    } else if (illustration === 'planner') {
      rect(context, '#151d31', 47, 14, 45, 30);
      rect(context, accent, 44, 10, 45, 30);
      rect(context, '#24384f', 46, 16, 41, 22);
      for (let x = 47; x < 56; x += 3) rect(context, '#314966', x, 12, 1, 1);
      for (let y = 20; y < 36; y += 6) {
        rect(context, '#a0eadf', 51, y, 3, 3);
        rect(context, '#5183a4', 58, y + 1, y === 26 ? 17 : 23, 1);
      }
    } else if (illustration === 'maze') {
      rect(context, '#102e2b', 51, 13, 39, 33);
      rect(context, accent, 48, 9, 39, 33);
      rect(context, '#1c4037', 50, 11, 35, 29);
      [[55, 11, 2, 18], [62, 16, 2, 18], [64, 16, 16, 2], [70, 23, 15, 2], [76, 25, 2, 11], [54, 33, 16, 2], [70, 33, 2, 7]].forEach(shape => rect(context, '#68b791', ...shape));
      rect(context, '#ffe199', 51, 13, 3, 3);
      rect(context, '#e2f6be', 80, 34, 3, 3);
    } else {
      rect(context, '#211b35', 56, 10, 28, 37);
      rect(context, accent, 53, 7, 28, 37);
      rect(context, '#574478', 55, 9, 24, 33);
      rect(context, '#221e3a', 58, 12, 18, 9);
      rect(context, '#adf3c3', 61, 14, 12, 4);
      for (let y = 25; y < 39; y += 5) {
        for (let x = 58; x < 75; x += 6) rect(context, x === 70 ? '#f0bbd9' : accent, x, y, 4, 3);
      }
    }
  };
})();
