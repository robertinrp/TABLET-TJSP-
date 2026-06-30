const storageKey = "tjsp-pirituba-rp-v1";

const initialData = {
  processos: [
    {
      id: crypto.randomUUID(),
      tipo: "Criminal",
      autor: "Ministério Público",
      reu: "Investigado em flagrante",
      responsavel: "Juiz Plantonista",
      audiencia: "",
      status: "Protocolado",
      resumo: "Processo demonstrativo para fluxo criminal."
    },
    {
      id: crypto.randomUUID(),
      tipo: "Cível",
      autor: "Cidadão requerente",
      reu: "Empresa privada",
      responsavel: "Cartório Judicial",
      audiencia: "",
      status: "Em análise",
      resumo: "Exemplo de processo cível aguardando distribuição."
    }
  ],
  alvaras: [
    {
      id: crypto.randomUUID(),
      empresa: "Pirituba Conveniência",
      atividade: "Comércio varejista",
      responsavel: "Diretor do Cartório",
      validade: "",
      status: "Emitido",
      observacoes: "Alvará demonstrativo para publicação no Diário Oficial."
    }
  ],
  portes: [
    {
      id: crypto.randomUUID(),
      solicitante: "Cidadão requerente",
      advogado: "Advocacia RP",
      hospital: "Aguardando",
      mp: "Aguardando",
      status: "Em tramitação",
      justificativa: "Solicitação demonstrativa aguardando documentos."
    }
  ],
  cartorio: [
    {
      id: crypto.randomUUID(),
      servico: "Protocolo",
      solicitante: "Polícia Civil",
      servidor: "Escrevente",
      status: "Aberto",
      detalhes: "Registro inicial de atendimento do cartório."
    }
  ],
  diario: [
    {
      id: crypto.randomUUID(),
      categoria: "Comunicado",
      titulo: "Implantação do Tribunal de Justiça",
      responsavel: "Presidência",
      texto: "Fica instituído o painel administrativo inicial para organização das atividades jurisdicionais e administrativas.",
      data: new Date().toISOString()
    }
  ],
  fases: {
    "Fase 1": [
      ["Presidência", true],
      ["Vice-Presidência", true],
      ["Cartório", true],
      ["Ministério Público", false],
      ["Advocacia", false],
      ["Oficiais de Justiça", false],
      ["Alvarás", true],
      ["Porte de arma", true],
      ["Diário Oficial", true]
    ],
    "Fase 2": [
      ["Juízes", false],
      ["Audiências", false],
      ["Processos criminais", false],
      ["Processos cíveis", false]
    ],
    "Fase 3": [
      ["Desembargadores", false],
      ["Tribunal do Júri", false],
      ["Novas competências", false],
      ["Integração com futuros órgãos estaduais", false]
    ]
  }
};

let state = loadState();

const titles = {
  dashboard: "Painel institucional",
  processos: "Processos judiciais",
  alvaras: "Sistema de alvarás",
  porte: "Autorização para porte",
  cartorio: "Cartório Judicial",
  diario: "Diário Oficial",
  estrutura: "Estrutura organizacional",
  implantacao: "Fases de implantação"
};

document.addEventListener("DOMContentLoaded", () => {
  bindNavigation();
  bindForms();
  bindUtilities();
  renderAll();
});

function loadState() {
  const saved = localStorage.getItem(storageKey);
  if (!saved) return structuredClone(initialData);

  try {
    return JSON.parse(saved);
  } catch {
    return structuredClone(initialData);
  }
}

function saveState() {
  localStorage.setItem(storageKey, JSON.stringify(state));
  renderAll();
}

function bindNavigation() {
  document.querySelectorAll("[data-view]").forEach((button) => {
    button.addEventListener("click", () => setView(button.dataset.view));
  });

  document.querySelectorAll("[data-jump]").forEach((button) => {
    button.addEventListener("click", () => setView(button.dataset.jump));
  });
}

