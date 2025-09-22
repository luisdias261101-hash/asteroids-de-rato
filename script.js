const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

let invencivel = false;
let piscar = false;

let naveX = canvas.width / 2;
let naveY = canvas.height / 2;

let velocidadeX = 0;
let velocidadeY = 0;
const aceleracao = 0.1;
const atrito = 0.96;

let angulo = 0;
const giro = 0.08;
const velocidade = 1.5;

const keys = { ArrowUp: false, ArrowDown: false, ArrowLeft: false, ArrowRight: false };

let laminas = [];
let poderSorteado = "";

let tiros = [];
const velocidadeTiro = 7;
let pontuacao = 0;

let habilidades = { tiroDuplo: 1, escudo: 0, laminas: 0 };

window.addEventListener("gamepadconnected", (event) => {
  console.log("Controle conectado:", event.gamepad);
});
window.addEventListener("gamepaddisconnected", (event) => {
  console.log("Controle desconectado:", event.gamepad);
});

document.addEventListener("keydown", (event) => {
  if (keys.hasOwnProperty(event.key)) keys[event.key] = true;
});

// Função de disparo reutilizável
function dispararTiros() {
  const forwardDX = Math.sin(angulo) * velocidadeTiro;
  const forwardDY = -Math.cos(angulo) * velocidadeTiro;
  const spawnX = naveX + Math.sin(angulo) * 20;
  const spawnY = naveY - Math.cos(angulo) * 20;
  const nTiros = habilidades.tiroDuplo || 1;
  const offset = 10;
  const perpX = Math.cos(angulo);
  const perpY = Math.sin(angulo);

  for (let i = 0; i < nTiros; i++) {
    const desloc = (i - (nTiros - 1) / 2) * offset;
    tiros.push({
      x: spawnX + perpX * desloc,
      y: spawnY + perpY * desloc,
      dx: forwardDX,
      dy: forwardDY
    });
  }
}

document.addEventListener("keyup", (event) => {
  if (keys.hasOwnProperty(event.key)) keys[event.key] = false;
  if (event.code === "Space" || event.key === " ") {
    dispararTiros();
  }
});

let onda = 1;
let entreOndas = false;

let asteroids = [];
const qtdAsteroids = 5;
const poderesDisponiveis = ["tiroDuplo", "escudo", "lamina"];

// Nomes das habilidades
const nomesHabilidades = {
  tiroDuplo: "Mais um canhão",
  escudo: "Escudo protetor",
  lamina: "Lâmina giratória"
};

// Variáveis para lidar com gamepad edge-detection e confirmação
let botaoTiroAnterior = false;      // mantém estado do botão de tiro entre frames
let botaoConfirmAnterior = false;   // mantém estado de confirmação de poder
let escolherPoderConfirm = null;    // função preenchida quando entreOndas=true

// === FUNÇÕES DO JOGO ===

function atualizarPosicao() {
  if (keys.ArrowLeft) angulo -= giro;
  if (keys.ArrowRight) angulo += giro;
  if (keys.ArrowUp) {
    velocidadeX += Math.sin(angulo) * velocidade;
    velocidadeY -= Math.cos(angulo) * velocidade;
  }

  velocidadeX *= atrito;
  velocidadeY *= atrito;

  naveX += velocidadeX;
  naveY += velocidadeY;

  if (naveX < 0) naveX = canvas.width;
  if (naveX > canvas.width) naveX = 0;
  if (naveY < 0) naveY = canvas.height;
  if (naveY > canvas.height) naveY = 0;
}

function atualizarTiros() {
  for (let i = tiros.length - 1; i >= 0; i--) {
    let t = tiros[i];
    t.x += t.dx;
    t.y += t.dy;
    if (t.x < 0 || t.x > canvas.width || t.y < 0 || t.y > canvas.height) tiros.splice(i, 1);
  }
}

function desenharTiros() {
  ctx.fillStyle = "red";
  for (let t of tiros) {
    ctx.beginPath();
    ctx.arc(t.x, t.y, 3, 0, Math.PI * 2);
    ctx.fill();
  }
}

function criarAsteroids(qtd = qtdAsteroids) {
  for (let i = 0; i < qtd; i++) {
    let raio = Math.random() * 30 + 15;
    let x, y, distancia;
    do {
      x = Math.random() * canvas.width;
      y = Math.random() * canvas.height;
      distancia = Math.hypot(x - naveX, y - naveY);
    } while (distancia < 150);
    let vel = Math.random() * 2 + 1;
    let ang = Math.random() * Math.PI * 2;
    asteroids.push({ x, y, dx: Math.cos(ang) * vel, dy: Math.sin(ang) * vel, raio });
  }
}

