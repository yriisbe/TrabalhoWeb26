document.addEventListener("DOMContentLoaded", () => {
    const STORAGE_TAREFAS = "studyflow_tarefas_v1";
    const STORAGE_DISCIPLINAS = "studyflow_disciplinas_v1";

    const form = document.getElementById("form-tarefa");
    const tituloInput = document.getElementById("titulo");
    const disciplinaInput = document.getElementById("disciplina");
    const prazoInput = document.getElementById("prazo");

        const erroTitulo = document.getElementById("erro-titulo");
        const erroDisciplina = document.getElementById("erro-disciplina");
        const erroPrazo = document.getElementById("erro-prazo");

        const mensagemBox = document.getElementById("mensagem");
        const listaTarefas = document.getElementById("lista-tarefas");

        const pendentesEl = document.getElementById("pendentes");
        const concluidasEl = document.getElementById("concluidas");
        const totalDisciplinasEl = document.getElementById("total-disciplinas");
        
        const btnExemploValido = document.getElementById("btn-exemplo-valido");
        const btnExemploInvalido = document.getElementById("btn-exemplo-invalido");
        const btnLimparDados = document.getElementById("btn-limpar-dados");

        const formDisciplina = document.getelementById("form-disciplina");
        const nomeDisciplinaInput = document.getelementById("nome-disciplina");
        const erroNomeDisciplina = document.getElementById("erro-nome-disciplina");
        const listaDisciplinasEl = document.getelementById("lista-disciplinas");

        const campoPesquisa = document.getelementById("campo-pesquisa");
        const resultadosPesquisa = document.getelementById("resultados-pesquisa");

        let tarefas = carregarStorage(STORAGE_TAREFAS, []);
        let disciplinas = carregarStorage(STORAGE_DISCIPLINAS, [
            "Desenvolvimento Web",
            "Matemática Discreta"
        ]);

        function carregarstorage(chave, fallback) {
            try {
                const raw = localstorage.getItem(chave);
                return raw ? JSON.parse(raw) : fallback;
            } catch {
                return fallback;
            }
        }

        function salvarEstado() {
            localstorage.setItem(STORAGE_TAREFAS, JSON.stringify(tarefas));
            localstorage.setItem(STORAGE_DISCIPLINAS, JSON.stringify(disciplinas));
        }

        function escapeHTML(texto) {
            const div = document.createelement("div");
            div.textContent = texto;
            return div.innerHTML;
        }

        function atualizarContadores() {
            const concluidas = tarefas.filter(t => t.concluida).length;
                        const pendentes = tarefas.length - concluidas;
                        pendentesEl.textContent = pendentes;
                        concluidasEl.textContent = concluidas;
                        totalDisciplinasEl.textContent = disciplinas.length;
        }

        function limparEstadoCampos() {
            [tituloInput, disciplinaInput,
                prazoInput].forEach(campo => {
                    campo.classList.remove("is-invalid", "is-valid");
                });
                erroTitulo.textContent = "";
                erroDisciplina.textContent = "";
                erroPrazo.textContent = "";
        }

        function marcarErro(input, erroEl, mensagem) {
            input.classList.remove("is-valid");
            input.classList.add("is-invalid");
            erroEl.textContent = mensagem;
        }

        function marcarSucesso(input, erroEl) {
            input.classList.remove("is-invalid");
            input.classList.add("is-valid");
            erroEl.textContent = "";
        }

        function obterDataHojeISO() {
            const hoje = new Date();
            const ano = hoje.getFullYear();
            const mes = String(hoje.getMonth() + 1).padStart(2, "0");
            const dia = String(hoje.getDate()).padStart(2, "0");
            return `${ano}-${mes}-${dia}`;
        }

        function formatarDataBR(dataISO) {
            if (!dataISO || !dataISO.includes("-")) return dataISO;
            const [ano, mes, dia] = dataISO.split("-");
            return `${dia}-${mes}-${ano}`;
        }

        function validarCampos() {
            const erros = [];
            const titulo = tituloInput.value.trim();
            const disciplina = disciplinaInput.value.trim();
            const prazo = prazoInput.value;

            if (!titulo) {
                const msg = "Informe o nome da tarefa.";
                marcarErro(tituloInput, erroTitulo, msg);
                erros.push(msg);
            } else if (titulo.length < 3) {
                const msg = "O nome da tarefa deve ter pelo menos 3 caracteres.";
                marcarErro(tituloInput, erroTitulo, msg);
                erros.push(msg);
            } else {
                marcarSucesso(tituloInput, erroTitulo);
            }

            if (!disciplina) {
                const msg = "Informe a disciplina relacionada.";
                marcarErro(disciplinaInput, erroDisciplina, msg);
                erros.push(msg);
            }  else if (disciplina.length < 2) {
                const msg = "A disciplina deve ter pelo menos 2 caracteres.";
                marcarErro(disciplinaInput, erroDisciplina, msg);
                erros.push(msg);
            } else {
                marcarSucesso(disciplinaInput, erroDisciplina);
            }

            const hojeISO = obterDataHojeISO();
            if (!prazo) {
                const msg = "Selecione um prazo de entrega.";
                marcarErro(prazoInput, erroPrazo, msg);
                erros.push(msg);
            } else if (prazo < hojeISO) {
                const msg = `O prazo não pode ser anterior a data de hoje (${formatarDataBR(hojeISO)}).`;
                marcarErro(prazoInput, erroPrazo, msg);
                erros.push(msg);
            } else {
                marcarSucesso(prazoInput, erroPrazo);
            }

            return erros;
        }

        functionregistrarDisciplinaSeNova(nome) {
            const limpo = nome.trim();
            if(!limpo) return;
            const existe = disciplinas.some(d => d,toLowerCase());
            if(!existe) {
                disciplinas.push(limpo);
            }
        }

        function renderizarDisciplinas() {
        sugestoesDisciplinas.innerHTML = disciplinas
            .map(d => `<option value="${escapeHTML(d)}"></option>`)
            .join("");

        if (disciplinas.length === 0) {
            listaDisciplinasEl.innerHTML = `<p class="text-muted mb-0">Nenhuma disciplina cadastrada ainda.</p>`;
            return;
        }

        listaDisciplinasEl.innerHTML = `
            <div class="d-flex flex-wrap gap-2">
                ${disciplinas.map((disc, idx) => `
                    <span class="badge rounded-pill text-bg-light border p-2 d-inline-flex align-items-center gap-2">
                        <span>${escapeHTML(disc)}</span>
                        <button type="button"
                                class="btn-close btn-sm"
                                aria-label="Remover disciplina ${escapeHTML(disc)}"
                                data-remover-disciplina="${idx}"></button>
                    </span>
                `).join("")}
            </div>
        `;
    }

        function renderizarTarefas() {
            if (tarefas.length === 0) {
                listaTarefas.innerHTML = `<p class="text-muted
                mb-0">Nenhuma tarefa cadastrada ainda.</p>`;
                atualizarContadores();
                renderizarPesquisa();
                return;
            }
        
            listaTarefas.innerHTML = tarefas.map(tarefa => `
                <div class="border rounded p-3 mb-2 d-flex
                justify-content-between align-items-center ${tarefa.concluida
                ? "bg-light" : ""}">
                <div>
                <div class="fw-bold ${tarefa.concluida ? "tarefa-concluida" : ""}">${tarefa.titulo}</div>
                <small class="text-muted">
                    Disciplina:
                    <strong>${tarefa.disciplina}</strong> | Prazo:
                    <strong>${formatarDataBR(tarefa.prazo)}</strong>
                    </small>
                    </div>
                    <div class="d-flex gap-2">
                        <button type="button" class="btn btn-sm ${tarefa.concluida ? "btn-secondary" : "btn-success"}" data-acao="toggle" data-id="${tarefa.id}">
                        ${tarefa.concluida ? "Reabrir" :
                            "Concluir"}
                            </button>
                            <button type="button" class="btn btn-sm btn-outline-danger" data-acao="remover" data-id="${tarefa.id}">
                                Excluir
                                </button>
                                </div>
                                </div>
                                `).join("");

                                atualizarContadores();
                                renderizarPesquisa();
        
        }

        // [NOVO] Filtra tarefas e disciplinas em tempo real na seção Pesquisar Conteúdo
    function renderizarPesquisa() {
        const termo = campoPesquisa.value.trim().toLowerCase();

        if (!termo) {
            resultadosPesquisa.innerHTML = `<p class="text-muted mb-0">Digite algo acima para filtrar suas tarefas e disciplinas.</p>`;
            return;
        }

        const tarefasFiltradas = tarefas.filter(t =>
            t.titulo.toLowerCase().includes(termo) ||
            t.disciplina.toLowerCase().includes(termo)
        );

        const disciplinasFiltradas = disciplinas.filter(d =>
            d.toLowerCase().includes(termo)
        );

        if (tarefasFiltradas.length === 0 && disciplinasFiltradas.length === 0) {
            resultadosPesquisa.innerHTML = `<div class="alert alert-warning mb-0">Nenhum resultado encontrado para "<strong>${escapeHTML(campoPesquisa.value.trim())}</strong>".</div>`;
            return;
        }

        let html = "";

        if (disciplinasFiltradas.length > 0) {
            html += `
                <div class="mb-3">
                    <h6 class="fw-bold text-secondary">Disciplinas encontradas (${disciplinasFiltradas.length})</h6>
                    <div class="d-flex flex-wrap gap-2">
                        ${disciplinasFiltradas.map(d => `<span class="badge bg-secondary">${escapeHTML(d)}</span>`).join("")}
                    </div>
                </div>
            `;
        }

        if (tarefasFiltradas.length > 0) {
            html += `
                <div>
                    <h6 class="fw-bold text-secondary">Tarefas encontradas (${tarefasFiltradas.length})</h6>
                    <ul class="list-group">
                        ${tarefasFiltradas.map(t => `
                            <li class="list-group-item d-flex justify-content-between align-items-center">
                                <span class="${t.concluida ? "tarefa-concluida" : ""}">
                                    <strong>${escapeHTML(t.titulo)}</strong> — <small class="text-muted">${escapeHTML(t.disciplina)}</small>
                                </span>
                                <span class="badge ${t.concluida ? "bg-success" : "bg-warning text-dark"}">
                                    ${t.concluida ? "Concluída" : "Pendente"}
                                </span>
                            </li>
                        `).join("")}
                    </ul>
                </div>
            `;
        }

        resultadosPesquisa.innerHTML = html;
    }
    
        listaTarefas.addEventListener("click", (e) => {
            const botao = e.target.closest("button[data-acao]");
            if (!botao) return;

            const id = Number(botao.dataset.id);
            const acao = botao.dataset.acao;

            if (acao === "toggle") {
                tarefas = tarefas.map(t => t.id === id ? { ...t, concluida: !t.concluida } : t);
            } else if (acao === "remover") {
                tarefas = tarefas.filter(t => t.id !== id);
            }

            renderizarTarefas();
            
            });

    form.addEventListener("submit", (e) => {
        e.preventDefault();
        const erros = validarCampos();

        if (erros.length > 0) {
            mensagemBox.innerHTML = `
                <div class="alert alert-danger mb-0" role="alert">
                    <strong>Entrada inválida! Corrija os seguintes problemas:</strong>
                    <ul class="mb-0 mt-1">
                        ${erros.map(err => `<li>${err}</li>`).join("")}
                    </ul>
                </div>
            `;
            return;
        }

        const novaTarefa = {
            id: Date.now(),
            titulo: tituloInput.value.trim(),
            disciplina: disciplinaInput.value.trim(),
            prazo: prazoInput.value,
            concluida: false
        };

        tarefas.push(novaTarefa);
        renderizarTarefas();

        mensagemBox.innerHTML = `
            <div class="alert alert-success mb-0" role="alert">
                <strong>Entrada válida! Tarefa adicionada com sucesso:</strong><br>
                Tarefa: <strong>${novaTarefa.titulo}</strong> |
                Disciplina: <strong>${novaTarefa.disciplina}</strong> |
                Prazo: <strong>${formatarDataBR(novaTarefa.prazo)}</strong>
            </div>
        `;

        form.reset();
        limparEstadoCampos();
    });

    btnExemploValido.addEventListener("click", () => {
        tituloInput.value = "Implementar validação de formulário";
        disciplinaInput.value = "Desenvolvimento Web";
        prazoInput.value = obterDataHojeISO();
        form.dispatchEvent(new Event("submit"));
    });

    btnExemploInvalido.addEventListener("click", () => {
        tituloInput.value = "A";
        disciplinaInput.value = "";
        prazoInput.value = "2020-01-01";
        form.dispatchEvent(new Event("submit"));
    });

    renderizarTarefas();
});