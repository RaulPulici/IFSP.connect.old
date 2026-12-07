const scriptUrl = document.currentScript ? document.currentScript.src : window.location.href;
const apiBase = new URL("../../api/", scriptUrl);

const menuToggle = document.querySelector(".menu-toggle");
const menu = document.querySelector(".menu");

if (menuToggle && menu) {
    menuToggle.addEventListener("click", () => {
        const aberto = menu.classList.toggle("aberto");
        menuToggle.setAttribute("aria-expanded", String(aberto));
    });
}

const formulario = document.querySelector("#form-interesse");
const resultado = document.querySelector("#resultado-formulario");

if (formulario && resultado) {
    formulario.addEventListener("submit", async (evento) => {
        evento.preventDefault();

        if (!formulario.checkValidity()) {
            formulario.reportValidity();
            return;
        }

        const dados = new FormData(formulario);
        const cursoSelect = formulario.querySelector("#curso");
        const conteudo = {
            nome: dados.get("nome"),
            email: dados.get("email"),
            idade: dados.get("idade") || null,
            data: dados.get("data") || null,
            curso_id: cursoSelect?.value ? Number(cursoSelect.value) : null,
            turno: dados.get("turno") || null,
            sugestao: dados.get("sugestao") || null,
            interesses: dados.getAll("interesse")
        };

        resultado.textContent = "Salvando cadastro...";

        try {
            const resposta = await fetch(new URL("cadastros.php", apiBase), {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(conteudo)
            });
            const respostaJson = await resposta.json();

            if (!resposta.ok || !respostaJson.sucesso) {
                throw new Error(respostaJson.mensagem || "Não foi possível salvar o cadastro.");
            }

            resultado.textContent = `Obrigado, ${conteudo.nome}! ${respostaJson.mensagem}`;
            formulario.reset();
        } catch (erro) {
            resultado.textContent = erro.message;
        }
    });
}

const selectCurso = document.querySelector("#curso");
const estadoCursos = document.querySelector("#estado-cursos");

if (selectCurso) {
    const servidorWeb = window.location.protocol === "http:" || window.location.protocol === "https:";

    if (!servidorWeb) {
        if (estadoCursos) {
            estadoCursos.textContent = "Inicie o projeto em um servidor PHP conectado ao MySQL para carregar os cursos.";
        }
    } else {
        fetch(new URL("cursos.php", apiBase))
            .then((resposta) => resposta.json())
            .then((respostaJson) => {
                if (!respostaJson.sucesso) {
                    throw new Error(respostaJson.mensagem);
                }

                selectCurso.replaceChildren(
                    new Option("Selecione um curso", "")
                );

                respostaJson.dados.forEach((curso) => {
                    selectCurso.add(
                        new Option(`${curso.sigla} - ${curso.nome}`, String(curso.id))
                    );
                });
                if (estadoCursos) {
                    estadoCursos.textContent = `${respostaJson.dados.length} cursos disponíveis.`;
                }
            })
            .catch((erro) => {
                if (estadoCursos) {
                    estadoCursos.textContent = `Não foi possível carregar os cursos: ${erro.message}`;
                }
            });
    }
}

const listaCursos = document.querySelector("#lista-cursos");

