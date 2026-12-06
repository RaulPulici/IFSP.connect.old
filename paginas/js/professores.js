const docentes = [
    { nome: "Alexandra Aparecida de Souza", titulacao: "Doutora" },
    { nome: "Alexandre de Paula Franco", titulacao: "Doutor" },
    { nome: "Alexandre dos Santos Ribeiro", titulacao: "Mestre" },
    { nome: "Aline Binato Neufeld", titulacao: "Mestre" },
    { nome: "Aline Ribeiro Sabino", titulacao: "Doutora" },
    { nome: "Ana Paula Ximenes Flores", titulacao: "Mestre" },
    { nome: "André de Oliveira Guerrero", titulacao: "Mestre" },
    { nome: "Antonio Angelo de Souza Tartaglia", titulacao: "Mestre" },
    { nome: "Antonio Luis Mometti", titulacao: "Doutor" },
    { nome: "Armando Handaya", titulacao: "Doutor" },
    { nome: "Caio Cesar Jacob", titulacao: "Mestre" },
    { nome: "Carlos Otávio Schocair Mendes", titulacao: "Doutor" },
    { nome: "Claudemir Claudino Alves", titulacao: "Mestre" },
    { nome: "Cléber Silva de Oliveira", titulacao: "Doutor" },
    { nome: "Cristiane Santana Silva", titulacao: "Mestre" },
    { nome: "Cristiano Alves Pessoa", titulacao: "Mestre" },
    { nome: "Delfim Pinto Carneiro Junior", titulacao: "Doutor" },
    { nome: "Denilson Mauri", titulacao: "Mestre" },
    { nome: "Dennis Lozano Toufen", titulacao: "Doutor" },
    { nome: "Diego Azevedo Siviero", titulacao: "Doutor" },
    { nome: "Elizabete Rubliauskas Giachetti", titulacao: "Mestre" },
    { nome: "Fábio Antunes", titulacao: "Mestre" },
    { nome: "Gema Galgani Rodrigues Bezerra", titulacao: "Doutora" },
    { nome: "Giovani Fonseca Ravagnani Disperati", titulacao: "Mestre" },
    { nome: "Gisele Aparecida Alves Sanchez", titulacao: "Mestre" },
    { nome: "Glauco Aparecido de Campos", titulacao: "Doutor" },
    { nome: "Hamilton Piva Dominguez", titulacao: "Doutor" },
    { nome: "João Alves Pacheco", titulacao: "Doutor" },
    { nome: "João Victor Caetano Alves", titulacao: "Doutor" },
    { nome: "Joel Dias Saade", titulacao: "Mestre" },
    { nome: "Juliana Nicolau Santana", titulacao: "Mestre" },
    { nome: "Keth Rousbergue Maciel de Matos", titulacao: "Mestre" },
    { nome: "Leonardo Silvestre Neman", titulacao: "Mestre" },
    { nome: "Lidia Bravo De Souza", titulacao: "Mestre" },
    { nome: "Maly Magalhães Freitas", titulacao: "Doutora" },
    { nome: "Marcelo Kenji Shibuya", titulacao: "Doutor" },
    { nome: "Marcelo Squinca da Silva", titulacao: "Doutor" },
    { nome: "Márcia Cristina de Costa Trindade Cyrino", titulacao: "Doutora" },
    { nome: "Marcia Pereira", titulacao: "Mestre" },
    { nome: "Marta Cardoso Pina", titulacao: "Doutora" },
    { nome: "Mauricio Capelas", titulacao: "Doutor" },
    { nome: "Maurício Pereira da Silva", titulacao: "Mestre" },
    { nome: "Mauro Villa D'alva", titulacao: "Mestre" },
    { nome: "Milton Barreiro Junior", titulacao: "Especialista" },
    { nome: "Nemuel Geraldo da Silva", titulacao: "Especialista" },
    { nome: "Osias Baptista de Souza Filho", titulacao: "Doutor" },
    { nome: "Rafael Magno Alves", titulacao: "Mestre" },
    { nome: "Reginaldo do Prado", titulacao: "Doutor" },
    { nome: "Reginaldo Tadeu Soeiro de Faria", titulacao: "Doutor" },
    { nome: "Renara Kariny Santos de Morais", titulacao: "Doutora" },
    { nome: "Renato Bueno Domingos de Oliveira", titulacao: "Mestre" },
    { nome: "Ricardo Aparecido Rodrigues de Oliveira", titulacao: "Doutor" },
    { nome: "Ricardo Formenton", titulacao: "Doutor" },
    { nome: "Roberto Seidi Imafuku", titulacao: "Doutor" },
    { nome: "Robson Ferreira Lopes", titulacao: "Mestre" },
    { nome: "Rodrigo Aparecido de Godoi", titulacao: "Mestre" },
    { nome: "Rodrigo Campos Bortoletto", titulacao: "Doutor" },
    { nome: "Rodrigo Sislian", titulacao: "Doutor" },
    { nome: "Rogério Daniel Dantas", titulacao: "Mestre" },
    { nome: "Rogerio Homem Da Costa", titulacao: "Mestre" },
    { nome: "Rogerio Marques Ribeiro", titulacao: "Doutor" },
    { nome: "Rogério Osvaldo Chaparin", titulacao: "Doutor" },
    { nome: "Sheila Ferreira Gonçalo", titulacao: "Doutora" },
    { nome: "Thiago Schumacher Barcelos", titulacao: "Doutor" },
    { nome: "Valdemir Alves Júnior", titulacao: "Mestre" },
    { nome: "Vitor Moreira da Silva", titulacao: "Mestre" },
    { nome: "William Vieira", titulacao: "Doutor" },
    { nome: "Wilson Carlos Da Silva Junior", titulacao: "Doutor" }
];

const buscaDocente = document.querySelector("#busca-docente");
const filtroTitulacao = document.querySelector("#filtro-titulacao");
const listaDocentes = document.querySelector("#lista-docentes");
const resultadoDocentes = document.querySelector("#resultado-docentes");

if (buscaDocente && filtroTitulacao && listaDocentes && resultadoDocentes) {
    const normalizar = (texto) => texto
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLocaleLowerCase("pt-BR");

    const renderizarDocentes = () => {
        const termo = normalizar(buscaDocente.value.trim());
        const titulacaoSelecionada = filtroTitulacao.value;
        const filtrados = docentes.filter((docente) => {
            const nomeCorresponde = normalizar(docente.nome).includes(termo);
            const titulacaoCorresponde = !titulacaoSelecionada
                || docente.titulacao.startsWith(titulacaoSelecionada);

            return nomeCorresponde && titulacaoCorresponde;
        });

        listaDocentes.replaceChildren();
        filtrados.forEach((docente) => {
            const item = document.createElement("li");
            item.className = "docente-item";

            const nome = document.createElement("span");
            nome.className = "docente-nome";
            nome.textContent = docente.nome;

            const titulacao = document.createElement("span");
            titulacao.className = "docente-titulacao";
            titulacao.textContent = `Titulação: ${docente.titulacao}`;

            item.append(nome, titulacao);
            listaDocentes.appendChild(item);
        });

        resultadoDocentes.textContent = filtrados.length === docentes.length
            ? `${docentes.length} docentes listados.`
            : `${filtrados.length} de ${docentes.length} docentes encontrados.`;
    };

    buscaDocente.addEventListener("input", renderizarDocentes);
    filtroTitulacao.addEventListener("change", renderizarDocentes);
    renderizarDocentes();
}
