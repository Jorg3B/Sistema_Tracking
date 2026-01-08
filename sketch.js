let video;
let handPose;
let hands = [];
let particles = [];

function setup() {
  createCanvas(640, 480);

  // 1. Video
  video = createCapture(VIDEO);
  video.size(width, height);
  video.hide();

  // 2. Opciones: flipped true para que ml5 nos de coordenadas "espejo"
  let options = {
    flipped: true,
  };

  // 3. Iniciar modelo
  handPose = ml5.handPose(video, options, modeloListo);
}

function modeloListo() {
  console.log("Modelo listo");
  // Iniciar detección
  handPose.detectStart(video, gotHands);
}

function gotHands(results) {
  hands = results;
}

function draw() {
  background(0);

  // --- PARTE 1: EL VIDEO (CON EFECTO ESPEJO) ---
  push();
  translate(width, 0);
  scale(-1, 1);
  // Solo invertimos la imagen de la cámara para que se sienta natural
  image(video, 0, 0, width, height);
  pop();

  // --- PARTE 2: DIBUJOS Y LÓGICA (SIN INVERTIR EL LIENZO) ---
  // Al salir del pop(), ya estamos en coordenadas normales.
  // Como ml5 tiene 'flipped: true', las coordenadas X coinciden con lo que vemos en pantalla.

  if (hands.length > 0) {
    let hand = hands[0];
    let keypoints = hand.keypoints;

    if (keypoints && keypoints.length > 0) {
      // A. BARRAS LATERALES
      let wrist = keypoints[0];

      let barHeight = map(wrist.y, height, 0, 0, height);
      barHeight = constrain(barHeight, 0, height);

      fill(0, 255, 255, 150);
      noStroke();

      // Barra Derecha (Pegada al borde derecho real)
      rect(width - 40, height - barHeight, 40, barHeight);

      // Barra Izquierda (Pegada al borde izquierdo real)
      rect(0, height - barHeight, 40, barHeight);

      // B. FUEGO EN EL ÍNDICE
      let indexTip = keypoints[8];
      let indexBase = keypoints[5];

      // Comparar altura para saber si el dedo está alzado
      if (indexTip.y < indexBase.y) {
        for (let i = 0; i < 5; i++) {
          // Ahora pasamos la X directa, sin invertir nada
          particles.push(new FireParticle(indexTip.x, indexTip.y));
        }
      }
    }
  }

  // C. DIBUJAR PARTÍCULAS
  for (let i = particles.length - 1; i >= 0; i--) {
    let p = particles[i];
    p.update();
    p.show();
    if (p.finished()) {
      particles.splice(i, 1);
    }
  }
}

// --- CLASE PARTÍCULA ---
class FireParticle {
  constructor(x, y) {
    this.x = x + random(-5, 5);
    this.y = y;
    this.vx = random(-1, 1); // Velocidad X normal
    this.vy = random(-5, -2); // Hacia arriba
    this.alpha = 255;
    this.size = random(10, 25);
  }

  update() {
    this.x += this.vx; // Se mueve en la dirección natural
    this.y += this.vy;
    this.alpha -= 8;
    this.size -= 0.5;
  }

  finished() {
    return this.alpha < 0;
  }

  show() {
    noStroke();
    fill(255, random(50, 180), 0, this.alpha);
    ellipse(this.x, this.y, this.size);
  }
}
