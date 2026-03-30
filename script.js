const scaleData = [
  { pH: 1, colour: 'Red', hex: '#d73027' },
  { pH: 2, colour: 'Red-Orange', hex: '#e24a21' },
  { pH: 3, colour: 'Orange', hex: '#f36d21' },
  { pH: 4, colour: 'Yellow-Orange', hex: '#f8a81c' },
  { pH: 5, colour: 'Yellow', hex: '#f5d328' },
  { pH: 6, colour: 'Yellow-Green', hex: '#bfd641' },
  { pH: 7, colour: 'Green', hex: '#4caf50' },
  { pH: 8, colour: 'Blue-Green', hex: '#2bb8a5' },
  { pH: 9, colour: 'Cyan-Blue', hex: '#27a4d8' },
  { pH: 10, colour: 'Blue', hex: '#2f73d8' },
  { pH: 11, colour: 'Deep Blue', hex: '#3f51b5' },
  { pH: 12, colour: 'Blue-Violet', hex: '#5c4ac7' },
  { pH: 13, colour: 'Violet', hex: '#7a49c4' },
  { pH: 14, colour: 'Purple', hex: '#8a3ab9' }
];

const stations = {
  jurong: {
    name: 'Jurong West',
    startPH: 2.5,
    currentPH: 2.8,
    neutralizerStrength: (7.0 - 2.5) / 26,
    ceilingPH: 14.0,
    drops: 0,
    liquidEl: document.getElementById('liquid-jurong'),
    colourEl: document.getElementById('colour-jurong'),
    buretteEl: document.getElementById('burette-fill-jurong'),
    dropEl: document.getElementById('drop-jurong'),
    tableDropsEl: document.getElementById('green-jurong')
  },
  punggol: {
    name: 'Punggol',
    startPH: 2.5,
    currentPH: 3.5,
    neutralizerStrength: (7.0 - 2.5) / 14,
    ceilingPH: 14.0,
    drops: 0,
    liquidEl: document.getElementById('liquid-punggol'),
    colourEl: document.getElementById('colour-punggol'),
    buretteEl: document.getElementById('burette-fill-punggol'),
    dropEl: document.getElementById('drop-punggol'),
    tableDropsEl: document.getElementById('green-punggol')
  }
};

const resetBtn = document.getElementById('resetBtn');
const dropButtons = Array.from(document.querySelectorAll('.drop-btn'));

function buildScale() {
  const scale = document.getElementById('scale');
  scale.innerHTML = '';
  scaleData.forEach((item) => {
    const cell = document.createElement('div');
    cell.className = 'scale-cell';
    cell.style.background = item.hex;
    cell.innerHTML = `<span>${item.pH}</span><span>${item.colour}</span>`;
    scale.appendChild(cell);
  });
}

function getColourInfo(pH) {
  const lower = Math.floor(Math.max(1, Math.min(14, pH)));
  const upper = Math.ceil(Math.max(1, Math.min(14, pH)));

  if (lower === upper) {
    return scaleData.find((item) => item.pH === lower) || scaleData[6];
  }

  const lowItem = scaleData.find((item) => item.pH === lower) || scaleData[6];
  const highItem = scaleData.find((item) => item.pH === upper) || scaleData[6];
  const t = pH - lower;

  function lerp(a, b, amount) {
    return Math.round(a + (b - a) * amount);
  }

  function hexToRgb(hex) {
    const value = hex.replace('#', '');
    return {
      r: parseInt(value.substring(0, 2), 16),
      g: parseInt(value.substring(2, 4), 16),
      b: parseInt(value.substring(4, 6), 16)
    };
  }

  function rgbToHex(r, g, b) {
    return `#${[r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
  }

  const a = hexToRgb(lowItem.hex);
  const b = hexToRgb(highItem.hex);

  return {
    pH,
    colour: `${lowItem.colour} → ${highItem.colour}`,
    hex: rgbToHex(lerp(a.r, b.r, t), lerp(a.g, b.g, t), lerp(a.b, b.b, t))
  };
}

function displayColourName(pH) {
  if (pH < 3.0) return 'Red';
  if (pH < 3.5) return 'Orange';
  if (pH < 4.5) return 'Yellow-Orange';
  if (pH < 5.5) return 'Yellow';
  if (pH < 6.5) return 'Yellow-Green';
  if (pH < 7.5) return 'Green';
  if (pH < 8.5) return 'Blue-Green';
  if (pH < 10) return 'Blue';
  if (pH < 12) return 'Deep Blue';
  if (pH < 13) return 'Blue-Violet';
  return 'Purple';
}

function recalcPH(station) {
  const raw = station.startPH + station.drops * station.neutralizerStrength;
  station.currentPH = Math.min(station.ceilingPH, raw);
}

function renderStation(station) {
  const info = getColourInfo(station.currentPH);
  station.colourEl.textContent = displayColourName(station.currentPH);
  station.liquidEl.style.background = info.hex;
  station.liquidEl.style.height = `${72 + Math.min(station.drops, 12) * 1.1}%`;
  station.buretteEl.style.height = `${Math.max(18, 88 - station.drops * 1.5)}%`;
  station.tableDropsEl.textContent = String(station.drops);
}

function animateDrop(station) {
  station.dropEl.classList.remove('falling');
  void station.dropEl.offsetWidth;
  station.dropEl.classList.add('falling');
}

function setButtonsDisabled(disabled) {
  dropButtons.forEach((btn) => {
    btn.disabled = disabled;
    btn.style.opacity = disabled ? '0.65' : '1';
    btn.style.cursor = disabled ? 'not-allowed' : 'pointer';
  });
}

function addDrop(stationKey) {
  const station = stations[stationKey];
  if (!station) return;
  station.drops += 1;
  animateDrop(station);
  recalcPH(station);
  renderStation(station);
}

function runBurst(stationKey, burstCount) {
  setButtonsDisabled(true);
  let completed = 0;

  function step() {
    addDrop(stationKey);
    completed += 1;

    if (completed < burstCount) {
      window.setTimeout(step, 520);
    } else {
      window.setTimeout(() => setButtonsDisabled(false), 180);
    }
  }

  step();
}

function resetStations() {
  Object.values(stations).forEach((station) => {
    station.drops = 0;
    station.currentPH = station.startPH;
    renderStation(station);
  });
  setButtonsDisabled(false);
}

document.querySelectorAll('.drop-btn').forEach((button) => {
  button.addEventListener('click', () => {
    const stationKey = button.dataset.station;
    const burst = Number(button.dataset.burst || '1');

    if (burst > 1) {
      runBurst(stationKey, burst);
    } else {
      addDrop(stationKey);
    }
  });
});

resetBtn.addEventListener('click', resetStations);

buildScale();
resetStations();
