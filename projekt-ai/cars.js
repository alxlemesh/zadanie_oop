const WIDTH = 900;
const HEIGHT = 600;
const ROAD_RADIUS = 20;
const CARS = 100;
const PARENTS = 10;
const MUTATION = 0.15;
const RAYS = [-60, -30, 0, 30, 60];
const RAY_LENGTH = 120;
const INPUTS = RAYS.length + 1;
const HIDDEN = 6;
const MAX_SPEED = 4;
const CELL = 20;
const PATIENCE = 120;
const TURBO = 10;

const canvas = document.getElementById("track");
const ctx = canvas.getContext("2d");
const brainCanvas = document.getElementById("brain");
const brainCtx = brainCanvas.getContext("2d");

const road = new Uint8Array(WIDTH * HEIGHT);
const roadImage = ctx.createImageData(WIDTH, HEIGHT);
let start = { x: 0, y: 0, angle: 0 };

let cars = [];
let generation = 1;
let record = 0;
let frozen = false;
let turbo = false;

class Brain {
  constructor(layers) {
    this.layers = layers || [
      randomLayer(INPUTS, HIDDEN),
      randomLayer(HIDDEN, 2),
    ];
    this.activations = [];
  }

  think(inputs) {
    this.activations = [inputs];
    let values = inputs;
    for (const layer of this.layers) {
      values = layer.map((neuron) => {
        let sum = neuron[neuron.length - 1];
        for (let i = 0; i < values.length; i++) {
          sum += neuron[i] * values[i];
        }
        return Math.tanh(sum);
      });
      this.activations.push(values);
    }
    return values;
  }

  copy() {
    return new Brain(
      this.layers.map((layer) => layer.map((neuron) => [...neuron])),
    );
  }

  mutate() {
    for (const layer of this.layers) {
      for (const neuron of layer) {
        for (let i = 0; i < neuron.length; i++) {
          if (Math.random() < MUTATION) {
            neuron[i] += randomWeight() * 0.5;
          }
        }
      }
    }
    return this;
  }
}

function randomWeight() {
  return Math.random() * 2 - 1;
}

function randomLayer(inputs, outputs) {
  return Array.from({ length: outputs }, () =>
    Array.from({ length: inputs + 1 }, randomWeight),
  );
}

class Car {
  constructor(brain) {
    this.brain = brain || new Brain();
    this.x = start.x;
    this.y = start.y;
    this.angle = start.angle;
    this.speed = 0;
    this.alive = true;
    this.visited = new Set();
    this.idle = 0;
    this.sensors = RAYS.map(() => RAY_LENGTH);
  }

  get score() {
    return this.visited.size;
  }

  sense() {
    this.sensors = RAYS.map((degrees) => {
      const angle = this.angle + (degrees * Math.PI) / 180;
      let distance = 0;
      while (
        distance < RAY_LENGTH &&
        isRoad(
          this.x + Math.cos(angle) * distance,
          this.y + Math.sin(angle) * distance,
        )
      ) {
        distance += 2;
      }
      return distance;
    });
  }

  update() {
    if (!this.alive) {
      return;
    }
    this.sense();
    const inputs = this.sensors.map((distance) => distance / RAY_LENGTH);
    inputs.push(this.speed / MAX_SPEED);
    const [steer, gas] = this.brain.think(inputs);

    this.angle += steer * 0.1;
    this.speed = Math.max(0, Math.min(MAX_SPEED, this.speed + gas * 0.2));
    this.x += Math.cos(this.angle) * this.speed;
    this.y += Math.sin(this.angle) * this.speed;

    const cell = Math.floor(this.x / CELL) * 1000 + Math.floor(this.y / CELL);
    if (this.visited.has(cell)) {
      this.idle++;
    } else {
      this.visited.add(cell);
      this.idle = 0;
    }

    if (!isRoad(this.x, this.y) || this.idle > PATIENCE) {
      this.alive = false;
    }
  }

  draw(isBest) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);
    if (isBest) {
      ctx.fillStyle = "#ffd23f";
    } else if (this.alive) {
      ctx.fillStyle = "rgba(90, 170, 255, 0.7)";
    } else {
      ctx.fillStyle = "rgba(255, 80, 80, 0.25)";
    }
    ctx.fillRect(-8, -4, 16, 8);
    ctx.restore();
  }

  drawSensors() {
    ctx.strokeStyle = "rgba(255, 210, 63, 0.6)";
    ctx.lineWidth = 1;
    RAYS.forEach((degrees, i) => {
      const angle = this.angle + (degrees * Math.PI) / 180;
      const endX = this.x + Math.cos(angle) * this.sensors[i];
      const endY = this.y + Math.sin(angle) * this.sensors[i];
      ctx.beginPath();
      ctx.moveTo(this.x, this.y);
      ctx.lineTo(endX, endY);
      ctx.stroke();
      ctx.fillStyle = "#ff5050";
      ctx.fillRect(endX - 2, endY - 2, 4, 4);
    });
  }
}

function isRoad(x, y) {
  x = Math.floor(x);
  y = Math.floor(y);
  return (
    x >= 0 && x < WIDTH && y >= 0 && y < HEIGHT && road[y * WIDTH + x] === 1
  );
}

function addRoadCircle(centerX, centerY) {
  for (let y = centerY - ROAD_RADIUS; y <= centerY + ROAD_RADIUS; y++) {
    for (let x = centerX - ROAD_RADIUS; x <= centerX + ROAD_RADIUS; x++) {
      if (x < 0 || x >= WIDTH || y < 0 || y >= HEIGHT) {
        continue;
      }
      const dx = x - centerX;
      const dy = y - centerY;
      if (dx * dx + dy * dy > ROAD_RADIUS * ROAD_RADIUS) {
        continue;
      }
      road[y * WIDTH + x] = 1;
    }
  }
}

