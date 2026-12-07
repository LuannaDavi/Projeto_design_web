
const produtos = [
    {
        id: "tapete-elegante",
        nome: "Tapete Elegante",
        descricao: "Tapete artesanal, delicado e confortável.",
        preco: "R$ 120,00",
        imagem: "./img/tapete3.jpeg"
    },
    {
        id: "tapete-floral",
        nome: "Tapete Floral",
        descricao: "Um toque especial de delicadeza para sua casa.",
        preco: "R$ 150,00",
        imagem: "./img/tapete1.jpeg"
    },
    {
        id: "tapete-redondo",
        nome: "Tapete Redondo",
        descricao: "Beleza e aconchego para qualquer ambiente.",
        preco: "R$ 100,00",
        imagem: "./img/tapete2.jpeg"
    }
];


function buscarProduto(id) {
    for (let i = 0; i < produtos.length; i++) {
        if (produtos[i].id === id) {
            return produtos[i];
        }
    }
    return null; 
}

function lerFavoritos() {
    const salvo = localStorage.getItem("favoritos");
    if (salvo === null) {
        return []; 
    }
    return JSON.parse(salvo);
}

function salvarFavoritos(lista) {
    localStorage.setItem("favoritos", JSON.stringify(lista));
}

const atualizarBotaoFavorito = (botao, ativo) => {
    if (ativo === true) {
        botao.textContent = "♥ Favoritado";
        botao.setAttribute("aria-pressed", "true");
    } else {
        botao.textContent = "♡ Favoritar";
        botao.setAttribute("aria-pressed", "false");
    }
};



const formBusca = document.getElementById("product-search-form");

if (formBusca !== null) {

    const campoBusca = document.getElementById("product-search");
    const feedback = document.getElementById("search-feedback");
    const cartoes = document.querySelectorAll(".caixa-produto");
    const botoesFavorito = document.querySelectorAll('[data-action="toggle-favorite"]');
    const botoesDetalhes = document.querySelectorAll('[data-action="view-details"]');
    const botaoFechar = document.querySelector('[data-action="close-details"]');
    const janela = document.getElementById("product-details-dialog");



    function filtrarProdutos() {
  
        const termo = campoBusca.value.trim().toLowerCase();
        let encontrados = 0;

        for (let i = 0; i < cartoes.length; i++) {
            const nome = cartoes[i].querySelector("h3").textContent.toLowerCase();

            if (nome.includes(termo)) {
                cartoes[i].style.display = ""; 
                encontrados++;                  
            } else {
                cartoes[i].style.display = "none";
            }
        }

        if (termo === "") {
            feedback.textContent = "";
        } else if (encontrados === 0) {
            feedback.textContent = `Nenhum tapete encontrado para "${termo}".`;
        } else {
            feedback.textContent = `${encontrados} tapete(s) encontrado(s).`;
        }
    }


    formBusca.addEventListener("submit", function (event) {
        event.preventDefault();
        filtrarProdutos();
    });


    campoBusca.addEventListener("input", filtrarProdutos);


    const favoritosSalvos = lerFavoritos();
    for (let i = 0; i < botoesFavorito.length; i++) {
        const idDoBotao = botoesFavorito[i].dataset.productId;

        if (favoritosSalvos.includes(idDoBotao)) {
            atualizarBotaoFavorito(botoesFavorito[i], true);
        }
    }


    for (let i = 0; i < botoesFavorito.length; i++) {
        const botao = botoesFavorito[i];

        botao.addEventListener("click", function () {
            const id = botao.dataset.productId;
            const produto = buscarProduto(id);
            const favoritos = lerFavoritos();

            if (favoritos.includes(id)) {
                const confirmou = confirm(`Remover "${produto.nome}" dos favoritos?`);

                if (confirmou) {
                    const posicao = favoritos.indexOf(id);
                    favoritos.splice(posicao, 1); 
                    salvarFavoritos(favoritos);
                    atualizarBotaoFavorito(botao, false);
                }
            } else {
                favoritos.push(id); 
                salvarFavoritos(favoritos);
                atualizarBotaoFavorito(botao, true);
            }
        });
    }


    function abrirDetalhes(id) {
        const produto = buscarProduto(id);

        if (produto === null) {
            alert("Produto não encontrado.");
            return; 
        }


        document.getElementById("details-image").src = produto.imagem;
        document.getElementById("details-image").alt = produto.nome;
        document.getElementById("details-title").textContent = produto.nome;
        document.getElementById("details-description").textContent = produto.descricao;
        document.getElementById("details-price").textContent = produto.preco;

        janela.showModal();
    }

    for (let i = 0; i < botoesDetalhes.length; i++) {
        const botao = botoesDetalhes[i];
        botao.addEventListener("click", function () {
            abrirDetalhes(botao.dataset.productId);
        });
    }


    botaoFechar.addEventListener("click", () => {
        janela.close();
    });
}


const listaFavoritos = document.getElementById("lista-favoritos");

if (listaFavoritos !== null) {
    const mensagemVazia = document.getElementById("favoritos-vazio");


    function mostrarFavoritos() {
        const favoritos = lerFavoritos();
        listaFavoritos.innerHTML = ""; 

        if (favoritos.length === 0) {
            mensagemVazia.style.display = "block";
            return; 
        }
        mensagemVazia.style.display = "none";

        for (let i = 0; i < favoritos.length; i++) {
            const produto = buscarProduto(favoritos[i]);

            if (produto === null) {
                continue;  
            }

            listaFavoritos.innerHTML += `
                <article class="caixa-produto">
                    <img src="${produto.imagem}" alt="${produto.nome}">
                    <h3>${produto.nome}</h3>
                    <p>${produto.descricao}</p>
                    <span class="preco">${produto.preco}</span>
                    <div class="acoes-produto">
                        <button class="botao-remover-favorito" type="button"
                                data-product-id="${produto.id}">
                            Remover dos favoritos
                        </button>
                    </div>
                </article>
            `;
        }


        const botoesRemover = document.querySelectorAll(".botao-remover-favorito");

        for (let i = 0; i < botoesRemover.length; i++) {
            const botao = botoesRemover[i];

            botao.addEventListener("click", function () {
                const id = botao.dataset.productId;
                const produto = buscarProduto(id);

                if (confirm(`Remover "${produto.nome}" dos favoritos?`)) {
                    const lista = lerFavoritos();
                    lista.splice(lista.indexOf(id), 1);
                    salvarFavoritos(lista);
                    mostrarFavoritos(); 
                }
            });
        }
    }

    mostrarFavoritos(); 
}
