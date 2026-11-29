
let valorAtual = "0";
let primeiroValor = null;
let operador = null;
let aguardandoNovoValor = false;
let expressao = "";

const display = document.querySelector("#display");

// Atualiza o visor
function atualizarDisplay() {

    if (operador !== null) {

        if (aguardandoNovoValor) {
            display.textContent = expressao;
        } else {
            display.textContent = expressao + valorAtual;
        }

    } else {

        display.textContent = valorAtual;

    }
}

// Formata o resultado
function formatarResultado(valor) {

    if (!Number.isFinite(valor)) {
        return "Erro";
    }

    return String(Number(valor.toPrecision(12)));
}

// Digita os números
function numeroPressionado(numero) {

    if (valorAtual === "Erro") {
        limparCalculadora();
    }

    // Inicia uma nova conta após um resultado
    if (aguardandoNovoValor && operador === null) {

        valorAtual = numero;
        expressao = "";
        aguardandoNovoValor = false;

    } else if (aguardandoNovoValor) {

        valorAtual = numero;
        aguardandoNovoValor = false;

    } else if (valorAtual === "0") {

        valorAtual = numero;

    } else {

        valorAtual += numero;

    }

    atualizarDisplay();
}

// Adiciona casas decimais
function adicionarDecimal() {

    if (valorAtual === "Erro") {
        limparCalculadora();
    }

    if (aguardandoNovoValor) {

        valorAtual = "0.";
        aguardandoNovoValor = false;

        if (operador === null) {
            expressao = "";
        }

    } else if (!valorAtual.includes(".")) {

        valorAtual += ".";

    }

    atualizarDisplay();
}

// Realiza as operações matemáticas
function realizarOperacao(valor1, valor2, op) {

    switch (op) {

        case "+":
            return valor1 + valor2;

        case "-":
            return valor1 - valor2;

        case "*":
            return valor1 * valor2;

        case "/":

            if (valor2 === 0) {
                return null;
            }

            return valor1 / valor2;

        default:
            return null;
    }
}

// Seleciona o operador
function operadorPressionado(novoOperador) {

    if (valorAtual === "Erro") return;

    // Permite trocar o operador antes de digitar outro número
    if (aguardandoNovoValor && operador !== null) {

        operador = novoOperador;
        expressao = expressao.slice(0, -2) + novoOperador + " ";

        atualizarDisplay();
        return;
    }

    if (operador === null) {

        primeiroValor = Number(valorAtual);

        expressao = valorAtual + " " + novoOperador + " ";

    } else {

        primeiroValor = realizarOperacao(
            primeiroValor,
            Number(valorAtual),
            operador
        );

        if (primeiroValor === null) {
            mostrarErro();
            return;
        }

        primeiroValor = Number(formatarResultado(primeiroValor));

        expressao += valorAtual + " " + novoOperador + " ";

    }

    operador = novoOperador;
    valorAtual = "0";
    aguardandoNovoValor = true;

    atualizarDisplay();
}

// Calcula o resultado
function calcular() {

    if (operador === null || aguardandoNovoValor) {
        return;
    }

    const segundoValor = Number(valorAtual);

    const resultado = realizarOperacao(
        primeiroValor,
        segundoValor,
        operador
    );

    if (resultado === null) {
        mostrarErro();
        return;
    }

    // Guarda somente o resultado
    valorAtual = formatarResultado(resultado);

    primeiroValor = null;
    operador = null;
    expressao = "";
    aguardandoNovoValor = true;

    atualizarDisplay();
}

// Mostra erro
function mostrarErro() {

    valorAtual = "Erro";
    primeiroValor = null;
    operador = null;
    expressao = "";
    aguardandoNovoValor = true;

    atualizarDisplay();
}

// Limpa a calculadora
function limparCalculadora() {

    valorAtual = "0";
    primeiroValor = null;
    operador = null;
    expressao = "";
    aguardandoNovoValor = false;

    atualizarDisplay();
}

