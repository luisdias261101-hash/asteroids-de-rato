const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// tamanho do canvas
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

let invencivel = false; // fica invencivel
let piscar = false; // pra piscar quando invencivel

// posição inicial da nave (centro)
let naveX = canvas.width / 2;
let naveY = canvas.height / 2;

let velocidadeX = 0;
let velocidadeY = 0;
const aceleracao = 0.1;
const atrito = 0.96;

// rotação 
let angulo = 0; // pra cima 
const giro = 0.08; // quanto giro por frame

// velocidade da nave
const velocidade = 1.5;

// objeto para guardar teclas pressionadas
const keys = {
  ArrowUp: false,
  ArrowDown: false,
  ArrowLeft: false,
  ArrowRight: false
};

let tiros = [];
const velocidadeTiro = 7;
let pontuacao = 0;

// detectar tecla pressionada
document.addEventListener("keydown", function(event) {
  if(keys.hasOwnProperty(event.key)) {
    keys[event.key] = true;
  }
});

// detectar tecla solta
document.addEventListener("keyup", function(event) {
  if(keys.hasOwnProperty(event.key)) {
    keys[event.key] = false;
  }

  if(event.key === " ") { // espaço para atirar
    tiros.push({
      x: naveX + Math.sin(angulo) * 20,
      y: naveY - Math.cos(angulo) * 20,
      dx: Math.sin(angulo) * velocidadeTiro,
      dy: -Math.cos(angulo) * velocidadeTiro
    });
  }
});

let onda = 1; // onda inicial
let entreOndas = false; // se está entre ondas
let tempoRestante = 0; // tempo restante para próxima onda

let ondaInterval = null; // 

// atualizar posição da nave
function atualizarPosicao() {
  // girar nave
  if(keys.ArrowLeft) angulo -= giro;
  if(keys.ArrowRight) angulo += giro;
// mover nave

    if(keys.ArrowUp) {

  velocidadeX += Math.sin(angulo) * velocidade;
  velocidadeY -= Math.cos(angulo) * velocidade;
    }

  // aplicar atrito
  velocidadeX *= atrito;
  velocidadeY *= atrito;

  // atualizar posição
  naveX += velocidadeX;
  naveY += velocidadeY;

  // nave entrar de um lado e sair do outro 
  if(naveX < 0) naveX = canvas.width;
  if(naveX > canvas.width) naveX = 0;
  if(naveY < 0) naveY = canvas.height;
  if(naveY > canvas.height) naveY = 0;
}

function atualizarTiros() {
  for (let i = tiros.length - 1; i >= 0; i--) {
    let tiro = tiros[i];
    tiro.x += tiro.dx;
    tiro.y += tiro.dy;
    // remover tiro se sair da tela
    if (tiro.x < 0 || tiro.x > canvas.width || tiro.y < 0 || tiro.y > canvas.height) {
      tiros.splice(i, 1);
    }
  }
}

function desenharTiros() {
  ctx.fillStyle = "red";
  for (let tiro of tiros) {
    ctx.beginPath();
    ctx.arc(tiro.x, tiro.y, 3, 0, Math.PI * 2);
    ctx.fill();
  }
}



// asteroids

let asteroids = [];
const qtdAsteroids = 5;

function criarAsteroids() {
  for(let i = 0; i < qtdAsteroids; i++) {
    let raio = Math.random() * 30 + 15; // raio entre 15 e 45
    let x, y;
    // garantir que não nasça muito perto da nave
    do {
      x = Math.random() * canvas.width;
      y = Math.random() * canvas.height;
      let dx = x - naveX;
      let dy = y - naveY;
      distancia = Math.sqrt(dx * dx + dy * dy);
    } while (distancia < 150); // distância mínima de 150px da nave

    let velocidade = Math.random() * 2 + 1; // entre 1 e 3
    let ang = Math.random() * Math.PI * 2; // direção aleatória
    let dx = Math.cos(ang) * velocidade;
    let dy = Math.sin(ang) * velocidade;
  
    asteroids.push({x, y, dx, dy, raio});
  }
}

function desenharAsteroids() {
  ctx.fillStyle = "gray";
  for (let ast of asteroids) {
    ctx.beginPath();
    ctx.arc(ast.x, ast.y, ast.raio, 0, Math.PI * 2);
    ctx.fill();
  }
}

function atualizarAsteroids() {
  for (let ast of asteroids) {
    ast.x += ast.dx;
    ast.y += ast.dy;

    // entrar de um lado e sair do outro
    if (ast.x < 0) ast.x = canvas.width;
    if (ast.x > canvas.width) ast.x = 0;
    if (ast.y < 0) ast.y = canvas.height;
    if (ast.y > canvas.height) ast.y = 0;
  }
}

