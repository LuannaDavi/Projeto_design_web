
const lista = [];

function lerFavoritos() {
    const salvo = localStorage.getItem("favoritos");
    if (salvo === null) {
        return [];
    }
    return JSON.parse(salvo);
}

function salvarFavoritos(favoritos) {
    localStorage.setItem("favoritos", JSON.stringify(favoritos));
}


class Produto {


    constructor(id, img, nom, desc, prec) {
        this.id = id;
        this.imagem = img;
        this.nome = nom;
        this.descricao = desc;
        this.preco = prec;
    }

    estaFavoritado() {
        return lerFavoritos().includes(this.id);
    }

    atualizarBotao(botao) {
        if (this.estaFavoritado()) {
            botao.textContent = "♥ Favoritado";
            botao.setAttribute("aria-pressed", "true");
        } else {
            botao.textContent = "♡ Favoritar";
            botao.setAttribute("aria-pressed", "false");
        }
    }

    alternarFavorito(botao) {
        const favoritos = lerFavoritos();

        if (this.estaFavoritado()) {
            if (confirm(`Remover "${this.nome}" dos favoritos?`)) {
                favoritos.splice(favoritos.indexOf(this.id), 1);
                salvarFavoritos(favoritos);
            }
        } else {
            favoritos.push(this.id);
            salvarFavoritos(favoritos);
        }

        this.atualizarBotao(botao);
    }

    abrirDetalhes() {
        document.getElementById("details-image").src = this.imagem;
        document.getElementById("details-image").alt = this.nome;
        document.getElementById("details-title").textContent = this.nome;
        document.getElementById("details-description").textContent = this.descricao;
        document.getElementById("details-price").textContent = this.preco;

        document.getElementById("product-details-dialog").showModal();
    }

    comoCard() {
        const card = document.createElement("article");
        card.setAttribute("class", "caixa-produto");
        card.innerHTML = `
            <img src="${this.imagem}" alt="${this.nome}">
            <h3>${this.nome}</h3>
            <p>${this.descricao}</p>
            <span class="preco">${this.preco}</span>
            <div class="acoes-produto">
                <button class="botao-comprar" type="button" data-action="view-details">
                    Ver detalhes
                </button>
                <button class="botao-favorito" type="button" data-action="toggle-favorite"
                        aria-label="Adicionar ${this.nome} aos favoritos">
                </button>
            </div>
        `;

        const botaoDetalhes = card.querySelector('[data-action="view-details"]');
        const botaoFavorito = card.querySelector('[data-action="toggle-favorite"]');

        botaoDetalhes.addEventListener("click", () => this.abrirDetalhes());
        botaoFavorito.addEventListener("click", () => this.alternarFavorito(botaoFavorito));

        this.atualizarBotao(botaoFavorito);

        return card;
    }

    comoCardFavorito(aoRemover) {
        const card = document.createElement("article");
        card.setAttribute("class", "caixa-produto");
        card.innerHTML = `
            <img src="${this.imagem}" alt="${this.nome}">
            <h3>${this.nome}</h3>
            <p>${this.descricao}</p>
            <span class="preco">${this.preco}</span>
            <div class="acoes-produto">
                <button class="botao-remover-favorito" type="button">
                    Remover dos favoritos
                </button>
            </div>
        `;

        const botaoRemover = card.querySelector(".botao-remover-favorito");
        botaoRemover.addEventListener("click", () => {
            if (confirm(`Remover "${this.nome}" dos favoritos?`)) {
                const favoritos = lerFavoritos();
                favoritos.splice(favoritos.indexOf(this.id), 1);
                salvarFavoritos(favoritos);
                aoRemover();
            }
        });

        return card;
    }
}



function exibirLista(nome = null) {
    const container = document.getElementById("produtos");
    const feedback = document.getElementById("search-feedback");
    container.innerHTML = "";

    let encontrados = 0;
    for (let i = 0; i < lista.length; i++) {
        const item = lista[i];

        if (nome == null || item.nome.toLowerCase().includes(nome)) {
            container.append(item.comoCard());
            encontrados++;
        }
    }


    if (nome == null || nome === "") {
        feedback.textContent = "";
    } else if (encontrados === 0) {
        feedback.textContent = `Nenhum tapete encontrado para "${nome}".`;
    } else {
        feedback.textContent = `${encontrados} tapete(s) encontrado(s).`;
    }
}


function exibirFavoritos() {
    const container = document.getElementById("lista-favoritos");
    const mensagemVazia = document.getElementById("favoritos-vazio");
    const favoritos = lerFavoritos();

    container.innerHTML = "";

    const favoritados = lista.filter(item => favoritos.includes(item.id));

    mensagemVazia.style.display = favoritados.length === 0 ? "block" : "none";

    for (let i = 0; i < favoritados.length; i++) {
        container.append(favoritados[i].comoCardFavorito(exibirFavoritos));
    }
}



window.addEventListener("load", function () {

    const p1 = new Produto("tapete-elegante", "./img/tapete3.jpeg", "Tapete Elegante",
        "Tapete artesanal, delicado e confortável.", "R$ 120,00");
    const p2 = new Produto("tapete-floral", "./img/tapete1.jpeg", "Tapete Floral",
        "Um toque especial de delicadeza para sua casa.", "R$ 150,00");
    const p3 = new Produto("tapete-redondo", "./img/tapete2.jpeg", "Tapete Redondo",
        "Beleza e aconchego para qualquer ambiente.", "R$ 100,00");

    lista.push(p1, p2, p3);


    const formBusca = document.getElementById("product-search-form");
    if (formBusca !== null) {
        const campoBusca = document.getElementById("product-search");

        exibirLista();

        formBusca.addEventListener("submit", function (e) {
            e.preventDefault();
            exibirLista(campoBusca.value.toLowerCase().trim());
        });

        campoBusca.addEventListener("input", function () {
            exibirLista(campoBusca.value.toLowerCase().trim());
        });

        document.querySelector('[data-action="close-details"]').addEventListener("click", function () {
            document.getElementById("product-details-dialog").close();
        });
    }

    if (document.getElementById("lista-favoritos") !== null) {
        exibirFavoritos();
    }
});