// Apaga o último dígito ou operador
function apagarUltimoDigito() {

    if (valorAtual === "Erro") {
        limparCalculadora();
        return;
    }

    // Monta a expressão completa que está aparecendo no visor
    let conteudo = operador !== null
        ? (aguardandoNovoValor ? expressao.trimEnd() : expressao + valorAtual)
        : valorAtual;

    // Remove o último caractere
    conteudo = conteudo.slice(0, -1).trimEnd();

    // Se não sobrar nada, volta para zero
    if (conteudo === "") {
        limparCalculadora();
        return;
    }

    // Se o último caractere removido foi um operador,
    // mantém somente o primeiro número
    const ultimoCaractere = conteudo.slice(-1);

    if (["+", "-", "*", "/"].includes(ultimoCaractere)) {
        conteudo = conteudo.slice(0, -1).trimEnd();
    }

    // Verifica se ainda existe uma operação
    const correspondencia = conteudo.match(/^(-?\d*\.?\d*)\s*([+\-*/])\s*(\d*\.?\d*)?$/);

    if (correspondencia) {

        primeiroValor = Number(correspondencia[1]);
        operador = correspondencia[2];
        expressao = correspondencia[1] + " " + operador + " ";

        if (correspondencia[3] !== undefined && correspondencia[3] !== "") {
            valorAtual = correspondencia[3];
            aguardandoNovoValor = false;
        } else {
            valorAtual = "0";
            aguardandoNovoValor = true;
        }

    } else {

        valorAtual = conteudo || "0";
        primeiroValor = null;
        operador = null;
        expressao = "";
        aguardandoNovoValor = false;

    }

    atualizarDisplay();
}

// Eventos dos números
document.querySelectorAll("[data-numero]").forEach(botao => {

    botao.addEventListener("click", () => {
        numeroPressionado(botao.dataset.numero);
    });

});

// Eventos dos operadores
document.querySelectorAll("[data-operador]").forEach(botao => {

    botao.addEventListener("click", () => {
        operadorPressionado(botao.dataset.operador);
    });

});

// Eventos das ações
document.querySelectorAll("[data-acao]").forEach(botao => {

    botao.addEventListener("click", () => {

        const acao = botao.dataset.acao;

        switch (acao) {

            case "igual":
                calcular();
                break;

            case "limpar":
                limparCalculadora();
                break;

            case "decimal":
                adicionarDecimal();
                break;

            case "apagar":
                apagarUltimoDigito();
                break;

        }

    });

});

// Animação dos botões
document.querySelectorAll("button").forEach(botao => {

    botao.addEventListener("click", () => {

        botao.classList.remove("clicado");

        void botao.offsetWidth;

        botao.classList.add("clicado");

        botao.addEventListener("animationend", () => {
            botao.classList.remove("clicado");
        }, { once: true });

    });

});

// Captura das teclas do teclado
document.addEventListener("keydown", function(evento) {

    const tecla = evento.key;

    // Números
    if (/^[0-9]$/.test(tecla)) {

        evento.preventDefault();
        numeroPressionado(tecla);

    }

    // Operadores
    else if (["+", "-", "*", "/"].includes(tecla)) {

        evento.preventDefault();
        operadorPressionado(tecla);

    }

    // Decimal
    else if (tecla === "." || tecla === ",") {

        evento.preventDefault();
        adicionarDecimal();

    }

    // Enter executa o cálculo
    else if (tecla === "Enter") {

        evento.preventDefault();
        calcular();

    }

    // Backspace apaga
    else if (tecla === "Backspace") {

        evento.preventDefault();
        apagarUltimoDigito();

    }

    // Escape limpa tudo
    else if (tecla === "Escape") {

        evento.preventDefault();
        limparCalculadora();

    }

});

// Inicializa o visor
atualizarDisplay();
