// ==============================================================================
// CAGEPA • SCOP - Sistema de Simulação e Termos de Parcelamento
// Autenticação, Perfis (ADMIN/OPERADOR/CONSULTA), Troca de Senha no 1º Acesso,
// Recuperação de Senha, Histórico de Simulações e Histórico de Termos (.DOCX)
// ==============================================================================

const SUPABASE_URL = "https://kelcffwsvsayrccwjxok.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_raimEL8CIJKlBckm5x8T5A_E_S-Q-xV";

let supabaseClient = null;
let currentUser = null;
let currentPerfil = null; // { id, email, nome_completo, perfil, trocar_senha_primeiro_acesso, ativo }
let isOfflineDemo = false;
let isRecoveryFlow = false;
let simulacoesCache = [];
let termosCache = [];
let simulacaoSelecionada = null;
let matriculasCarregadas = [];
let workbookAtual = null;

document.addEventListener("DOMContentLoaded", () => {
  if (typeof CAGEPA_LOGO_B64 !== "undefined" && CAGEPA_LOGO_B64) {
    document.getElementById("headerLogo").src = CAGEPA_LOGO_B64;
    document.getElementById("pdfLogo").src = CAGEPA_LOGO_B64;
    const fav = document.getElementById("appFavicon");
    if (fav) fav.href = CAGEPA_LOGO_B64;
  }

  popularDatalistPrefeituras();
  atualizarDataHoje();
  limparTodosFormularios();

  if (SUPABASE_URL.startsWith("https://") && !SUPABASE_URL.includes("SEU-PROJETO")) {
    supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

    supabaseClient.auth.onAuthStateChange(async (event, session) => {
      if (event === "PASSWORD_RECOVERY" && session) {
        isRecoveryFlow = true;
        currentUser = session.user;
        exibirTelaTrocaObrigatoriaSenha("Redefinição de Senha", "Crie sua nova senha pessoal para concluir a recuperação de acesso.");
      }
    });

    verificarSessaoAtiva();
  }
});

// ==============================================================================
// LIMPEZA DE FORMULÁRIOS E RESET DE ESTADO ENTRE SESSÕES / NOVAS SIMULAÇÕES
// ==============================================================================
function iniciarNovaSimulacao() {
  const form = document.getElementById("formSimulacao");
  if (form) form.reset();

  const ids = [
    "prefeituraSearch", "simCodPref", "simNomePref", "simPeriodo",
    "simHistorico", "simAcrescimos", "simDescontoPct", "simEntrada",
    "simParcelas", "simJurosPct", "simObs"
  ];
  ids.forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = "";
  });

  const fb = document.getElementById("simSaveFeedback");
  if (fb) fb.innerHTML = "";

  simulacaoSelecionada = null;
  recalcularSimulacao();

  const searchInput = document.getElementById("prefeituraSearch");
  if (searchInput) searchInput.focus();
}

function limparFormularioTermo() {
  const form = document.getElementById("formTermo");
  if (form) form.reset();

  const textIds = [
    "tPrefNome", "tPrefCod", "tPrefCnpj",
    "tPrefeitoNome", "tPrefeitoCpf", "tPrefeitoRg", "tPrefeitoEndereco", "tPrefTelefone",
    "tBbAgencia", "tBbConta", "tBbCidade", "tIdentificadorBb", "tDiaDebito", "tMesInicio",
    "tGuiaEntrada", "tDataEntrada", "tPeriodoExtenso", "tResolucaoRefis", "tResolucaoDir",
    "tDirPresidente", "tDirPresidenteQualificacao", "tDirPresidenteRg", "tDirPresidenteCpf",
    "tDirComercial", "tDirComercialQualificacao", "tDirComercialRg", "tDirComercialCpf",
    "tNumProcesso", "tVaraJudicial", "tValorHonorarios"
  ];
  textIds.forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = "";
  });

  const formaHon = document.getElementById("tFormaHonorarios");
  if (formaHon) {
    formaHon.value = "transferência bancária designada para a assessoria jurídica da CAGEPA";
  }

  const chkAcao = document.getElementById("tTemAcaoJudicial");
  if (chkAcao) chkAcao.checked = false;
  const chkHon = document.getElementById("tTemHonorarios");
  if (chkHon) chkHon.checked = false;
  toggleCamposJudiciais();

  const selPres = document.getElementById("tDirPresidenteCondicao");
  if (selPres) selPres.value = "";
  const selCom = document.getElementById("tDirComercialCondicao");
  if (selCom) selCom.value = "";

  const dtInput = document.getElementById("tDataAssinatura");
  if (dtInput) dtInput.value = "";

  matriculasCarregadas = [];
  workbookAtual = null;

  const fileInput = document.getElementById("excelMatriculasInput");
  if (fileInput) fileInput.value = "";

  const sheetBox = document.getElementById("sheetSelectorBox");
  if (sheetBox) sheetBox.style.display = "none";
  const sheetSel = document.getElementById("excelSheetSelect");
  if (sheetSel) sheetSel.innerHTML = "";

  const badge = document.getElementById("matriculasBadge");
  if (badge) badge.textContent = "0 matrículas carregadas";
  const summary = document.getElementById("matriculasSummary");
  if (summary) summary.innerHTML = "";
  const table = document.getElementById("matriculasPreviewTable");
  if (table) table.style.display = "none";
  const tbody = document.getElementById("matriculasTableBody");
  if (tbody) tbody.innerHTML = "";
  const termoFb = document.getElementById("termoFeedback");
  if (termoFb) termoFb.innerHTML = "";

  const banner = document.getElementById("termoSimBanner");
  if (banner) {
    banner.innerHTML = `Selecione uma simulação aprovada na aba <strong>2. Simulações Registradas</strong> ou preencha abaixo. Os campos repetidos ao longo do Termo, da Autorização de Débito e do Formulário BB serão preenchidos automaticamente de uma só vez.`;
  }
}

function limparFormularioAdmin() {
  const form = document.getElementById("formAdminCreateUser");
  if (form) form.reset();

  const uName = document.getElementById("newUserName");
  if (uName) uName.value = "";
  const uEmail = document.getElementById("newUserEmail");
  if (uEmail) uEmail.value = "";
  const uPwd = document.getElementById("newUserTempPwd");
  if (uPwd) uPwd.value = "";
  const uRole = document.getElementById("newUserRole");
  if (uRole) uRole.value = "OPERADOR";
  const uForce = document.getElementById("newUserForceChange");
  if (uForce) uForce.checked = true;

  const fb = document.getElementById("adminCreateFeedback");
  if (fb) fb.innerHTML = "";
}

function limparTodosFormularios() {
  simulacaoSelecionada = null;
  iniciarNovaSimulacao();
  limparFormularioTermo();
  limparFormularioAdmin();
  atualizarDataHoje();
}

// ==============================================================================
// AUTENTICAÇÃO, PRIMEIRO ACESSO, PERFIS E RECUPERAÇÃO DE SENHA
// ==============================================================================
async function verificarSessaoAtiva() {
  if (!supabaseClient) return;
  const { data: { session } } = await supabaseClient.auth.getSession();
  if (session && session.user && !isRecoveryFlow) {
    currentUser = session.user;
    await carregarPerfilEEntrar();
  }
}

async function handleLogin(event) {
  event.preventDefault();
  const email = document.getElementById("loginEmail").value.trim();
  const password = document.getElementById("loginPassword").value;
  const alertBox = document.getElementById("loginAlert");
  alertBox.style.display = "none";

  if (!supabaseClient) {
    showAlert(alertBox, "Configure SUPABASE_URL e SUPABASE_ANON_KEY no arquivo app.js ou use o Modo Demonstração Local.", "danger");
    return;
  }

  const { data, error } = await supabaseClient.auth.signInWithPassword({ email, password });
  if (error) {
    showAlert(alertBox, "Falha na autenticação: E-mail ou senha inválidos.", "danger");
    return;
  }

  document.getElementById("loginPassword").value = "";
  currentUser = data.user;
  await carregarPerfilEEntrar();
}