function atualizarAsteroids() {
  for (let a of asteroids) {
    a.x += a.dx;
    a.y += a.dy;
    if (a.x < 0) a.x = canvas.width;
    if (a.x > canvas.width) a.x = 0;
    if (a.y < 0) a.y = canvas.height;
    if (a.y > canvas.height) a.y = 0;
  }
}

function desenharAsteroids() {
  ctx.fillStyle = "gray";
  for (let a of asteroids) {
    ctx.beginPath();
    ctx.arc(a.x, a.y, a.raio, 0, Math.PI * 2);
    ctx.fill();
  }
}

function checarColisao() {
  if (invencivel) return;
  const raioNave = 20;
  for (let a of asteroids) {
    let d = Math.hypot(a.x - naveX, a.y - naveY);
    if (d < a.raio + raioNave) {
      if (habilidades.escudo > 0) {
        habilidades.escudo--;
        invencivel = true;
        setTimeout(() => invencivel = false, 1000);
        return;
      }
      resetarJogo();
      break;
    }
  }
}

function resetarJogo() {
  naveX = canvas.width / 2;
  naveY = canvas.height / 2;
  velocidadeX = 0;
  velocidadeY = 0;
  angulo = 0;
  pontuacao = 0;
  habilidades = { tiroDuplo: 1, escudo: 0, laminas: 0 };
  laminas = [];
  onda = 1;
  entreOndas = false;
  invencivel = true;
  let tempoPiscar = 2000;
  let intervaloPiscar = setInterval(() => piscar = !piscar, 200);
  setTimeout(() => { clearInterval(intervaloPiscar); piscar = false; invencivel = false; }, tempoPiscar);
  asteroids = [];
  criarAsteroids();
}

function checarTirosAsteroids() {
  for (let i = tiros.length - 1; i >= 0; i--) {
    let t = tiros[i];
    let acertou = false;
    for (let j = asteroids.length - 1; j >= 0; j--) {
      let a = asteroids[j];
      if (Math.hypot(a.x - t.x, a.y - t.y) < a.raio) {
        tiros.splice(i, 1);
        pontuacao += a.raio > 30 ? 10 : a.raio > 20 ? 20 : 30;
        if (a.raio > 20) {
          let novoRaio = a.raio / 2;
          for (let k = 0; k < 2; k++) {
            let ang = Math.random() * Math.PI * 2;
            let vel = Math.random() * 2 + 1;
            asteroids.push({ x: a.x, y: a.y, dx: Math.cos(ang) * vel, dy: Math.sin(ang) * vel, raio: novoRaio });
          }
        }
        asteroids.splice(j, 1);
        acertou = true;
        break;
      }
    }
    if (acertou) continue;
  }
}

function atualizarLaminas() {
  laminas = [];
  for (let i = 0; i < habilidades.laminas; i++) {
    const ang = Date.now() / 500 + i * (2 * Math.PI / habilidades.laminas);
    const raio = 40;
    laminas.push({ x: naveX + Math.cos(ang) * raio, y: naveY + Math.sin(ang) * raio });
  }
}

function desenharLaminas() {
  ctx.fillStyle = "cyan";
  for (let l of laminas) {
    ctx.beginPath();
    ctx.arc(l.x, l.y, 8, 0, Math.PI * 2);
    ctx.fill();
  }
}

function checarLaminasAsteroids() {
  for (let l of laminas) {
    for (let j = asteroids.length - 1; j >= 0; j--) {
      let a = asteroids[j];
      if (Math.hypot(a.x - l.x, a.y - l.y) < a.raio) {
        asteroids.splice(j, 1);
        pontuacao += 20;
      }
    }
  }
}

// === ESCOLHA DE PODER ===
function mostrarEscolherPoder() {
  entreOndas = true;
  let listaPoderes = [...poderesDisponiveis];
  if (habilidades.tiroDuplo >= 8) listaPoderes = listaPoderes.filter(p => p !== "tiroDuplo");
  poderSorteado = listaPoderes[Math.floor(Math.random() * listaPoderes.length)];

  // define função global que será chamada tanto por teclado quanto joystick
  escolherPoderConfirm = () => {
    if (poderSorteado === "tiroDuplo" && habilidades.tiroDuplo < 8) {
      // dobrar número de canhões: 1 -> 2 -> 4 -> 8
      habilidades.tiroDuplo = Math.min(8, habilidades.tiroDuplo * 2);
    }
    if (poderSorteado === "escudo") habilidades.escudo += 1;
    if (poderSorteado === "lamina") habilidades.laminas += 1;

    // cleanup
    document.removeEventListener("keydown", tecladoConfirmHandler);
    escolherPoderConfirm = null;
    entreOndas = false;
    onda++;
    iniciarOnda();
  };

  // keyboard confirmation wired to the same function
  function tecladoConfirmHandler() {
    if (escolherPoderConfirm) escolherPoderConfirm();
  }
  document.addEventListener("keydown", tecladoConfirmHandler);
}

