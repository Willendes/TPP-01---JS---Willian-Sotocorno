(function () {
    var poucoMovimento = matchMedia("(prefers-reduced-motion: reduce)").matches;

    /* ---------- Título em pixel ---------- */
    var LETRAS = {
        B: ["####.", "#...#", "#...#", "####.", "#...#", "#...#", "####."],
        O: [".###.", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
        R: ["####.", "#...#", "#...#", "####.", "#.#..", "#..#.", "#...#"],
        A: [".###.", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
        J: ["..###", "...#.", "...#.", "...#.", "...#.", "#..#.", ".##.."],
        G: [".###.", "#...#", "#....", "#.###", "#...#", "#...#", ".###."],
        "!": [".##..", ".##..", ".##..", ".##..", ".##..", ".....", ".##.."]
    };

    var titulo = document.getElementById("titulo");
    var ordem = 0;
    titulo.textContent = "";
    ["BORA", "JOGAR!"].forEach(function (palavra) {
        var grupo = document.createElement("span");
        grupo.className = "palavra";
        grupo.setAttribute("aria-hidden", "true");
        palavra.split("").forEach(function (letra) {
            var d = "";
            LETRAS[letra].forEach(function (linha, y) {
                linha.split("").forEach(function (p, x) {
                    if (p === "#") d += "M" + x + " " + y + "h1.02v1.02h-1.02z";
                });
            });
            var sombra = "";
            for (var k = 1; k <= 3; k++) {
                sombra += '<path class="sombra" transform="translate(' + k * 0.16 + " " + k * 0.16 + ')" d="' + d + '"/>';
            }
            grupo.insertAdjacentHTML("beforeend",
                '<svg class="letra" style="--i:' + ordem++ + '" viewBox="0 0 5.5 7.5">' +
                '<path d="' + d + '" fill="none" stroke="#10183f" stroke-width=".5"/>' + sombra +
                '<path class="cor" d="' + d + '"/></svg>');
        });
        titulo.appendChild(grupo);
    });

    /* ---------- GIFs voando no fundo ---------- */
    var GIFS = ["moeda", "controle", "dado", "trofeu", "estrela", "dancarino"];
    var chuva = document.getElementById("chuva");
    var total = innerWidth < 600 ? 18 : 34;
    function sorteio(a, b) { return a + Math.random() * (b - a); }

    for (var i = 0; i < total; i++) {
        var voador = document.createElement("div");
        var tempo = sorteio(7, 15);
        voador.className = "voador";
        voador.style.setProperty("--x", ((i + Math.random()) / total) * 100 - 3 + "%");
        voador.style.setProperty("--tam", [48, 64, 96, 128][Math.floor(sorteio(0, 4))] + "px");
        voador.style.setProperty("--tempo", tempo + "s");
        voador.style.setProperty("--atraso", -sorteio(0, tempo) + "s");
        voador.style.setProperty("--ginga", sorteio(0.8, 2) + "s");
        voador.innerHTML = '<img src="img/gifs/' + GIFS[i % GIFS.length] + '.gif" alt="">';
        chuva.appendChild(voador);
    }

    /* ---------- Confete ---------- */
    var tela = document.getElementById("confete");
    var ctx = tela.getContext("2d");
    var CORES = ["#ff4f5e", "#ffd23f", "#3df5b0", "#fff4dc", "#3d7bff"];
    var pedacos = [];
    var rodando = false;

    function ajustar() { tela.width = innerWidth; tela.height = innerHeight; }
    addEventListener("resize", ajustar);
    ajustar();

    function explodir(x, y, quantos) {
        if (poucoMovimento) return;
        for (var i = 0; i < quantos; i++) {
            var ang = sorteio(0, Math.PI * 2), v = sorteio(4, 20);
            pedacos.push({ x: x, y: y, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v - 7,
                t: sorteio(6, 14), cor: CORES[i % CORES.length] });
        }
        if (!rodando) { rodando = true; requestAnimationFrame(quadro); }
    }

    function quadro() {
        ctx.clearRect(0, 0, tela.width, tela.height);
        pedacos = pedacos.filter(function (p) { return p.y < tela.height + 20; });
        pedacos.forEach(function (p) {
            p.vy += 0.35; p.vx *= 0.985; p.x += p.vx; p.y += p.vy;
            ctx.fillStyle = p.cor;
            ctx.fillRect(Math.round(p.x), Math.round(p.y), p.t, p.t);
        });
        rodando = pedacos.length > 0;
        if (rodando) requestAnimationFrame(quadro);
    }

    /* ---------- Botões ---------- */
    var sim = document.getElementById("sim");
    var nao = document.getElementById("nao");
    var mensagem = document.getElementById("mensagem");
    var DESCULPAS = ["Quase!", "Só uma partidinha...", "Tá fugindo, é?", "Última chance!"];
    var fugas = 0;

    function topar() {
        mensagem.textContent = "Fechou! Player 2 entrou na partida.";
        sim.textContent = "Bora de novo!";
        nao.hidden = true;
        document.body.classList.remove("festa");
        void document.body.offsetWidth;
        document.body.classList.add("festa");
        explodir(innerWidth / 2, innerHeight / 2, 220);
        setTimeout(function () { explodir(innerWidth * 0.2, innerHeight * 0.4, 120); }, 250);
        setTimeout(function () { explodir(innerWidth * 0.8, innerHeight * 0.4, 120); }, 450);
    }

    function fugir() {
        if (fugas >= DESCULPAS.length) return;
        mensagem.textContent = DESCULPAS[fugas++];
        if (fugas === DESCULPAS.length) {
            nao.textContent = "Tá bom, bora!";
            nao.classList.add("topou");
            nao.style.translate = "0 0";
            return;
        }
        if (poucoMovimento) return;
        // sorteia um ponto da tela e calcula o deslocamento a partir do lugar original
        nao.style.transition = "none";
        nao.style.translate = "0 0";
        var r = nao.getBoundingClientRect();
        nao.style.transition = "";
        var x = sorteio(16, innerWidth - r.width - 16) - r.left;
        var y = sorteio(16, innerHeight - r.height - 16) - r.top;
        nao.style.translate = x + "px " + y + "px";
    }

    sim.addEventListener("click", topar);
    nao.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") fugir(); });
    nao.addEventListener("click", function () {
        if (fugas >= DESCULPAS.length) topar(); else fugir();
    });
})();