async function carregarPerfilEEntrar() {
  const alertBox = document.getElementById("loginAlert");

  const { data: perfis, error } = await supabaseClient.rpc("get_meu_perfil");
  const perfil = perfis && perfis.length ? perfis[0] : null;

  if (error || !perfil) {
    await supabaseClient.auth.signOut();
    showAlert(alertBox, "Usuário sem perfil vinculado na tabela perfis_usuarios. Solicite liberação ao Administrador SCOP.", "danger");
    return;
  }

  if (!perfil.ativo) {
    await supabaseClient.auth.signOut();
    showAlert(alertBox, "Seu acesso está desativado. Entre em contato com o Administrador SCOP.", "danger");
    return;
  }

  currentPerfil = perfil;

  if (perfil.trocar_senha_primeiro_acesso) {
    exibirTelaTrocaObrigatoriaSenha(
      "Primeiro Acesso • Defina sua Senha Pessoal",
      "Você acessou com uma senha genérica/temporária. Por segurança, defina uma senha pessoal para liberar o sistema."
    );
    return;
  }

  ativarInterfaceAutenticada(perfil.nome_completo || perfil.email, perfil.perfil, false);
}

function exibirTelaTrocaObrigatoriaSenha(titulo, subtitulo) {
  document.getElementById("loginSection").style.display = "none";
  document.getElementById("appMain").style.display = "none";
  document.getElementById("forcePasswordSection").style.display = "flex";
  document.getElementById("pwdChangeTitle").textContent = titulo;
  document.getElementById("pwdChangeSubtitle").textContent = subtitulo;
}

async function handleUpdatePassword(event) {
  event.preventDefault();
  const p1 = document.getElementById("newPersonalPassword").value;
  const p2 = document.getElementById("confirmPersonalPassword").value;
  const alertBox = document.getElementById("pwdChangeAlert");
  alertBox.style.display = "none";

  if (p1 !== p2) {
    showAlert(alertBox, "As senhas digitadas não conferem.", "danger");
    return;
  }

  if (p1.length < 8) {
    showAlert(alertBox, "A nova senha pessoal deve ter no mínimo 8 caracteres.", "danger");
    return;
  }

  const { data: userData, error } = await supabaseClient.auth.updateUser({ password: p1 });
  if (error) {
    showAlert(alertBox, "Erro ao atualizar senha: " + error.message, "danger");
    return;
  }

  const userObj = (userData && userData.user) || currentUser;
  if (userObj) {
    const { error: updErr } = await supabaseClient
      .from("perfis_usuarios")
      .update({ trocar_senha_primeiro_acesso: false, updated_at: new Date().toISOString() })
      .eq("id", userObj.id);

    if (updErr) {
      showAlert(alertBox, "Senha alterada, mas falhou ao atualizar status do perfil: " + updErr.message, "danger");
      return;
    }
  }

  document.getElementById("newPersonalPassword").value = "";
  document.getElementById("confirmPersonalPassword").value = "";
  document.getElementById("forcePasswordSection").style.display = "none";
  isRecoveryFlow = false;

  await carregarPerfilEEntrar();
}

function toggleRecoveryMode(showRecovery) {
  const alertBox = document.getElementById("loginAlert");
  alertBox.style.display = "none";
  document.getElementById("loginForm").style.display = showRecovery ? "none" : "block";
  document.getElementById("recoveryForm").style.display = showRecovery ? "block" : "none";
  document.getElementById("authCardTitle").textContent = showRecovery
    ? "Recuperar Senha • SCOP"
    : "Acesso Restrito • SCOP / GECB";
  document.getElementById("authCardSubtitle").textContent = showRecovery
    ? "Enviaremos um link seguro para você cadastrar uma nova senha."
    : "Autentique-se com suas credenciais institucionais.";
}

async function handlePasswordRecovery(event) {
  event.preventDefault();
  const email = document.getElementById("recoveryEmail").value.trim();
  const alertBox = document.getElementById("loginAlert");

  if (!supabaseClient) {
    showAlert(alertBox, "Configure o Supabase para utilizar o envio de e-mail de recuperação.", "danger");
    return;
  }

  const redirectUrl = window.location.origin + window.location.pathname;
  const { error } = await supabaseClient.auth.resetPasswordForEmail(email, { redirectTo: redirectUrl });

  if (error) {
    showAlert(alertBox, "Não foi possível enviar o e-mail: " + error.message, "danger");
    return;
  }

  showAlert(alertBox, "Se o e-mail estiver cadastrado, você receberá em instantes um link para redefinir sua senha.", "success");
}

function enterOfflineDemo() {
  isOfflineDemo = true;
  currentUser = { id: "demo-local", email: "admin.demo@cagepa.pb.gov.br" };
  currentPerfil = {
    id: "demo-local",
    email: "admin.demo@cagepa.pb.gov.br",
    nome_completo: "Administrador Demo (Local)",
    perfil: "ADMIN",
    trocar_senha_primeiro_acesso: false,
    ativo: true
  };
  ativarInterfaceAutenticada("Admin Demo (Local)", "ADMIN", true);
}

function ativarInterfaceAutenticada(label, role, demo) {
  limparTodosFormularios();
  switchTab("tabSimulador");

  document.getElementById("loginSection").style.display = "none";
  document.getElementById("forcePasswordSection").style.display = "none";
  document.getElementById("appMain").style.display = "block";
  document.getElementById("btnLogout").style.display = "inline-flex";
  document.getElementById("userEmailLabel").textContent = label;

  const profileBadge = document.getElementById("userProfileBadge");
  profileBadge.textContent = `Perfil: ${role}`;
  profileBadge.style.display = "inline-block";

  const badge = document.getElementById("connectionBadge");
  badge.textContent = demo ? "Armazenamento Local" : "Conectado • RLS Ativo";

  const isAdmin = role === "ADMIN";
  const isConsulta = role === "CONSULTA";

  document.getElementById("tabBtnAdmin").style.display = isAdmin ? "inline-flex" : "none";
  document.getElementById("btnSalvarSimulacao").style.display = isConsulta ? "none" : "inline-flex";
  document.getElementById("btnGerarTermo").style.display = isConsulta ? "none" : "inline-flex";

  if (isAdmin) carregarUsuariosAdmin();
  carregarSimulacoes();
  carregarHistoricoTermos();
}

async function logoutUser() {
  if (supabaseClient && !isOfflineDemo) {
    await supabaseClient.auth.signOut();
  }
  currentUser = null;
  currentPerfil = null;
  isOfflineDemo = false;
  simulacoesCache = [];
  termosCache = [];

  limparTodosFormularios();
  const loginEmail = document.getElementById("loginEmail");
  if (loginEmail) loginEmail.value = "";
  const loginPwd = document.getElementById("loginPassword");
  if (loginPwd) loginPwd.value = "";

  document.getElementById("appMain").style.display = "none";
  document.getElementById("forcePasswordSection").style.display = "none";
  document.getElementById("loginSection").style.display = "flex";
  document.getElementById("btnLogout").style.display = "none";
  document.getElementById("userProfileBadge").style.display = "none";
  document.getElementById("userEmailLabel").textContent = "";
  document.getElementById("connectionBadge").textContent = "Aguardando Autenticação";
}

function switchTab(tabId) {
  document.querySelectorAll(".tab-btn").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.tab === tabId);
  });
  document.querySelectorAll(".tab-panel").forEach(panel => {
    panel.classList.toggle("active", panel.id === tabId);
  });
  if (tabId === "tabHistorico") carregarSimulacoes();
  if (tabId === "tabTermo") atualizarResumoTermo();
  if (tabId === "tabHistoricoTermos") carregarHistoricoTermos();
  if (tabId === "tabAdmin") {
    limparFormularioAdmin();
    carregarUsuariosAdmin();
  }
}