if (listaCursos) {
    const buscaCursos = document.querySelector("#busca-cursos");
    const filtroNivel = document.querySelector("#filtro-nivel");
    const filtroCampus = document.querySelector("#filtro-campus");
    const resultadoCursos = document.querySelector("#resultado-cursos");

    Promise.resolve(window.IFSP_CATALOGO)
        .then((respostaJson) => {
            if (!respostaJson || !Array.isArray(respostaJson.cursos)) {
                throw new Error("O arquivo do catálogo possui um formato inválido.");
            }

            const cursos = respostaJson.cursos;
            const normalizar = (texto) => texto
                .normalize("NFD")
                .replace(/[\u0300-\u036f]/g, "")
                .toLocaleLowerCase("pt-BR");

            if (filtroNivel) {
                const niveis = [...new Set(cursos.map((curso) => curso.nivel))]
                    .sort((a, b) => a.localeCompare(b, "pt-BR"));
                niveis.forEach((nivel) => filtroNivel.add(new Option(nivel, nivel)));
            }

            if (filtroCampus) {
                const campi = [...new Set(cursos.flatMap((curso) => curso.campi))]
                    .sort((a, b) => a.localeCompare(b, "pt-BR"));
                campi.forEach((campus) => filtroCampus.add(new Option(campus, campus)));
            }

            const renderizarCursos = () => {
                const termo = normalizar(buscaCursos ? buscaCursos.value.trim() : "");
                const nivelSelecionado = filtroNivel ? filtroNivel.value : "";
                const campusSelecionado = filtroCampus ? filtroCampus.value : "";
                const filtrados = cursos.filter((curso) => {
                    const correspondeAoTexto = normalizar(
                        `${curso.nome} ${curso.nivel} ${curso.duracao} ${curso.campi.join(" ")}`
                    ).includes(termo);
                    const correspondeAoNivel = !nivelSelecionado || curso.nivel === nivelSelecionado;
                    const correspondeAoCampus = !campusSelecionado || curso.campi.includes(campusSelecionado);

                    return correspondeAoTexto && correspondeAoNivel && correspondeAoCampus;
                });

                listaCursos.replaceChildren();
                filtrados.forEach((curso) => {
                    const linha = document.createElement("tr");
                    [
                        curso.nome,
                        curso.nivel,
                        curso.duracao,
                        curso.vagas === null ? "Não informado" : String(curso.vagas),
                        curso.campi.join(", ")
                    ].forEach((valor) => {
                        const celula = document.createElement("td");
                        celula.textContent = valor;
                        linha.appendChild(celula);
                    });
                    listaCursos.appendChild(linha);
                });

                if (filtrados.length === 0) {
                    const linha = document.createElement("tr");
                    const celula = document.createElement("td");
                    celula.colSpan = 5;
                    celula.textContent = "Nenhum curso corresponde aos filtros selecionados.";
                    linha.appendChild(celula);
                    listaCursos.appendChild(linha);
                }

                if (resultadoCursos) {
                    resultadoCursos.textContent = `${filtrados.length} de ${cursos.length} cursos encontrados.`;
                }
            };

            buscaCursos?.addEventListener("input", renderizarCursos);
            filtroNivel?.addEventListener("change", renderizarCursos);
            filtroCampus?.addEventListener("change", renderizarCursos);
            renderizarCursos();
        })
        .catch((erro) => {
            const linha = document.createElement("tr");
            const celula = document.createElement("td");
            celula.colSpan = 5;
            celula.textContent = `Não foi possível carregar os cursos: ${erro.message}`;
            linha.appendChild(celula);
            listaCursos.replaceChildren(linha);
            if (resultadoCursos) {
                resultadoCursos.textContent = "O catálogo local está indisponível.";
            }
        });
}

const formLogin = document.querySelector("#form-login");
const resultadoLogin = document.querySelector("#resultado-login");

if (formLogin && resultadoLogin) {
    formLogin.addEventListener("submit", async (evento) => {
        evento.preventDefault();

        if (!formLogin.checkValidity()) {
            formLogin.reportValidity();
            return;
        }

        const dados = new FormData(formLogin);
        resultadoLogin.textContent = "Verificando acesso...";

        try {
            const resposta = await fetch(new URL("login.php", apiBase), {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    usuario: dados.get("usuario"),
                    senha: dados.get("senha")
                })
            });
            const respostaJson = await resposta.json();

            if (!resposta.ok || !respostaJson.sucesso) {
                throw new Error(respostaJson.mensagem || "Não foi possível entrar.");
            }

            window.location.assign(new URL("index.html", window.location.href));
        } catch (erro) {
            resultadoLogin.textContent = erro.message;
        }
    });
}

const loginLink = document.querySelector(".login-link");
const servidorWeb = window.location.protocol === "http:" || window.location.protocol === "https:";

if (loginLink && !formLogin && servidorWeb) {
    fetch(new URL("sessao.php", apiBase))
        .then((resposta) => {
            if (!resposta.ok) {
                throw new Error("Não foi possível consultar a sessão.");
            }
            return resposta.json();
        })
        .then((sessao) => {
            if (!sessao.autenticado) {
                return;
            }

            loginLink.textContent = `Sair (${sessao.usuario})`;
            loginLink.href = "#sair";
            loginLink.setAttribute("aria-label", `Sair da conta de ${sessao.usuario}`);
            loginLink.addEventListener("click", async (evento) => {
                evento.preventDefault();
                loginLink.textContent = "Saindo...";

                try {
                    const resposta = await fetch(new URL("logout.php", apiBase), {
                        method: "POST"
                    });
                    const respostaJson = await resposta.json();

                    if (!resposta.ok || !respostaJson.sucesso) {
                        throw new Error(respostaJson.mensagem || "Não foi possível encerrar a sessão.");
                    }

                    window.location.reload();
                } catch (erro) {
                    loginLink.textContent = "Falha ao sair. Tente novamente.";
                    loginLink.title = erro.message;
                    loginLink.setAttribute("aria-label", erro.message);
                    loginLink.href = "#sair";
                }
            });
        })
        .catch((erro) => {
            console.error(erro);
        });
}
