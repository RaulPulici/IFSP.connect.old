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
            const resposta = await fetch("api/cadastros.php", {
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

if (selectCurso) {
    fetch("api/cursos.php")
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
        })
        .catch((erro) => {
            if (resultado) {
                resultado.textContent = `Não foi possível carregar os cursos: ${erro.message}`;
            }
        });
}

const listaCursos = document.querySelector("#lista-cursos");

if (listaCursos) {
    fetch("../api/cursos.php")
        .then((resposta) => resposta.json())
        .then((respostaJson) => {
            if (!respostaJson.sucesso) {
                throw new Error(respostaJson.mensagem);
            }

            listaCursos.replaceChildren();

            respostaJson.dados.forEach((curso) => {
                const linha = document.createElement("tr");
                [
                    curso.sigla,
                    curso.nome,
                    curso.carga_horaria,
                    curso.modalidade,
                    curso.turno
                ].forEach((valor) => {
                    const celula = document.createElement("td");
                    celula.textContent = valor;
                    linha.appendChild(celula);
                });
                listaCursos.appendChild(linha);
            });
        })
        .catch((erro) => {
            listaCursos.innerHTML = `<tr><td colspan="5">Não foi possível carregar os cursos: ${erro.message}</td></tr>`;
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

            window.location.assign("IFSPconnect-1.html");
        } catch (erro) {
            resultadoLogin.textContent = erro.message;
        }
    });
}

const loginLink = document.querySelector(".login-link");

if (loginLink && !formLogin) {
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
                    loginLink.textContent = "Tentar sair novamente";
                    loginLink.href = "#sair";
                }
            });
        })
        .catch((erro) => {
            console.error(erro);
        });
}