// ==============================================================================
// MÓDULO 5: ADMINISTRAÇÃO DE USUÁRIOS E PERFIS (APENAS ADMIN)
// ==============================================================================
async function handleAdminCreateUser(event) {
  event.preventDefault();
  const fb = document.getElementById("adminCreateFeedback");
  const nome_completo = document.getElementById("newUserName").value.trim();
  const email = document.getElementById("newUserEmail").value.trim().toLowerCase();
  const perfil = document.getElementById("newUserRole").value;
  const senha_temporaria = document.getElementById("newUserTempPwd").value;
  const forcar_troca = document.getElementById("newUserForceChange").checked;

  if (isOfflineDemo) {
    const users = JSON.parse(localStorage.getItem("cagepa_scop_demo_users") || "[]");
    users.push({
      id: "u-" + Date.now(),
      nome_completo,
      email,
      perfil,
      trocar_senha_primeiro_acesso: forcar_troca,
      ativo: true
    });
    localStorage.setItem("cagepa_scop_demo_users", JSON.stringify(users));
    limparFormularioAdmin();
    fb.innerHTML = `<div class="alert alert-success">Usuário <strong>${escapeHTML(nome_completo)}</strong> cadastrado no modo local!</div>`;
    carregarUsuariosAdmin();
    return;
  }

  fb.innerHTML = `<div class="alert alert-info">Criando usuário com segurança no Supabase Auth...</div>`;

  const { data: { session } } = await supabaseClient.auth.getSession();
  const invokeOptions = {
    body: { email, nome_completo, perfil, senha_temporaria, forcar_troca }
  };
  if (session && session.access_token) {
    invokeOptions.headers = {
      Authorization: `Bearer ${session.access_token}`
    };
  }

  const { data, error } = await supabaseClient.functions.invoke("criar-usuario-scop", invokeOptions);

  if (error || (data && (data.error || data.ok === false))) {
    let msg = (data && data.error) || (error && error.message) || "Erro desconhecido";
    if (error && error.context) {
      try {
        const errBody = await error.context.json();
        if (errBody && errBody.error) msg = errBody.error;
      } catch (_) {}
    }
    fb.innerHTML = `<div class="alert alert-danger">Erro ao cadastrar usuário: ${escapeHTML(msg)}</div>`;
    return;
  }

  limparFormularioAdmin();
  fb.innerHTML = `<div class="alert alert-success">Usuário <strong>${escapeHTML(nome_completo)}</strong> (${escapeHTML(email)}) criado com sucesso! Senha inicial: <code>${escapeHTML(senha_temporaria)}</code>.</div>`;
  carregarUsuariosAdmin();
}

async function carregarUsuariosAdmin() {
  const tbody = document.getElementById("adminUsersTableBody");
  if (!tbody) return;

  let usuarios = [];
  if (isOfflineDemo) {
    usuarios = JSON.parse(localStorage.getItem("cagepa_scop_demo_users") || "[]");
  } else if (supabaseClient) {
    const { data, error } = await supabaseClient
      .from("perfis_usuarios")
      .select("*")
      .order("created_at", { ascending: false });
    if (!error && data) usuarios = data;
  }

  if (!usuarios.length) {
    tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; color:#64748B; padding:18px;">Nenhum usuário listado ainda.</td></tr>`;
    return;
  }

  tbody.innerHTML = usuarios.map(u => `
    <tr>
      <td><strong>${escapeHTML(u.nome_completo)}</strong></td>
      <td>${escapeHTML(u.email)}</td>
      <td>
        <select onchange="alterarPerfilUsuario('${escapeHTML(u.id)}', this.value)" style="padding:4px 8px; border-radius:6px; border:1px solid #CBD5E1;">
          <option value="ADMIN" ${u.perfil === "ADMIN" ? "selected" : ""}>ADMIN</option>
          <option value="OPERADOR" ${u.perfil === "OPERADOR" ? "selected" : ""}>OPERADOR</option>
          <option value="CONSULTA" ${u.perfil === "CONSULTA" ? "selected" : ""}>CONSULTA</option>
        </select>
      </td>
      <td>${u.trocar_senha_primeiro_acesso ? "Sim (Obrigatória)" : "Não"}</td>
      <td>
        <span class="status-pill ${u.ativo ? "status-ESCOLHIDA" : "status-EM_NEGOCIACAO"}">
          ${u.ativo ? "Ativo" : "Bloqueado"}
        </span>
      </td>
      <td style="display:flex; gap:6px; flex-wrap:wrap;">
        <button class="btn btn-sm btn-outline" onclick="forcarTrocaSenhaUsuario('${escapeHTML(u.id)}')">Forçar 1º Acesso</button>
        <button class="btn btn-sm btn-outline" onclick="alternarStatusUsuario('${escapeHTML(u.id)}', ${!u.ativo})">
          ${u.ativo ? "Bloquear" : "Reativar"}
        </button>
      </td>
    </tr>
  `).join("");
}

async function alterarPerfilUsuario(userId, novoPerfil) {
  if (isOfflineDemo) {
    const users = JSON.parse(localStorage.getItem("cagepa_scop_demo_users") || "[]");
    users.forEach(u => { if (u.id === userId) u.perfil = novoPerfil; });
    localStorage.setItem("cagepa_scop_demo_users", JSON.stringify(users));
    return;
  }
  await supabaseClient.from("perfis_usuarios").update({ perfil: novoPerfil, updated_at: new Date().toISOString() }).eq("id", userId);
}

async function forcarTrocaSenhaUsuario(userId) {
  if (isOfflineDemo) {
    const users = JSON.parse(localStorage.getItem("cagepa_scop_demo_users") || "[]");
    users.forEach(u => { if (u.id === userId) u.trocar_senha_primeiro_acesso = true; });
    localStorage.setItem("cagepa_scop_demo_users", JSON.stringify(users));
    carregarUsuariosAdmin();
    return;
  }
  await supabaseClient.from("perfis_usuarios").update({ trocar_senha_primeiro_acesso: true, updated_at: new Date().toISOString() }).eq("id", userId);
  carregarUsuariosAdmin();
}

async function alternarStatusUsuario(userId, novoStatus) {
  if (isOfflineDemo) {
    const users = JSON.parse(localStorage.getItem("cagepa_scop_demo_users") || "[]");
    users.forEach(u => { if (u.id === userId) u.ativo = novoStatus; });
    localStorage.setItem("cagepa_scop_demo_users", JSON.stringify(users));
    carregarUsuariosAdmin();
    return;
  }
  await supabaseClient.from("perfis_usuarios").update({ ativo: novoStatus, updated_at: new Date().toISOString() }).eq("id", userId);
  carregarUsuariosAdmin();
}

// ==============================================================================
// MÓDULO 1: SIMULADOR FINANCEIRO & PDF INSTITUCIONAL
// ==============================================================================
function popularDatalistPrefeituras() {
  const dl = document.getElementById("prefeiturasDatalist");
  if (!dl || typeof PREFEITURAS_PB === "undefined") return;
  dl.innerHTML = PREFEITURAS_PB.map(p => {
    const label = p.cod ? `${p.cod} - ${p.nome}` : p.nome;
    return `<option value="${escapeHTML(label)}"></option>`;
  }).join("");
}

function onPrefeituraInput() {
  const val = document.getElementById("prefeituraSearch").value.trim().toUpperCase();
  if (typeof PREFEITURAS_PB === "undefined") return;
  const match = PREFEITURAS_PB.find(p => {
    const full = p.cod ? `${p.cod} - ${p.nome}` : p.nome;
    return full.toUpperCase() === val || p.nome.toUpperCase() === val || (p.cod && p.cod === val);
  });
  if (match) {
    document.getElementById("simCodPref").value = match.cod || "";
    document.getElementById("simNomePref").value = match.nome;
    recalcularSimulacao();
  }
}

function calcularValores() {
  const historico = Math.max(0, parseFloat(document.getElementById("simHistorico").value) || 0);
  const acrescimos = Math.max(0, parseFloat(document.getElementById("simAcrescimos").value) || 0);
  const descontoPct = Math.min(100, Math.max(0, parseFloat(document.getElementById("simDescontoPct").value) || 0));
  const entrada = Math.max(0, parseFloat(document.getElementById("simEntrada").value) || 0);
  const parcelas = Math.max(1, parseInt(document.getElementById("simParcelas").value, 10) || 1);
  const jurosPct = Math.max(0, parseFloat(document.getElementById("simJurosPct").value) || 0);

  const total = round2(historico + acrescimos);
  const valorDesconto = round2((acrescimos * descontoPct) / 100);
  const comDesconto = round2(total - valorDesconto);
  const saldoParcelar = round2(Math.max(0, comDesconto - entrada));

  const taxaMensal = jurosPct / 100;
  let valorParcela = 0;
  if (saldoParcelar > 0) {
    if (taxaMensal === 0) {
      valorParcela = round2(saldoParcelar / parcelas);
    } else {
      const fator = Math.pow(1 + taxaMensal, parcelas);
      valorParcela = round2(saldoParcelar * ((taxaMensal * fator) / (fator - 1)));
    }
  }

  const saldoFinalReceber = round2(entrada + valorParcela * parcelas);

  return {
    prefeitura_cod: document.getElementById("simCodPref").value.trim() || "—",
    prefeitura_nome: (document.getElementById("simNomePref").value.trim() || "MUNICÍPIO NÃO INFORMADO").toUpperCase(),
    periodo_debito: document.getElementById("simPeriodo").value.trim() || "—",
    valor_historico: historico,
    valor_acrescimos: acrescimos,
    valor_total: total,
    percentual_desconto: descontoPct,
    valor_desconto: valorDesconto,
    valor_com_desconto: comDesconto,
    valor_entrada: entrada,
    saldo_parcelar: saldoParcelar,
    num_parcelas: parcelas,
    taxa_juros: jurosPct,
    valor_parcela: valorParcela,
    saldo_final_receber: saldoFinalReceber,
    observacoes: document.getElementById("simObs").value.trim()
  };
}

