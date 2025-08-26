// Aguarda o carregamento do DOM para executar o código
$(function () { 
    

    // Pega o elemento canvas e o contexto de desenho 2D
    var canvas = $("#quadro")[0]; // seleciona o canvas com id="quadro"
    var ctx = canvas.getContext("2d"); // contexto 2D para desenhar

    // Tamanhos básicos
    var paddleWidth = 10;   // largura das raquetes
    var paddleHeight = 100; // altura das raquetes
    var ballSize = 15;      // tamanho da bola
    var velocidade = 100;   // (não usado diretamente)
    var gameOver = false;   // Flag para encerrar o jogo (não é usada no código atual)

    // Raquete do jogador (lado esquerdo)
    var player = {
        x: 10, // posição x fixa (esquerda)
        y: canvas.height / 2 - paddleHeight / 2, // centraliza verticalmente
        l: paddleWidth, // largura
        a: paddleHeight, // altura
        cor: "white",   // cor branca
        vy: 0,          // velocidade vertical atual (0 = parada)
        speed: 7,       // velocidade de movimento (pixels por frame)
        score: 0        // pontuação do jogador
    };

    // Raquete da IA (lado direito)
    var ai = {
        x: canvas.width - paddleWidth - 10, // posição x fixa (direita)
        y: canvas.height / 2 - paddleHeight / 2, // centraliza verticalmente
        l: paddleWidth,
        a: paddleHeight,
        cor: "white",
        vy: 4,     // velocidade constante da IA (movimento "lerdo")
        score: 0   // pontuação da IA
    };

    // Bola no centro do canvas
    var ball = {
        x: canvas.width / 2 - ballSize / 2, // posição central no eixo X
        y: canvas.height / 2 - ballSize / 2, // posição central no eixo Y
        l: ballSize, // largura da bola (quadrada)
        a: ballSize, // altura da bola
        cor: "white",
        vx: 4, // velocidade horizontal (direção X)
        vy: 4, // velocidade vertical (direção Y)
        velocidade // (não está sendo usada)
    };

    // Desenha qualquer objeto retangular (player, AI ou bola)
    function desenharObjeto(obj) {
        ctx.fillStyle = obj.cor; // define a cor de preenchimento
        ctx.fillRect(obj.x, obj.y, obj.l, obj.a); // desenha o retângulo
    }

    // Desenha texto na tela (placar)
    function desenharTexto(texto, x, y, cor) {
        ctx.fillStyle = cor; // define a cor
        ctx.font = "32px Arial"; // define a fonte e tamanho
        ctx.fillText(texto, x, y); // escreve o texto
    }

    // Detecta colisão entre dois objetos retangulares
    function detectaColisao(o1, o2) {
        // retorna true se houver sobreposição, false caso contrário
        return !(o1.x + o1.l < o2.x ||
                 o1.x > o2.x + o2.l ||
                 o1.y + o1.a < o2.y ||
                 o1.y > o2.y + o2.a);
    }

    // Impede que a raquete saia dos limites da tela
    function limitaLimites(obj) {
        if (obj.y < 0) obj.y = 0; // topo
        if (obj.y + obj.a > canvas.height) obj.y = canvas.height - obj.a; // fundo
    }

    // Reseta a bola para o centro e inverte sua direção
    function resetBall() {
        ball.x = canvas.width / 2 - ball.l / 2; // centraliza no eixo X
        ball.y = canvas.height / 2 - ball.a / 2; // centraliza no eixo Y
        ball.vx = -ball.vx; // inverte direção horizontal
        ball.vy = (Math.random() > 0.5 ? 1 : -1) * 5; // escolhe aleatoriamente subir ou descer
    }

    // Atualiza a lógica do jogo a cada frame
    function atualizar() {
        if (gameOver) return; // se o jogo acabou, não faz nada

        // Move o jogador com base na velocidade atual
        player.y += player.vy;
        limitaLimites(player); // não deixa sair da tela

        // Move a IA para seguir a bola (de forma simples e constante)
        if (ball.y + ball.a / 2 < ai.y + ai.a / 2) {
            ai.y -= ai.vy; // move para cima
        } else {
            ai.y += ai.vy; // move para baixo
        }
        limitaLimites(ai);

        // Move a bola
        ball.x += ball.vx;
        ball.y += ball.vy;

        // Rebater a bola no topo ou fundo
        if (ball.y <= 0 || ball.y + ball.a >= canvas.height) {
            ball.vy = -ball.vy; // inverte direção vertical
        }

        // Colisão da bola com o jogador
        if (detectaColisao(ball, player)) {
            ball.vx = -ball.vx; // inverte direção horizontal
            // (poderia aumentar a velocidade aqui, mas está desativado)
        }

        // Colisão da bola com a IA
        if (detectaColisao(ball, ai)) {
            ball.vx = -ball.vx; // inverte direção horizontal
        }

        // Verifica se a bola passou pela esquerda (ponto da IA)
        if (ball.x + ball.l < 0) {
            ai.score++; // adiciona ponto para a IA
            resetBall(); // reinicia a bola
        }

        // Verifica se a bola passou pela direita (ponto do jogador)
        if (ball.x > canvas.width) {
            player.score++; // adiciona ponto para o jogador
            resetBall(); // reinicia a bola
        }
    }

    // Desenha o jogo na tela
    function desenharTela() {
        // Limpa a tela
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Fundo preto
        ctx.fillStyle = "black";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Desenha jogador, IA e bola
        desenharObjeto(player);
        desenharObjeto(ai);
        desenharObjeto(ball);

        // Desenha o placar (pontuação dos dois lados)
        desenharTexto(player.score, canvas.width / 4, 40, "white");
        desenharTexto(ai.score, (3 * canvas.width) / 4, 40, "white");
    }

    // Quando uma tecla é pressionada
    $(window).keydown(function (event) {
        if (!gameOver) {
            // seta ↑
            if (event.which == 38) {
                player.vy = -player.speed; // move para cima
            }
            // seta ↓
            if (event.which == 40) {
                player.vy = player.speed; // move para baixo
            }
        }
    });

    // Quando uma tecla é solta
    $(window).keyup(function (event) {
        // seta ↑ ou ↓
        if (event.which === 38 || event.which === 40) {
            player.vy = 0;  // para de mover
        }
    });

    // Loop principal: roda 60 vezes por segundo
    setInterval(function () {
        atualizar();     // Lógica do jogo (movimento, colisões, pontos)
        desenharTela();  // Desenho dos elementos na tela
    }, 1000 / 60); // intervalo de 16ms ≈ 60 FPS
});
