
const titulo = document.getElementById("titulo-principal");
const subtitulo = document.querySelector("#subtitulo");
const campoBusca = document.querySelector("#campo-busca");
const filtroArea = document.querySelector("#filtro-area");
const mensagem = document.querySelector("#mensagem");
const lista = document.querySelector("#lista-cursos");
const formulario = document.querySelector("#form-cadastro");
const btnTema = document.querySelector("#btn-tema");
const btnLimpar = document.querySelector("#btn-limpar");

const NOMES_AREA = {
    programacao: "Programação",
    infraestrutura: "Infraestrutura",
    design: "Design",
    "banco-de-dados": "Banco de Dados"
};

const CURSOS_INICIAIS = [
    { id: 1, nome: "Javascript para Web", area: "programacao", descricao: "Fundamentos da programação para páginas web." },
    { id: 2, nome: "Montagem e Manutenção", area: "infraestrutura", descricao: "Fundamentos da infraestrutura e suporte técnico." },
    { id: 3, nome: "Design de Interfaces", area: "design", descricao: "Fundamentos de experiência do usuário e layout." },
    { id: 4, nome: "Banco de Dados", area: "banco-de-dados", descricao: "Fundamentos de modelagem e consultas.", destaquePropio: true }
];

function salvarCursos(cursos) {
    try {
        localStorage.setItem("cursos", JSON.stringify(cursos));
    } catch (erro) {
        exibirMensagem("Não foi possível salvar os dados.", "erro");
    }
}

function carregarCursos() {
    try {
        const dados = localStorage.getItem("cursos");
        return dados ? JSON.parse(dados) : CURSOS_INICIAIS;
    } catch (erro) {
        return CURSOS_INICIAIS;
    }
}

function lerCookie(nome) {
    const par = document.cookie
        .split("; ")
        .find((item) => item.startsWith(`${nome}=`));
    return par ? par.split("=")[1] : null;
}

function gravarCookie(nome, valor, dias) {
    const segundos = dias * 24 * 60 * 60;
    document.cookie = `${nome}=${valor}; max-age=${segundos}; path=/`;
}

function normalizar(texto) {
    return texto.toLowerCase().trim();
}

function exibirMensagem(texto, tipo) {
    mensagem.textContent = texto;
    mensagem.classList.remove("mensagem--sucesso", "mensagem--erro");
    if (tipo) {
        mensagem.classList.add("mensagem--" + tipo);
    }
}

function aplicarFiltros() {
    const termo = normalizar(campoBusca.value);
    const area = filtroArea.value;
    const cards = lista.querySelectorAll(".card-curso");
    let visiveis = 0;

    cards.forEach(function (card) {
        const nome = normalizar(card.querySelector("h2").textContent);
        const combinaNome = nome.includes(termo);
        const combinaArea = area === "todos" || card.dataset.area === area;
        const mostrar = combinaNome && combinaArea;

        card.classList.toggle("oculto", !mostrar);
        if (mostrar) {
            visiveis++;
        }
    });

    if (cards.length === 0) {
        exibirMensagem("Nenhum curso cadastrado.", "erro");
    } else if (visiveis === 0) {
        exibirMensagem("Nenhum curso encontrado com esses filtros.", "erro");
    } else if (termo === "" && area === "todos") {
        exibirMensagem("Explore os cursos disponíveis.");
    } else {
        const texto = visiveis === 1 ? "curso encontrado" : "cursos encontrados";
        exibirMensagem(`${visiveis} ${texto}.`);
    }
}

function criarBotao(texto, acao, classe) {
    const botao = document.createElement("button");
    botao.classList.add("botao", classe);
    botao.type = "button";
    botao.dataset.acao = acao;
    botao.textContent = texto;
    return botao;
}

function criarCardCurso(curso) {
    const card = document.createElement("article");
    card.classList.add("card-curso");
    card.dataset.id = curso.id;
    card.dataset.area = curso.area;
    if (curso.destaquePropio) {
        card.classList.add("destaque-proprio");
    }

    const tituloCard = document.createElement("h2");
    tituloCard.textContent = curso.nome;

    const descricao = document.createElement("p");
    descricao.classList.add("descricao");
    descricao.textContent = curso.descricao;

    const detalhes = document.createElement("p");
    detalhes.classList.add("detalhes", "oculto");
    detalhes.textContent = `Área: ${NOMES_AREA[curso.area]} · código ${curso.id}`;

    card.append(
        tituloCard,
        descricao,
        criarBotao("Ver detalhes", "detalhes", "botao--principal"),
        detalhes,
        criarBotao("Remover", "remover", "botao--perigo")
    );
    return card;
}