function recalcularSimulacao() {
  const c = calcularValores();
  document.getElementById("prevPrefNome").textContent = c.prefeitura_nome;
  document.getElementById("prevPrefCod").textContent = c.prefeitura_cod;
  document.getElementById("prevPeriodo").textContent = c.periodo_debito;
  document.getElementById("prevHistorico").textContent = formatBRL(c.valor_historico);
  document.getElementById("prevAcrescimos").textContent = formatBRL(c.valor_acrescimos);
  document.getElementById("prevTotal").textContent = formatBRL(c.valor_total);
  document.getElementById("prevDescontoPct").textContent = formatPct(c.percentual_desconto) + "%";
  document.getElementById("prevDescontoVal").textContent = "- " + formatBRL(c.valor_desconto);
  document.getElementById("prevComDesconto").textContent = formatBRL(c.valor_com_desconto);
  document.getElementById("prevEntrada").textContent = formatBRL(c.valor_entrada);
  document.getElementById("prevSaldoParcelar").textContent = formatBRL(c.saldo_parcelar);
  document.getElementById("prevParcelas").textContent = c.num_parcelas;
  document.getElementById("prevValorParcela").textContent = formatBRL(c.valor_parcela);
  document.getElementById("prevJuros").textContent = formatPct(c.taxa_juros) + "% a.m.";
  const elSaldoFinal = document.getElementById("prevSaldoFinal");
  if (elSaldoFinal) elSaldoFinal.textContent = formatBRL(c.saldo_final_receber);
}

function atualizarDataHoje() {
  const opcoes = { weekday: "long", year: "numeric", month: "long", day: "numeric" };
  const elHoje = document.getElementById("prevDataHoje");
  if (elHoje) elHoje.textContent = new Date().toLocaleDateString("pt-BR", opcoes);
}

function imprimirSimulacaoPDF() {
  recalcularSimulacao();
  const c = calcularValores();
  const origTitle = document.title;
  document.title = `Simulação ${c.prefeitura_nome} - ${new Date().toLocaleDateString("pt-BR").replace(/\//g, "")}`;
  window.print();
  document.title = origTitle;
}

async function salvarSimulacao() {
  const c = calcularValores();
  const fb = document.getElementById("simSaveFeedback");

  if (!c.prefeitura_nome || c.prefeitura_nome === "MUNICÍPIO NÃO INFORMADO") {
    fb.innerHTML = `<div class="alert alert-danger">Informe a Prefeitura antes de registrar a simulação.</div>`;
    return;
  }

  const nomeAutor = (currentPerfil && currentPerfil.nome_completo) || (currentUser && currentUser.email) || "Usuário SCOP";
  const emailAutor = currentUser ? currentUser.email : "desconhecido";

  const payload = {
    ...c,
    prefeitura_cod: c.prefeitura_cod === "—" ? "S/N" : c.prefeitura_cod,
    periodo_debito: c.periodo_debito === "—" ? "-" : c.periodo_debito,
    status: "EM_NEGOCIACAO",
    created_by_nome: nomeAutor,
    created_by_email: emailAutor
  };

  if (isOfflineDemo) {
    const lista = JSON.parse(localStorage.getItem("cagepa_scop_simulacoes") || "[]");
    payload.id = "local-" + Date.now();
    payload.created_at = new Date().toISOString();
    lista.unshift(payload);
    localStorage.setItem("cagepa_scop_simulacoes", JSON.stringify(lista));
    fb.innerHTML = `<div class="alert alert-success">Simulação registrada localmente com sucesso!</div>`;
    carregarSimulacoes();
    return;
  }

  const { error } = await supabaseClient.from("simulacoes").insert([payload]);
  if (error) {
    fb.innerHTML = `<div class="alert alert-danger">Erro ao salvar no banco: ${escapeHTML(error.message)}</div>`;
    return;
  }

  fb.innerHTML = `<div class="alert alert-success">Simulação registrada com sucesso no banco de dados!</div>`;
  carregarSimulacoes();
}

// ==============================================================================
// MÓDULO 2: HISTÓRICO & SELEÇÃO DA PROPOSTA APROVADA (SIMULAÇÕES)
// ==============================================================================
async function carregarSimulacoes() {
  if (isOfflineDemo) {
    simulacoesCache = JSON.parse(localStorage.getItem("cagepa_scop_simulacoes") || "[]");
    renderHistorico();
    return;
  }

  if (!supabaseClient) return;
  const { data, error } = await supabaseClient
    .from("simulacoes")
    .select("*")
    .order("created_at", { ascending: false });

  if (!error && data) {
    simulacoesCache = data;
    renderHistorico();
  }
}

function renderHistorico() {
  const tbody = document.getElementById("historicoTableBody");
  if (!tbody) return;

  const filtroPref = (document.getElementById("filtroPrefeitura").value || "").toUpperCase();
  const filtroSt = document.getElementById("filtroStatus").value;
  const isConsulta = currentPerfil && currentPerfil.perfil === "CONSULTA";

  const filtradas = simulacoesCache.filter(s => {
    const autor = (s.created_by_nome || s.created_by_email || "").toUpperCase();
    const matchPref = !filtroPref
      || (s.prefeitura_nome || "").toUpperCase().includes(filtroPref)
      || String(s.prefeitura_cod || "").includes(filtroPref)
      || autor.includes(filtroPref);
    const matchSt = !filtroSt || s.status === filtroSt;
    return matchPref && matchSt;
  });

  if (!filtradas.length) {
    tbody.innerHTML = `<tr><td colspan="12" style="text-align:center; color:#64748B; padding:20px;">Nenhuma simulação encontrada.</td></tr>`;
    return;
  }

  tbody.innerHTML = filtradas.map(s => {
    const dt = new Date(s.created_at).toLocaleString("pt-BR", {
      day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit"
    });
    const autorExibicao = s.created_by_nome || s.created_by_email || "—";
    const dividaTotal = s.valor_total != null
      ? Number(s.valor_total)
      : round2(Number(s.valor_historico || 0) + Number(s.valor_acrescimos || 0));

    const statusLabels = {
      EM_NEGOCIACAO: "Em Negociação",
      ESCOLHIDA: "Escolhida / Aprovada",
      TERMO_GERADO: "Termo Gerado"
    };

    const btnAcao = isConsulta
      ? `<span style="font-size:0.8rem; color:#64748B;">Somente leitura</span>`
      : `<button class="btn btn-sm btn-success" onclick="selecionarComoEscolhida('${escapeHTML(s.id)}')">Selecionar p/ Termo</button>`;

    return `
      <tr>
        <td style="white-space:nowrap;">${escapeHTML(dt)}</td>
        <td><strong>${escapeHTML(autorExibicao)}</strong></td>
        <td><strong>${escapeHTML(s.prefeitura_nome)}</strong><br><small style="color:#64748B;">Cód: ${escapeHTML(s.prefeitura_cod)}</small></td>
        <td>${escapeHTML(s.periodo_debito || "—")}</td>
        <td>${formatBRL(dividaTotal)}</td>
        <td>${formatPct(s.percentual_desconto)}%</td>
        <td><strong>${formatBRL(s.valor_com_desconto)}</strong></td>
        <td>${formatBRL(s.valor_entrada)}</td>
        <td><strong>${s.num_parcelas}x</strong> de ${formatBRL(s.valor_parcela)}</td>
        <td>${formatPct(s.taxa_juros)}%</td>
        <td><span class="status-pill status-${escapeHTML(s.status)}">${statusLabels[s.status] || escapeHTML(s.status)}</span></td>
        <td>${btnAcao}</td>
      </tr>
    `;
  }).join("");
}