function buildTrack() {
  const point = (t) => {
    //path, calculated from desmos
    const r = 1 + 0.22 * Math.sin(3 * t) + 0.1 * Math.cos(7 * t);
    return {
      x: WIDTH / 2 + 320 * r * Math.cos(t),
      y: HEIGHT / 2 + 180 * r * Math.sin(t),
    };
  };
  for (let t = 0; t < Math.PI * 2; t += 0.01) {
    const p = point(t);
    addRoadCircle(Math.round(p.x), Math.round(p.y));
  }
  const a = point(0);
  const b = point(0.01);
  start = { x: a.x, y: a.y, angle: Math.atan2(b.y - a.y, b.x - a.x) };

  for (let i = 0; i < road.length; i++) {
    roadImage.data[i * 4] = road[i] ? 72 : 30;
    roadImage.data[i * 4 + 1] = road[i] ? 72 : 82;
    roadImage.data[i * 4 + 2] = road[i] ? 80 : 38;
    roadImage.data[i * 4 + 3] = 255;
  }
}

function resetLearning() {
  cars = Array.from({ length: CARS }, () => new Car());
  generation = 1;
  record = 0;
}

function nextGeneration() {
  cars.sort((a, b) => b.score - a.score);
  record = Math.max(record, cars[0].score);
  const parents = cars.slice(0, PARENTS);
  const newCars = [new Car(parents[0].brain.copy())];
  while (newCars.length < CARS) {
    const parent = parents[Math.floor(Math.random() * PARENTS)];
    newCars.push(new Car(parent.brain.copy().mutate()));
  }
  cars = newCars;
  generation++;
}

function step() {
  for (const car of cars) {
    car.update();
  }
  if (cars.every((car) => !car.alive)) {
    nextGeneration();
  }
}

function bestCar() {
  const alive = cars.filter((car) => car.alive);
  const list = alive.length > 0 ? alive : cars;
  return list.reduce((best, car) => (car.score > best.score ? car : best));
}

function drawStart() {
  ctx.save();
  ctx.translate(start.x, start.y);
  ctx.rotate(start.angle);
  ctx.fillStyle = "white";
  ctx.fillRect(-2, -ROAD_RADIUS, 4, ROAD_RADIUS * 2);
  ctx.restore();
}

function drawBrain(brain) {
  const w = brainCanvas.width;
  const h = brainCanvas.height;
  const sizes = [INPUTS, HIDDEN, 2];
  const pos = (layer, i) => ({
    x: 20 + (layer * (w - 90)) / 2,
    y: ((i + 1) * h) / (sizes[layer] + 1),
  });
  brainCtx.clearRect(0, 0, w, h);

  brain.layers.forEach((layer, l) => {
    layer.forEach((neuron, j) => {
      for (let i = 0; i < neuron.length - 1; i++) {
        const a = pos(l, i);
        const b = pos(l + 1, j);
        brainCtx.strokeStyle =
          neuron[i] > 0 ? "rgba(0, 150, 0, 0.7)" : "rgba(200, 0, 0, 0.7)";
        brainCtx.lineWidth = Math.min(3, Math.abs(neuron[i]) * 2);
        brainCtx.beginPath();
        brainCtx.moveTo(a.x, a.y);
        brainCtx.lineTo(b.x, b.y);
        brainCtx.stroke();
      }
    });
  });

  sizes.forEach((size, l) => {
    for (let i = 0; i < size; i++) {
      const p = pos(l, i);
      const value = brain.activations[l] ? brain.activations[l][i] : 0;
      const light = Math.round(Math.max(5, Math.min(95, 50 + 50 * value)));
      brainCtx.fillStyle = `hsl(0, 0%, ${light}%)`;
      brainCtx.strokeStyle = "black";
      brainCtx.lineWidth = 1;
      brainCtx.beginPath();
      brainCtx.arc(p.x, p.y, 8, 0, Math.PI * 2);
      brainCtx.fill();
      brainCtx.stroke();
    }
  });

  brainCtx.fillStyle = "black";
  brainCtx.font = "13px serif";
  brainCtx.fillText("skręt", pos(2, 0).x + 14, pos(2, 0).y + 4);
  brainCtx.fillText("gaz", pos(2, 1).x + 14, pos(2, 1).y + 4);
}

function updateStats() {
  const best = Math.max(...cars.map((car) => car.score));
  record = Math.max(record, best);
  document.getElementById("generation").textContent = generation;
  document.getElementById("alive").textContent =
    cars.filter((car) => car.alive).length + " / " + CARS;
  document.getElementById("best").textContent = best;
  document.getElementById("record").textContent = record;
  document.getElementById("mode").textContent = frozen
    ? "pauza"
    : turbo
      ? "turbo " + TURBO + "x"
      : "normalny";
}

function draw() {
  ctx.putImageData(roadImage, 0, 0);
  drawStart();
  const best = bestCar();
  for (const car of cars) {
    if (car !== best) {
      car.draw(false);
    }
  }
  best.draw(true);
  if (best.alive) {
    best.drawSensors();
  }
  drawBrain(best.brain);
  updateStats();
}

function frame() {
  if (!frozen) {
    const steps = turbo ? TURBO : 1;
    for (let i = 0; i < steps; i++) {
      step();
    }
  }
  draw();
  requestAnimationFrame(frame);
}

window.addEventListener("keydown", (event) => {
  if (event.repeat) {
    return;
  }
  const key = event.key.toLowerCase();
  if (key === "f") frozen = !frozen;
  if (key === "t") turbo = !turbo;
  if (key === "n") nextGeneration();
  if (key === "r") resetLearning();
});

buildTrack();
resetLearning();
frame();