function setView(view) {
  document.querySelectorAll(".view").forEach((section) => {
    section.classList.toggle("active", section.id === view);
  });
  document.querySelectorAll(".nav-item").forEach((button) => {
    button.classList.toggle("active", button.dataset.view === view);
  });
  document.getElementById("viewTitle").textContent = titles[view] || titles.dashboard;
}

function bindForms() {
  bindForm("processForm", "processos");
  bindForm("permitForm", "alvaras");
  bindForm("weaponForm", "portes");
  bindForm("registryForm", "cartorio");
  bindForm("journalForm", "diario", (record) => ({ ...record, data: new Date().toISOString() }));

  document.getElementById("processSearch").addEventListener("input", renderProcesses);
}

function bindForm(formId, collection, mapRecord = (record) => record) {
  const form = document.getElementById(formId);
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(form);
    const record = Object.fromEntries(formData.entries());
    state[collection].unshift({ id: crypto.randomUUID(), ...mapRecord(record) });
    form.reset();
    saveState();
  });
}

function bindUtilities() {
  document.getElementById("exportData").addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "dados-tjsp-pirituba-rp.json";
    link.click();
    URL.revokeObjectURL(link.href);
  });

  document.getElementById("resetDemo").addEventListener("click", () => {
    if (confirm("Restaurar os dados demonstrativos e apagar cadastros atuais?")) {
      state = structuredClone(initialData);
      saveState();
    }
  });

  document.querySelectorAll("[data-print]").forEach((button) => {
    button.addEventListener("click", () => window.print());
  });
}

function renderAll() {
  renderMetrics();
  renderHearings();
  renderProcesses();
  renderPermits();
  renderWeapons();
  renderRegistry();
  renderJournal();
  renderPhases();
}

function renderMetrics() {
  const metrics = [
    ["Processos", state.processos.length],
    ["Alvarás", state.alvaras.length],
    ["Portes", state.portes.length],
    ["Publicações", state.diario.length]
  ];

  document.getElementById("metricGrid").innerHTML = metrics.map(([label, value]) => `
    <article class="metric">
      <span>${label}</span>
      <strong>${value}</strong>
    </article>
  `).join("");
}

function renderHearings() {
  const hearings = state.processos
    .filter((item) => item.audiencia)
    .sort((a, b) => new Date(a.audiencia) - new Date(b.audiencia))
    .slice(0, 4);

  const html = hearings.length ? hearings.map((item) => `
    <article>
      <strong>${escapeHtml(item.tipo)} - ${escapeHtml(item.autor)}</strong>
      <span>${formatDateTime(item.audiencia)} com ${escapeHtml(item.responsavel)}</span>
    </article>
  `).join("") : emptyMessage("Nenhuma audiência marcada.");

  document.getElementById("hearingList").innerHTML = html;
}

function renderProcesses() {
  const query = document.getElementById("processSearch")?.value?.toLowerCase() || "";
  const items = state.processos.filter((item) => JSON.stringify(item).toLowerCase().includes(query));

  document.getElementById("processList").innerHTML = items.length ? items.map((item) => recordHtml({
    title: `${item.tipo} - ${item.autor} x ${item.reu}`,
    lines: [
      `Responsável: ${item.responsavel}`,
      item.audiencia ? `Audiência: ${formatDateTime(item.audiencia)}` : "Audiência: não marcada",
      item.resumo || "Sem resumo."
    ],
    badges: [item.status, item.tipo],
    collection: "processos",
    id: item.id
  })).join("") : emptyMessage("Nenhum processo encontrado.");
}

function renderPermits() {
  document.getElementById("permitList").innerHTML = listOrEmpty(state.alvaras, (item) => recordHtml({
    title: `${item.empresa} - ${item.atividade}`,
    lines: [
      `Responsável: ${item.responsavel}`,
      item.validade ? `Validade: ${formatDate(item.validade)}` : "Validade: não informada",
      item.observacoes || "Sem observações."
    ],
    badges: [item.status],
    collection: "alvaras",
    id: item.id
  }), "Nenhum alvará registrado.");
}