async function selecionarComoEscolhida(simId) {
  const sim = simulacoesCache.find(x => x.id === simId);
  if (!sim) return;

  if (isOfflineDemo) {
    simulacoesCache.forEach(x => { if (x.id === simId) x.status = "ESCOLHIDA"; });
    localStorage.setItem("cagepa_scop_simulacoes", JSON.stringify(simulacoesCache));
  } else if (supabaseClient) {
    await supabaseClient.from("simulacoes").update({ status: "ESCOLHIDA", updated_at: new Date().toISOString() }).eq("id", simId);
  }

  simulacaoSelecionada = { ...sim, status: "ESCOLHIDA" };

  document.getElementById("tPrefNome").value = sim.prefeitura_nome;
  document.getElementById("tPrefCod").value = sim.prefeitura_cod;
  document.getElementById("tPeriodoExtenso").value = converterPeriodoParaExtenso(sim.periodo_debito || "");
  atualizarIdentificadorBB();

  switchTab("tabTermo");
}

function atualizarIdentificadorBB() {
  const cod = document.getElementById("tPrefCod").value.trim();
  if (cod) {
    document.getElementById("tIdentificadorBb").value = "9999" + cod;
  }
}

// ==============================================================================
// MÓDULO 3: CLÁUSULAS CONDICIONAIS, UPLOAD EXCEL E GERAÇÃO DO TERMO (.DOCX)
// ==============================================================================
function toggleCamposJudiciais() {
  const temAcao = document.getElementById("tTemAcaoJudicial")?.checked;
  const temHon = document.getElementById("tTemHonorarios")?.checked;
  const boxAcao = document.getElementById("boxAcaoJudicial");
  const boxHon = document.getElementById("boxHonorarios");
  if (boxAcao) boxAcao.style.display = temAcao ? "grid" : "none";
  if (boxHon) boxHon.style.display = temHon ? "grid" : "none";
}

function handleExcelMatriculas(event) {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function(e) {
    const data = new Uint8Array(e.target.result);
    workbookAtual = XLSX.read(data, { type: "array" });

    // Filtra abas que contenham dados detalhados (ignora aba resumo se houver abas com matrículas)
    const abasValidas = workbookAtual.SheetNames.filter(nome => {
      const ws = workbookAtual.Sheets[nome];
      const matrix = XLSX.utils.sheet_to_json(ws, { header: 1, defval: "" });
      return matrix.length > 2;
    });

    const sheetBox = document.getElementById("sheetSelectorBox");
    const sheetSel = document.getElementById("excelSheetSelect");

    if (abasValidas.length > 1 && sheetBox && sheetSel) {
      sheetSel.innerHTML = abasValidas
        .map(nome => `<option value="${escapeHTML(nome)}">${escapeHTML(nome)}</option>`)
        .join("");
      sheetBox.style.display = "flex";
    } else if (sheetBox) {
      sheetBox.style.display = "none";
    }

    const abaInicial = abasValidas[0] || workbookAtual.SheetNames[0];
    processarAbaExcel(abaInicial);
  };
  reader.readAsArrayBuffer(file);
}

function processarAbaExcelSelecionada() {
  const sheetSel = document.getElementById("excelSheetSelect");
  if (sheetSel && sheetSel.value) {
    processarAbaExcel(sheetSel.value);
  }
}

function processarAbaExcel(sheetName) {
  if (!workbookAtual) return;
  const ws = workbookAtual.Sheets[sheetName];
  // Lê como matriz de colunas (0-based) para suportar tanto layout de 3 colunas quanto layout completo (Cols E, I, S)
  const matrix = XLSX.utils.sheet_to_json(ws, { header: 1, defval: "" });
  if (!matrix.length) return;

  const headers = matrix[0].map(h => normalizarTexto(h));
  const isLayoutCompleto = matrix[0].length >= 19 || headers.includes("valor total");

  let idxMat = -1;
  let idxNome = -1;
  let idxDeb = -1;

  if (isLayoutCompleto) {
    // Planilha completa: Coluna E (índice 4) = Matrícula, Coluna I (índice 8) = Nome do imóvel, Coluna S (índice 18) = Valor Total
    idxMat = headers.findIndex(h => h === "matricula");
    if (idxMat === -1) idxMat = 4;

    idxNome = headers.length > 8 && headers[8].includes("nome")
      ? 8
      : headers.findIndex((h, i) => i > 2 && h.includes("nome"));
    if (idxNome === -1) idxNome = 8;

    idxDeb = headers.findIndex(h => h.includes("valor total") || h.includes("debito atualizado"));
    if (idxDeb === -1) idxDeb = 18;
  } else {
    // Planilha tratada (3 colunas): Matrícula, Nome, Débito Atualizado
    idxMat = headers.findIndex(h => h.includes("matricula"));
    if (idxMat === -1) idxMat = 0;

    idxNome = headers.findIndex(h => h.includes("nome"));
    if (idxNome === -1) idxNome = 1;

    idxDeb = headers.findIndex(h => h.includes("debito") || h.includes("valor"));
    if (idxDeb === -1) idxDeb = 2;
  }

  // Consolida por matrícula (se a matrícula se repetir, mantém 1 linha e soma o débito)
  const mapaConsolidado = new Map();
  let linhasLidas = 0;

  for (let r = 1; r < matrix.length; r++) {
    const row = matrix[r];
    if (!row || row.length === 0) continue;

    const rawMat = String(row[idxMat] ?? "").trim();
    if (!rawMat || normalizarTexto(rawMat) === "total" || normalizarTexto(rawMat) === "matricula") continue;

    const nomeConta = String(row[idxNome] ?? "").trim().toUpperCase();
    const valorNum = parseNumeroBR(row[idxDeb]);
    linhasLidas++;

    if (mapaConsolidado.has(rawMat)) {
      const item = mapaConsolidado.get(rawMat);
      item.debito_num = round2(item.debito_num + valorNum);
      item.qtd_faturas += 1;
      if (!item.nome_conta && nomeConta) item.nome_conta = nomeConta;
    } else {
      mapaConsolidado.set(rawMat, {
        matricula: rawMat,
        nome_conta: nomeConta,
        debito_num: round2(valorNum),
        qtd_faturas: 1
      });
    }
  }

  matriculasCarregadas = Array.from(mapaConsolidado.values()).map(item => ({
    matricula: item.matricula,
    nome_conta: item.nome_conta,
    debito_num: item.debito_num,
    debito_atualizado: formatNumeroSemSimbolo(item.debito_num),
    qtd_faturas: item.qtd_faturas
  }));

  renderMatriculasPreview(linhasLidas);
}

function renderMatriculasPreview(linhasLidas = 0) {
  const badge = document.getElementById("matriculasBadge");
  const summary = document.getElementById("matriculasSummary");
  const table = document.getElementById("matriculasPreviewTable");
  const tbody = document.getElementById("matriculasTableBody");

  const soma = round2(matriculasCarregadas.reduce((acc, m) => acc + m.debito_num, 0));
  badge.textContent = `${matriculasCarregadas.length} matrículas únicas consolidadas`;

  if (!matriculasCarregadas.length) {
    table.style.display = "none";
    summary.innerHTML = `<div class="alert alert-danger">Nenhuma linha válida encontrada. Verifique se a planilha contém as colunas de Matrícula, Nome e Débito Atualizado / Valor Total.</div>`;
    return;
  }

  const sim = simulacaoSelecionada || calcularValores();
  const diff = Math.abs(soma - sim.valor_total);
  const infoConsolidacao = linhasLidas > matriculasCarregadas.length
    ? ` (${linhasLidas} faturas agrupadas em ${matriculasCarregadas.length} matrículas únicas)`
    : "";

  const avisoDiff = diff > 0.05
    ? `<br><span style="color:#B45309;">Atenção: A soma das matrículas (${formatBRL(soma)}) difere do Valor Total da simulação (${formatBRL(sim.valor_total)}).</span>`
    : `<br><span style="color:#0F766E;">Conferência OK: Soma das matrículas compatível com o Valor Total da dívida.</span>`;

  summary.innerHTML = `<div class="alert alert-success"><strong>Total das Matrículas Importadas:</strong> ${formatBRL(soma)}${infoConsolidacao}${avisoDiff}</div>`;

  tbody.innerHTML = matriculasCarregadas.map((m, idx) => `
    <tr>
      <td>${idx + 1}</td>
      <td>${escapeHTML(m.matricula)}</td>
      <td>${escapeHTML(m.nome_conta)}</td>
      <td style="text-align:right;">${escapeHTML(m.debito_atualizado)}</td>
    </tr>
  `).join("");
  table.style.display = "table";
}