function checarColisao() {
  if(invencivel) return; // se estiver invencivel, não checa colisão

  const raioNave = 20; // aprocimação da nave
  for (let ast of asteroids) {
    let dx = ast.x - naveX;
    let dy = ast.y - naveY;
    let distancia = Math.sqrt(dx * dx + dy * dy);

    if (distancia < ast.raio + raioNave) {
      // colisão detectada
      console.log("Colisão!");

      // camceçar a contagem da onda caso já tenha passado de fase
      if (ondaInterval) {
        clearInterval(ondaInterval);
        ondaInterval = null;
      }

      // reinicia onda 
      onda = 1;
      entreOndas = false;
      tempoRestante = 0;

      // nave volta pro centro
      naveX = canvas.width / 2;
      
      // reiniciar jogo
      naveX = canvas.width / 2;
      naveY = canvas.height / 2;

      pontuacao = 0; // zerar pontuação

      // zerar velocidade 
      velocidadeX = 0;
      velocidadeY = 0;
      // resetar angulo da nave 
      angulo = 0;
      // fica invencivel
      invencivel = true;

      // recria asteroids de forma aleatoria 
      asteroids = [];
      criarAsteroids();

      // pisca por 2 segundos 
      let tempoPiscar = 2000;
      let intervaloPiscar = setInterval(() => {
        piscar = !piscar;
      }, 200);

      setTimeout(() => {
        clearInterval(intervaloPiscar);
        invencivel = false;
        piscar = false;
      }, tempoPiscar);

      break; 
    }
  } 
}


function checarTirosAsteroids() {
      for (let i = tiros.length - 1; i >= 0; i--) {
        let tiro = tiros[i];
        let acertou = false;

        for (let j = asteroids.length - 1; j >= 0; j--) {
          let ast = asteroids[j];
          let dx = ast.x - tiro.x;
          let dy = ast.y - tiro.y;
          let distancia = Math.hypot(dx, dy);

          if (distancia < ast.raio) {
              tiros.splice(i, 1); // remove o tiro

              // aumenta pontuação
              if (ast.raio > 30) {
                pontuacao += 10;
              } else if (ast.raio > 20) {
                pontuacao += 20;
              } else {
                pontuacao += 30;
              }

              // se for grande , divide em dois 
              if (ast.raio > 20) {
                  let novoRaio = ast.raio / 2;
                  for (let k = 0; k < 2; k++) {
                       let anguloNovo = Math.random() * Math.PI * 2;
                       let velocidadeNovo = Math.random() * 2 + 1;
                       asteroids.push({
                           x: ast.x,
                           y: ast.y,
                           dx: Math.cos(anguloNovo) * velocidadeNovo,
                           dy: Math.sin(anguloNovo) * velocidadeNovo,
                           raio: novoRaio
                      });
                  }
             }
            // remove o asteroid atingido
             asteroids.splice(j, 1);

             acertou = true;
             break; // sai do loop dos asteroids
          }
        }

        if (acertou) continue;
      }
  }



// ondas
function iniciarOnda() {
  let novaQtd = qtdAsteroids + (onda - 1) * 2; // aumenta a quantidade de asteroids por onda
  for (let i = 0; i < novaQtd; i++) {
    let raio = Math.random() * 30 + 15; // raio entre 15 e 45
    let x = Math.random() * canvas.width;
    let y = Math.random() * canvas.height;
    let velocidade = Math.random() * 2 + 1;
    let ang = Math.random() * Math.PI * 2; // direção aleatória
    let dx = Math.cos(ang) * velocidade;
    let dy = Math.sin(ang) * velocidade;

    asteroids.push({x, y, dx, dy, raio});
  }
  entreOndas = false;
}

// loop do jogo
function gameLoop() {
  // limpa a tela
  ctx.fillStyle = "black";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // escreve o texto
  ctx.fillStyle = "white";
  ctx.font = "30px Arial";
  ctx.fillText("Asteroids de Rato", 50, 50);

  // pontuação
  ctx.fillStyle = "white";
  ctx.font = "20px Arial";
  ctx.fillText("Pontuação: " + pontuacao, 50, 90);

  // atualiza posição
  atualizarPosicao();

  // desenha a nave
  if(!piscar) {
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

// começar nova onda , após destruir todos
if (asteroids.length === 0) {
  let novaQtd = qtdAsteroids + 2; // aumenta a quantidade de asteroids
  for (let i = 0; i < novaQtd; i++) {
    let raio = Math.random() * 30 + 15; // raio entre 15 e 45
    let x = Math.random() * canvas.width;
    let y = Math.random() * canvas.height;
    let velocidade = Math.random() * 2 + 1;
    let ang = Math.random() * Math.PI * 2; // direção aleatória
    let dx = Math.cos(ang) * velocidade;
    let dy = Math.sin(ang) * velocidade;

    asteroids.push({x, y, dx, dy, raio});
  }
}

// atualiza e desenha asteroids
atualizarTiros();
checarTirosAsteroids();
desenharTiros();
atualizarAsteroids();
desenharAsteroids();

if (entreOndas) {
  ctx.fillStyle = "yellow";
  ctx.font = "40px Arial";
  ctx.fillText("Você venceu a onda " + (onda - 1), canvas.width / 2 - 200, canvas.height / 2 - 50);
  ctx.fillText("Próxima onda em: " + tempoRestante, canvas.width / 2 - 150, canvas.height / 2);
}

  // chama o loop novamente
  requestAnimationFrame(gameLoop);

  checarColisao();

if (asteroids.length === 0 && !entreOndas) {
  entreOndas = true;
  tempoRestante = 5; // 5 segundos para próxima onda
  onda++; // aumenta o número da onda

  
  //guarda o id para reiniciar a contagem da onda caso morra
  ondaInterval = setInterval(() => {
    tempoRestante--;
    if (tempoRestante <= 0) {
      clearInterval(ondaInterval);
      ondaInterval = null;
      iniciarOnda();
    }
  }, 1000);
}
}

// inicia o jogo
criarAsteroids();
gameLoop();