function renderWeapons() {
  document.getElementById("weaponList").innerHTML = listOrEmpty(state.portes, (item) => recordHtml({
    title: item.solicitante,
    lines: [
      `Advogado: ${item.advogado}`,
      `Hospital: ${item.hospital}`,
      `Ministério Público: ${item.mp}`,
      item.justificativa || "Sem justificativa."
    ],
    badges: [item.status],
    collection: "portes",
    id: item.id
  }), "Nenhuma solicitação de porte registrada.");
}

function renderRegistry() {
  document.getElementById("registryList").innerHTML = listOrEmpty(state.cartorio, (item) => recordHtml({
    title: `${item.servico} - ${item.solicitante}`,
    lines: [
      `Servidor: ${item.servidor}`,
      item.detalhes || "Sem detalhes."
    ],
    badges: [item.status],
    collection: "cartorio",
    id: item.id
  }), "Nenhum atendimento aberto.");
}

function renderJournal() {
  document.getElementById("journalList").innerHTML = state.diario.length ? state.diario.map((item) => `
    <article class="journal">
      <strong>${escapeHtml(item.titulo)}</strong>
      <span>${escapeHtml(item.categoria)} - ${formatDateTime(item.data)} - ${escapeHtml(item.responsavel)}</span>
      <p>${escapeHtml(item.texto)}</p>
      <div class="record-actions">
        <button class="danger-button" type="button" onclick="removeRecord('diario', '${item.id}')">Excluir</button>
      </div>
    </article>
  `).join("") : emptyMessage("Nenhuma publicação no Diário Oficial.");
}

function renderPhases() {
  let total = 0;
  let done = 0;

  const html = Object.entries(state.fases).map(([phase, items]) => {
    const checks = items.map(([label, checked], index) => {
      total += 1;
      if (checked) done += 1;
      return `
        <label class="check-item">
          <input type="checkbox" ${checked ? "checked" : ""} onchange="togglePhase('${phase}', ${index})">
          <span>${escapeHtml(label)}</span>
        </label>
      `;
    }).join("");

    return `
      <article class="phase-group">
        <h3>${phase}</h3>
        <div class="check-list">${checks}</div>
      </article>
    `;
  }).join("");

  document.getElementById("phaseList").innerHTML = html;
  document.getElementById("phaseProgress").textContent = `${done} de ${total} itens concluídos`;
}

function recordHtml({ title, lines, badges, collection, id }) {
  return `
    <article class="record">
      <div class="record-main">
        <strong>${escapeHtml(title)}</strong>
        ${lines.map((line) => `<span>${escapeHtml(line)}</span>`).join("")}
        <div class="badge-row">
          ${badges.map((badge) => `<span class="badge ${badgeClass(badge)}">${escapeHtml(badge)}</span>`).join("")}
        </div>
      </div>
      <div class="record-actions">
        <button class="danger-button" type="button" onclick="removeRecord('${collection}', '${id}')">Excluir</button>
      </div>
    </article>
  `;
}

function listOrEmpty(items, mapItem, message) {
  return items.length ? items.map(mapItem).join("") : emptyMessage(message);
}

function emptyMessage(message) {
  return `<article class="record"><div class="record-main"><span>${message}</span></div></article>`;
}

function removeRecord(collection, id) {
  state[collection] = state[collection].filter((item) => item.id !== id);
  saveState();
}

function togglePhase(phase, index) {
  state.fases[phase][index][1] = !state.fases[phase][index][1];
  saveState();
}

function badgeClass(value) {
  if (["Emitido", "Autorizado", "Concluído", "Sentenciado", "Apto"].includes(value)) return "ok";
  if (["Pendente", "Em análise", "Em tramitação", "Aguardando", "Renovação"].includes(value)) return "warn";
  return "info";
}

function formatDate(value) {
  if (!value) return "";
  return new Intl.DateTimeFormat("pt-BR", { timeZone: "UTC" }).format(new Date(value));
}

function formatDateTime(value) {
  if (!value) return "";
  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short"
  }).format(new Date(value));
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