function atualizarResumoTermo() {
  const sim = simulacaoSelecionada || calcularValores();
  const box = document.getElementById("termoResumoFinanceiro");
  box.innerHTML = `
    <strong>Dados Financeiros Vinculados ao Termo:</strong><br>
    Prefeitura: <strong>${escapeHTML(sim.prefeitura_nome)} (Cód. ${escapeHTML(sim.prefeitura_cod)})</strong> |
    Valor Total: <strong>${formatBRL(sim.valor_total)}</strong> |
    Desconto (${formatPct(sim.percentual_desconto)}%): <strong>${formatBRL(sim.valor_desconto)}</strong> |
    Entrada: <strong>${formatBRL(sim.valor_entrada)}</strong> |
    Saldo a Parcelar: <strong>${sim.num_parcelas}x de ${formatBRL(sim.valor_parcela)}</strong> (Juros: ${formatPct(sim.taxa_juros)}% a.m.)
  `;
}

function capturarSnapshotFormularioTermo() {
  const camposIds = [
    "tPrefNome", "tPrefCod", "tPrefCnpj",
    "tPrefeitoNome", "tPrefeitoCpf", "tPrefeitoRg", "tPrefeitoEndereco", "tPrefTelefone",
    "tBbAgencia", "tBbConta", "tBbCidade", "tIdentificadorBb", "tDiaDebito", "tMesInicio",
    "tGuiaEntrada", "tDataEntrada", "tPeriodoExtenso", "tResolucaoRefis", "tResolucaoDir", "tDataAssinatura",
    "tDirPresidente", "tDirPresidenteCondicao", "tDirPresidenteQualificacao", "tDirPresidenteRg", "tDirPresidenteCpf",
    "tDirComercial", "tDirComercialCondicao", "tDirComercialQualificacao", "tDirComercialRg", "tDirComercialCpf",
    "tNumProcesso", "tVaraJudicial", "tValorHonorarios", "tFormaHonorarios"
  ];
  const snapshot = {
    tTemAcaoJudicial: Boolean(document.getElementById("tTemAcaoJudicial")?.checked),
    tTemHonorarios: Boolean(document.getElementById("tTemHonorarios")?.checked)
  };
  camposIds.forEach(id => {
    const el = document.getElementById(id);
    if (el) snapshot[id] = el.value;
  });
  return snapshot;
}