function aplicarDestaque() {
    const destaque = lista.querySelector(".destaque-proprio");
    if (destaque) {
        destaque.classList.toggle("destaque", document.body.classList.contains("tema-alternativo"));
    }
}

function renderizarCursos(cursos) {
    lista.replaceChildren();
    cursos.forEach(function (curso) {
        lista.append(criarCardCurso(curso));
    });
    aplicarDestaque();
    aplicarFiltros();
}

function alternarDetalhes(card, botao) {
    const detalhes = card.querySelector(".detalhes");
    const aberto = detalhes.classList.toggle("oculto") === false;

    card.classList.toggle("expandido", aberto);
    botao.textContent = aberto ? "Ocultar detalhes" : "Ver detalhes";
}

function darBoasVindas() {
    const ultimaVisita = lerCookie("ultimaVisita");
    if (ultimaVisita) {
        const data = new Date(Number(ultimaVisita)).toLocaleDateString("pt-BR");
        exibirMensagem(`Bem-vindo(a) de volta! Última visita: ${data}.`, "sucesso");
    } else {
        exibirMensagem("Bem-vindo(a) ao Painel de Cursos!", "sucesso");
    }
    gravarCookie("ultimaVisita", Date.now(), 30);
}

let cursos = carregarCursos();

if (localStorage.getItem("tema") === "alternativo") {
    document.body.classList.add("tema-alternativo");
}

campoBusca.value = sessionStorage.getItem("termoBusca") || "";
filtroArea.value = sessionStorage.getItem("filtroAtual") || "todos";

titulo.textContent = "Cursos do IFSPB Campus Cajazeiras";
renderizarCursos(cursos);
darBoasVindas();

lista.addEventListener("click", function (evento) {
    const botao = evento.target.closest("button[data-acao]");
    if (!botao) {
        return;
    }
    const card = botao.closest(".card-curso");

    if (botao.dataset.acao === "detalhes") {
        alternarDetalhes(card, botao);
    } else if (botao.dataset.acao === "remover") {
        const id = Number(card.dataset.id);
        const nome = card.querySelector("h2").textContent;
        cursos = cursos.filter((curso) => curso.id !== id);
        salvarCursos(cursos);
        renderizarCursos(cursos);
        exibirMensagem(`Curso "${nome}" removido.`, "sucesso");
    }
});

formulario.addEventListener("submit", function (evento) {
    evento.preventDefault();

    const nome = formulario.elements["nome"].value.trim();
    const seletor = formulario.elements["area"];
    const area = seletor.value;
    const textoArea = seletor.options[seletor.selectedIndex].text;

    if (nome === "") {
        exibirMensagem("Informe o nome do curso.", "erro");
        return;
    }

    const existe = cursos.some((curso) => normalizar(curso.nome) === normalizar(nome));
    if (existe) {
        exibirMensagem("Esse curso já está cadastrado.", "erro");
        return;
    }

    const novoCurso = {
        id: Date.now(),
        nome: nome,
        area: area,
        descricao: `Curso da área de ${textoArea}.`
    };

    cursos.push(novoCurso);
    salvarCursos(cursos);
    renderizarCursos(cursos);
    formulario.reset();
    exibirMensagem(`Curso "${nome}" cadastrado com sucesso.`, "sucesso");
});

btnTema.addEventListener("click", function () {
    document.body.classList.toggle("tema-alternativo");
    aplicarDestaque();
    const ativo = document.body.classList.contains("tema-alternativo");
    localStorage.setItem("tema", ativo ? "alternativo" : "padrao");
    exibirMensagem(ativo ? "Destaque ativado." : "Destaque desativado.");
});

campoBusca.addEventListener("input", function () {
    sessionStorage.setItem("termoBusca", campoBusca.value);
    aplicarFiltros();
});

filtroArea.addEventListener("change", function () {
    sessionStorage.setItem("filtroAtual", filtroArea.value);
    aplicarFiltros();
});

btnLimpar.addEventListener("click", function () {
    campoBusca.value = "";
    filtroArea.value = "todos";
    sessionStorage.removeItem("termoBusca");
    sessionStorage.removeItem("filtroAtual");
    aplicarFiltros();
    campoBusca.focus();
});