function iniciarOnda() {
  let novaQtd = qtdAsteroids + (onda - 1) * 2;
  criarAsteroids(novaQtd);
  entreOndas = false;
}

// LER GAMEPAD (sem travamento)
function lerControle() {
  const gamepads = navigator.getGamepads ? navigator.getGamepads() : [];
  const gp = gamepads[0];
  if (!gp) {
    // sem controle conectado -> nada a fazer
    botaoTiroAnterior = false;
    botaoConfirmAnterior = false;
    return;
  }

  const eixoX = gp.axes[0];
  const eixoY = gp.axes[1];
  const botaoA = gp.buttons[0].pressed;

  // mover/rotacionar
  if (eixoX < -0.2) angulo -= giro;
  if (eixoX > 0.2) angulo += giro;
  if (eixoY < -0.2) {
    velocidadeX += Math.sin(angulo) * velocidade;
    velocidadeY -= Math.cos(angulo) * velocidade;
  }

  // disparo: somente quando botão A passar de falso -> true
  const botaoTiroAtual = botaoA;
  if (botaoTiroAtual && !botaoTiroAnterior) {
    dispararTiros();
  }
  botaoTiroAnterior = botaoTiroAtual;

  // confirmação de poder (se estivermos entre ondas)
  const qualquerBotao = gp.buttons.some(b => b.pressed);
  const botaoConfirmAtual = qualquerBotao;
  if (entreOndas && botaoConfirmAtual && !botaoConfirmAnterior) {
    // chama a função que a escolha criou (se existir)
    if (typeof escolherPoderConfirm === "function") escolherPoderConfirm();
  }
  botaoConfirmAnterior = botaoConfirmAtual;
}

// === LOOP PRINCIPAL ===
function gameLoop() {
  ctx.fillStyle = "black";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // lê controle (gamepad)
  lerControle();

  // HUD
  ctx.fillStyle = "white";
  ctx.font = "30px Arial";
  ctx.fillText("Asteroids de Rato", 50, 50);
  ctx.font = "20px Arial";
  ctx.fillText("Pontuação: " + pontuacao, 50, 90);
  ctx.fillText("Onda: " + onda, 50, 120);

  if (habilidades.escudo > 0) {
    ctx.fillStyle = "blue";
    ctx.beginPath();
    ctx.arc(50, 160, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "white";
    ctx.font = "16px Arial";
    ctx.fillText("x " + habilidades.escudo, 70, 165);
  }

  // Entre ondas: mostrar tela de escolha
  if (entreOndas) {
    ctx.fillStyle = "yellow";
    ctx.font = "40px Arial";
    ctx.fillText("Você venceu a onda " + (onda - 1), canvas.width / 2 - 200, canvas.height / 2 - 50);
    ctx.fillText("Pressione qualquer tecla / botão para escolher seu poder", canvas.width / 2 - 350, canvas.height / 2);
    ctx.fillText("Poder disponível: " + (nomesHabilidades[poderSorteado] || poderSorteado), canvas.width / 2 - 100, canvas.height / 2 + 50);
    requestAnimationFrame(gameLoop);
    return;
  }

  atualizarPosicao();
  atualizarTiros();
  checarTirosAsteroids();
  atualizarAsteroids();
  atualizarLaminas();
  checarLaminasAsteroids();

  // Desenhos
  if (!piscar) {
    ctx.save();
    ctx.translate(naveX, naveY);
    ctx.rotate(angulo);
    ctx.fillStyle = "white";
    ctx.beginPath();
    ctx.moveTo(0, -20);
    ctx.lineTo(-15, 15);
    ctx.lineTo(15, 15);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  desenharTiros();
  desenharAsteroids();
  desenharLaminas();

  checarColisao();

  // Fim da onda
  if (asteroids.length === 0 && !entreOndas) mostrarEscolherPoder();

  requestAnimationFrame(gameLoop);
}

// === INICIAR ===
criarAsteroids();
gameLoop();