async function gerarTermoDocx() {
  const fb = document.getElementById("termoFeedback");
  const sim = simulacaoSelecionada || calcularValores();

  const prefNome = document.getElementById("tPrefNome").value.trim().toUpperCase();
  const prefCod = document.getElementById("tPrefCod").value.trim() || sim.prefeitura_cod || "S_N";
  const prefCnpj = document.getElementById("tPrefCnpj").value.trim();
  const prefeitoNome = document.getElementById("tPrefeitoNome").value.trim().toUpperCase();

  if (!prefNome || !prefCnpj || !prefeitoNome) {
    fb.innerHTML = `<div class="alert alert-danger">Preencha ao menos Prefeitura, CNPJ e Nome do(a) Prefeito(a) antes de gerar o Termo.</div>`;
    return;
  }

  const temAcaoJudicial = Boolean(document.getElementById("tTemAcaoJudicial")?.checked);
  const numProcessoJudicial = (document.getElementById("tNumProcesso")?.value || "").trim();
  const varaJudicial = (document.getElementById("tVaraJudicial")?.value || "").trim();

  const temHonorarios = Boolean(document.getElementById("tTemHonorarios")?.checked);
  const valorHonorariosNum = Math.max(0, parseFloat(document.getElementById("tValorHonorarios")?.value) || 0);
  const formaHonorarios = (document.getElementById("tFormaHonorarios")?.value || "transferência bancária designada para a assessoria jurídica da CAGEPA").trim();

  if (temAcaoJudicial && (!numProcessoJudicial || !varaJudicial)) {
    fb.innerHTML = `<div class="alert alert-danger">Preencha o Número do Processo e a Vara de Tramitação para incluir a seção "DAS AÇÕES JUDICIAIS".</div>`;
    return;
  }

  if (temHonorarios && valorHonorariosNum <= 0) {
    fb.innerHTML = `<div class="alert alert-danger">Informe o Valor dos Honorários de Sucumbência maior que zero.</div>`;
    return;
  }

  try {
    const resp = await fetch("TERMO_PARCELAMENTO_TEMPLATE.docx");
    if (!resp.ok) throw new Error("Não foi possível carregar TERMO_PARCELAMENTO_TEMPLATE.docx. Sirva os arquivos via HTTP (GitHub Pages / Netlify / Live Server).");
    const arrayBuffer = await resp.arrayBuffer();

    const zip = new PizZip(arrayBuffer);
    const doc = new window.docxtemplater(zip, {
      paragraphLoop: true,
      linebreaks: true
    });

    const dataAssinaturaISO = document.getElementById("tDataAssinatura").value || new Date().toISOString().split("T")[0];
    const dataExtenso = formatarDataPorExtenso(dataAssinaturaISO);

    const dirPresNome = document.getElementById("tDirPresidente").value.trim().toUpperCase();
    const dirPresCondicao = (document.getElementById("tDirPresidenteCondicao")?.value || "").trim();
    const dirPresQual = (document.getElementById("tDirPresidenteQualificacao")?.value || "").trim();
    const dirPresRg = (document.getElementById("tDirPresidenteRg")?.value || "").trim();
    const dirPresCpf = (document.getElementById("tDirPresidenteCpf")?.value || "").trim();

    const dirComNome = document.getElementById("tDirComercial").value.trim().toUpperCase();
    const dirComCondicao = (document.getElementById("tDirComercialCondicao")?.value || "").trim();
    const dirComQual = (document.getElementById("tDirComercialQualificacao")?.value || "").trim();
    const dirComRg = (document.getElementById("tDirComercialRg")?.value || "").trim();
    const dirComCpf = (document.getElementById("tDirComercialCpf")?.value || "").trim();

    // Numeração automática das cláusulas conforme presença da Cláusula de Ações Judiciais
    const clausulaAcoesJudiciais = "QUINTA";
    const clausulaPenalidades = temAcaoJudicial ? "SEXTA" : "QUINTA";
    const clausulaVigencia = temAcaoJudicial ? "SÉTIMA" : "SEXTA";
    const clausulaDisposicoesFinais = temAcaoJudicial ? "OITAVA" : "SÉTIMA";

    const templateData = {
      prefeitura_nome: prefNome,
      prefeitura_cod: prefCod,
      prefeitura_cnpj: prefCnpj,
      prefeito_nome: prefeitoNome,
      prefeito_cpf: document.getElementById("tPrefeitoCpf").value.trim(),
      prefeito_rg: document.getElementById("tPrefeitoRg").value.trim(),
      prefeito_endereco: document.getElementById("tPrefeitoEndereco").value.trim(),
      prefeitura_telefone: document.getElementById("tPrefTelefone").value.trim(),

      valor_historico: formatNumeroSemSimbolo(sim.valor_historico),
      valor_acrescimos: formatNumeroSemSimbolo(sim.valor_acrescimos),
      valor_total: formatNumeroSemSimbolo(sim.valor_total),
      valor_total_extenso: moedaParaExtenso(sim.valor_total),

      percentual_desconto: formatPct(sim.percentual_desconto),
      percentual_desconto_extenso: percentualParaExtenso(sim.percentual_desconto),
      valor_desconto: formatNumeroSemSimbolo(sim.valor_desconto),
      valor_desconto_extenso: moedaParaExtenso(sim.valor_desconto),

      valor_entrada: formatNumeroSemSimbolo(sim.valor_entrada),
      valor_entrada_extenso: moedaParaExtenso(sim.valor_entrada),
      data_vencimento_entrada: document.getElementById("tDataEntrada").value.trim(),
      numero_guia_entrada: document.getElementById("tGuiaEntrada").value.trim(),

      saldo_parcelar: formatNumeroSemSimbolo(sim.saldo_parcelar),
      saldo_parcelar_extenso: moedaParaExtenso(sim.saldo_parcelar),
      num_parcelas: String(sim.num_parcelas),
      num_parcelas_extenso: inteiroParaExtenso(sim.num_parcelas),
      valor_parcela: formatNumeroSemSimbolo(sim.valor_parcela),
      valor_parcela_extenso: moedaParaExtenso(sim.valor_parcela),
      taxa_juros: formatPct(sim.taxa_juros),
      taxa_juros_extenso: percentualParaExtenso(sim.taxa_juros),
      mes_inicio_parcelas: document.getElementById("tMesInicio").value.trim(),

      periodo_debito_extenso: document.getElementById("tPeriodoExtenso").value.trim() || sim.periodo_debito,
      resolucao_refis: document.getElementById("tResolucaoRefis").value.trim(),
      resolucao_diretoria: document.getElementById("tResolucaoDir").value.trim(),
      dia_debito_icms: document.getElementById("tDiaDebito").value.trim(),

      bb_agencia: document.getElementById("tBbAgencia").value.trim(),
      bb_conta: document.getElementById("tBbConta").value.trim(),
      bb_cidade_agencia: document.getElementById("tBbCidade").value.trim().toUpperCase(),
      identificador_bb: document.getElementById("tIdentificadorBb").value.trim(),

      diretor_presidente: dirPresNome,
      diretor_presidente_condicao: dirPresCondicao,
      diretor_presidente_qualificacao: dirPresQual,
      diretor_presidente_rg: dirPresRg,
      diretor_presidente_cpf: dirPresCpf,

      diretor_comercial: dirComNome,
      diretor_comercial_condicao: dirComCondicao,
      diretor_comercial_qualificacao: dirComQual,
      diretor_comercial_rg: dirComRg,
      diretor_comercial_cpf: dirComCpf,

      obs_substituicao: dirComCondicao || dirPresCondicao,

      tem_acao_judicial: temAcaoJudicial,
      clausula_acoes_judiciais: clausulaAcoesJudiciais,
      numero_processo_judicial: numProcessoJudicial,
      vara_judicial: varaJudicial,

      tem_honorarios: temHonorarios,
      valor_honorarios: formatNumeroSemSimbolo(valorHonorariosNum),
      valor_honorarios_extenso: moedaParaExtenso(valorHonorariosNum),
      forma_pagamento_honorarios: formaHonorarios,

      clausula_penalidades: clausulaPenalidades,
      clausula_vigencia: clausulaVigencia,
      clausula_disposicoes_finais: clausulaDisposicoesFinais,

      data_assinatura_extenso: dataExtenso,
      data_assinatura_maiusculo: dataExtenso.toUpperCase(),

      matriculas: matriculasCarregadas.length ? matriculasCarregadas : [
        { matricula: "-", nome_conta: "NENHUMA MATRÍCULA IMPORTADA", debito_atualizado: "0,00" }
      ]
    };

    doc.render(templateData);

    const outBlob = doc.getZip().generate({
      type: "blob",
      mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    });

    const dataTag = new Date().toISOString().slice(0, 10).replace(/-/g, "");
    const nomeArquivo = `TERMO_PARCELAMENTO_${prefNome.replace(/\s+/g, "_")}_${dataTag}.docx`;
    saveAs(outBlob, nomeArquivo);

    const nomeAutor = (currentPerfil && currentPerfil.nome_completo) || (currentUser && currentUser.email) || "Usuário SCOP";
    const emailAutor = currentUser ? currentUser.email : "";
    const snapshotForm = capturarSnapshotFormularioTermo();

    const registroTermo = {
      simulacao_id: (simulacaoSelecionada && simulacaoSelecionada.id) || null,
      prefeitura_cod: prefCod,
      prefeitura_nome: prefNome,
      prefeitura_cnpj: prefCnpj,
      prefeito_nome: prefeitoNome,
      periodo_debito: sim.periodo_debito || templateData.periodo_debito_extenso,
      valor_com_desconto: sim.valor_com_desconto,
      valor_entrada: sim.valor_entrada,
      saldo_parcelar: sim.saldo_parcelar,
      num_parcelas: sim.num_parcelas,
      valor_parcela: sim.valor_parcela,
      taxa_juros: sim.taxa_juros,
      diretor_presidente: dirPresNome,
      diretor_presidente_condicao: dirPresCondicao || "Titular",
      diretor_comercial: dirComNome,
      diretor_comercial_condicao: dirComCondicao || "Titular",
      resolucao_refis: templateData.resolucao_refis,
      numero_guia_entrada: templateData.numero_guia_entrada,
      data_vencimento_entrada: templateData.data_vencimento_entrada,
      mes_inicio_parcelas: templateData.mes_inicio_parcelas,
      bb_agencia: templateData.bb_agencia,
      bb_conta: templateData.bb_conta,
      qtd_matriculas: matriculasCarregadas.length,
      soma_matriculas: round2(matriculasCarregadas.reduce((a, m) => a + m.debito_num, 0)),
      arquivo_nome: nomeArquivo,
      arquivo_path: "",
      dados_completos: {
        ...templateData,
        _form_inputs: snapshotForm,
        _simulacao_vinculada: sim
      },
      created_by_nome: nomeAutor,
      created_by_email: emailAutor
    };

    if (isOfflineDemo) {
      if (simulacaoSelecionada && simulacaoSelecionada.id) {
        simulacoesCache.forEach(x => { if (x.id === simulacaoSelecionada.id) x.status = "TERMO_GERADO"; });
        localStorage.setItem("cagepa_scop_simulacoes", JSON.stringify(simulacoesCache));
      }
      const histLocal = JSON.parse(localStorage.getItem("cagepa_scop_termos") || "[]");
      registroTermo.id = "termo-local-" + Date.now();
      registroTermo.created_at = new Date().toISOString();
      histLocal.unshift(registroTermo);
      localStorage.setItem("cagepa_scop_termos", JSON.stringify(histLocal));
      carregarHistoricoTermos();
    } else if (supabaseClient) {
      if (simulacaoSelecionada && simulacaoSelecionada.id) {
        await supabaseClient.from("simulacoes").update({ status: "TERMO_GERADO" }).eq("id", simulacaoSelecionada.id);
      }

      const storagePath = `${prefCod}/${Date.now()}_${nomeArquivo}`;
      const { error: upErr } = await supabaseClient.storage
        .from("termos-docx")
        .upload(storagePath, outBlob, {
          contentType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
          upsert: false
        });

      if (!upErr) {
        registroTermo.arquivo_path = storagePath;
      }

      const { error: dbErr } = await supabaseClient.from("termos_gerados").insert([registroTermo]);
      if (dbErr) {
        fb.innerHTML = `<div class="alert alert-danger">Documento baixado, mas erro ao registrar histórico: ${escapeHTML(dbErr.message)}</div>`;
        return;
      }
      carregarHistoricoTermos();
    }

    fb.innerHTML = `<div class="alert alert-success">Documento <strong>${escapeHTML(nomeArquivo)}</strong> gerado, baixado e registrado no histórico com sucesso!</div>`;
  } catch (err) {
    fb.innerHTML = `<div class="alert alert-danger">Erro ao gerar o Termo: ${escapeHTML(err.message)}</div>`;
  }
}

// ==============================================================================
// MÓDULO 4: HISTÓRICO DE TERMOS CONFECCIONADOS (.DOCX)
// ==============================================================================
async function carregarHistoricoTermos() {
  const tbody = document.getElementById("historicoTermosTableBody");
  if (!tbody) return;

  if (isOfflineDemo) {
    termosCache = JSON.parse(localStorage.getItem("cagepa_scop_termos") || "[]");
    renderHistoricoTermos();
    return;
  }

  if (!supabaseClient) return;
  const { data, error } = await supabaseClient
    .from("termos_gerados")
    .select("*")
    .order("created_at", { ascending: false });

  if (!error && data) {
    termosCache = data;
    renderHistoricoTermos();
  }
}

function renderHistoricoTermos() {
  const tbody = document.getElementById("historicoTermosTableBody");
  if (!tbody) return;

  const busca = (document.getElementById("filtroTermoBusca")?.value || "").toUpperCase().trim();
  const filtrados = termosCache.filter(t => {
    if (!busca) return true;
    const autor = (t.created_by_nome || t.created_by_email || "").toUpperCase();
    return (
      (t.prefeitura_nome || "").toUpperCase().includes(busca) ||
      String(t.prefeitura_cod || "").includes(busca) ||
      autor.includes(busca)
    );
  });

  if (!filtrados.length) {
    tbody.innerHTML = `<tr><td colspan="8" style="text-align:center; color:#64748B; padding:20px;">Nenhum termo confeccionado encontrado.</td></tr>`;
    return;
  }

  tbody.innerHTML = filtrados.map(t => {
    const dt = new Date(t.created_at).toLocaleString("pt-BR", {
      day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit"
    });
    const autor = t.created_by_nome || t.created_by_email || "—";
    const saldoParcelar = t.saldo_parcelar != null ? formatBRL(t.saldo_parcelar) : "—";
    const parcelamento = t.num_parcelas && t.valor_parcela != null
      ? `<strong>${t.num_parcelas}x</strong> de ${formatBRL(t.valor_parcela)}`
      : "—";

    const presCond = t.diretor_presidente_condicao === "em substituição" ? " (Subst.)" : "";
    const comCond = t.diretor_comercial_condicao === "em substituição" ? " (Subst.)" : "";

    const btnBaixar = t.arquivo_path
      ? `<button class="btn btn-sm btn-primary" onclick="baixarTermoArquivado('${escapeHTML(t.arquivo_path)}', '${escapeHTML(t.arquivo_nome || "TERMO_PARCELAMENTO.docx")}')">Baixar .DOCX</button>`
      : `<span style="font-size:0.78rem; color:#64748B;">Sem arquivo nuvem</span>`;

    return `
      <tr>
        <td style="white-space:nowrap;">${escapeHTML(dt)}</td>
        <td><strong>${escapeHTML(autor)}</strong><br><small style="color:#64748B;">${escapeHTML(t.created_by_email || "")}</small></td>
        <td><strong>${escapeHTML(t.prefeitura_nome || "—")}</strong><br><small style="color:#64748B;">Cód: ${escapeHTML(t.prefeitura_cod || "—")}</small></td>
        <td>${escapeHTML(t.periodo_debito || "—")}</td>
        <td><strong>${saldoParcelar}</strong></td>
        <td>${parcelamento}</td>
        <td style="font-size:0.8rem;">
          Pres.: ${escapeHTML(t.diretor_presidente || "—")}${presCond}<br>
          Com.: ${escapeHTML(t.diretor_comercial || "—")}${comCond}
        </td>
        <td style="display:flex; gap:6px; flex-wrap:wrap;">
          ${btnBaixar}
          <button class="btn btn-sm btn-outline" onclick="reabrirDadosTermo('${escapeHTML(t.id)}')">Reabrir</button>
        </td>
      </tr>
    `;
  }).join("");
}

async function baixarTermoArquivado(arquivoPath, arquivoNome) {
  try {
    const { data, error } = await supabaseClient.storage
      .from("termos-docx")
      .download(arquivoPath);
    if (error) throw error;
    saveAs(data, arquivoNome);
  } catch (err) {
    alert("Erro ao baixar o arquivo .DOCX: " + err.message);
  }
}

function reabrirDadosTermo(termoId) {
  const termo = termosCache.find(t => t.id === termoId);
  if (!termo || !termo.dados_completos) {
    alert("Os dados detalhados deste termo não estão disponíveis para reabertura.");
    return;
  }

  const formInputs = termo.dados_completos._form_inputs;
  if (formInputs) {
    Object.keys(formInputs).forEach(id => {
      const el = document.getElementById(id);
      if (!el) return;
      if (el.type === "checkbox") {
        el.checked = Boolean(formInputs[id]);
      } else if (formInputs[id] !== undefined) {
        el.value = formInputs[id];
      }
    });
    toggleCamposJudiciais();
  }

  if (termo.dados_completos._simulacao_vinculada) {
    simulacaoSelecionada = termo.dados_completos._simulacao_vinculada;
  }

  switchTab("tabTermo");
  const banner = document.getElementById("termoSimBanner");
  if (banner) {
    banner.innerHTML = `Dados carregados do termo confeccionado por <strong>${escapeHTML(termo.created_by_nome || termo.created_by_email)}</strong> em ${new Date(termo.created_at).toLocaleDateString("pt-BR")}. Ajuste o que precisar e gere uma nova via.`;
  }
}

// ==============================================================================
// UTILITÁRIOS DE FORMATAÇÃO, SEGURANÇA (XSS) E VALOR POR EXTENSO (PT-BR)
// ==============================================================================
function showAlert(el, msg, type) {
  el.className = `alert alert-${type}`;
  el.textContent = msg;
  el.style.display = "block";
}

function round2(n) { return Math.round((n + Number.EPSILON) * 100) / 100; }
function formatBRL(v) { return Number(v || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" }); }
function formatNumeroSemSimbolo(v) { return Number(v || 0).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
function formatPct(v) { return Number(v || 0).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }

function parseNumeroBR(val) {
  if (typeof val === "number") return val;
  if (!val) return 0;
  const limpo = String(val).replace(/[R$\s.]/g, "").replace(",", ".");
  return parseFloat(limpo) || 0;
}

function normalizarTexto(str) {
  return String(str || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

function escapeHTML(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatarDataPorExtenso(isoDate) {
  const meses = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
  const [ano, mes, dia] = isoDate.split("-");
  return `${dia} de ${meses[parseInt(mes, 10) - 1]} de ${ano}`;
}

function converterPeriodoParaExtenso(periodo) {
  const meses = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
  return periodo.replace(/(\d{2})\/(\d{4})/g, (_, m, a) => {
    const idx = parseInt(m, 10) - 1;
    return meses[idx] ? `${meses[idx]} de ${a}` : `${m}/${a}`;
  });
}

function inteiroParaExtenso(n) {
  n = Math.floor(Math.abs(Number(n) || 0));
  if (n === 0) return "zero";
  const unidades = ["", "um", "dois", "três", "quatro", "cinco", "seis", "sete", "oito", "nove"];
  const especiais = ["dez", "onze", "doze", "treze", "quatorze", "quinze", "dezesseis", "dezessete", "dezoito", "dezenove"];
  const dezenas = ["", "", "vinte", "trinta", "quarenta", "cinquenta", "sessenta", "setenta", "oitenta", "noventa"];
  const centenas = ["", "cento", "duzentos", "trezentos", "quatrocentos", "quinhentos", "seiscentos", "setecentos", "oitocentos", "novecentos"];

  function grupo3(num) {
    if (num === 0) return "";
    if (num === 100) return "cem";
    let partes = [];
    const c = Math.floor(num / 100);
    const resto = num % 100;
    if (c > 0) partes.push(centenas[c]);
    if (resto >= 10 && resto <= 19) {
      partes.push(especiais[resto - 10]);
    } else {
      const d = Math.floor(resto / 10);
      const u = resto % 10;
      if (d > 0) partes.push(dezenas[d]);
      if (u > 0) partes.push(unidades[u]);
    }
    return partes.join(" e ");
  }

  const milhoes = Math.floor(n / 1000000);
  const milhares = Math.floor((n % 1000000) / 1000);
  const resto = n % 1000;
  let res = [];

  if (milhoes > 0) res.push(grupo3(milhoes) + (milhoes === 1 ? " milhão" : " milhões"));
  if (milhares > 0) res.push((milhares === 1 ? "mil" : grupo3(milhares) + " mil"));
  if (resto > 0) res.push(grupo3(resto));

  return res.join(", ").replace(/, ([^,]*)$/, " e $1");
}

function moedaParaExtenso(valor) {
  const v = round2(Math.abs(Number(valor) || 0));
  const reais = Math.floor(v);
  const centavos = Math.round((v - reais) * 100);
  let partes = [];
  if (reais > 0) partes.push(inteiroParaExtenso(reais) + (reais === 1 ? " real" : " reais"));
  if (centavos > 0) partes.push(inteiroParaExtenso(centavos) + (centavos === 1 ? " centavo" : " centavos"));
  if (!partes.length) return "zero reais";
  return partes.join(" e ");
}

function percentualParaExtenso(pct) {
  const v = round2(Math.abs(Number(pct) || 0));
  const inteiro = Math.floor(v);
  const dec = Math.round((v - inteiro) * 100);
  if (dec === 0) return `${inteiroParaExtenso(inteiro)} por cento`;
  return `${inteiroParaExtenso(inteiro)} vírgula ${inteiroParaExtenso(dec)} por cento`;
}
