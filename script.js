const STORAGE_KEY = "algoritmos_historico";
const MAX_HISTORICO = 15;

// ==========================================
// NAVEGAÇÃO ENTRE PÁGINAS
// ==========================================
function navegarPara(paginaId) {
  document.querySelectorAll(".page").forEach((sec) => sec.classList.remove("active"));
  document.querySelectorAll(".nav-btn").forEach((btn) => btn.classList.remove("active"));

  const secao = document.getElementById(`page-${paginaId}`);
  const botao = document.querySelector(`.nav-btn[data-page="${paginaId}"]`);

  if (secao) secao.classList.add("active");
  if (botao) botao.classList.add("active");

  if (paginaId === "historico") {
    renderizarHistorico();
  }
}

document.querySelectorAll(".nav-btn").forEach((btn) => {
  btn.addEventListener("click", () => navegarPara(btn.dataset.page));
});

// ==========================================
// HISTÓRICO COM LOCALSTORAGE
// ==========================================
function obterHistorico() {
  try {
    const dados = localStorage.getItem(STORAGE_KEY);
    if (!dados) return [];
    const parsed = JSON.parse(dados);
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    return [];
  }
}

function salvarNoHistorico(algoritmo, entrada, resultado) {
  try {
    const historico = obterHistorico();
    historico.unshift({
      algoritmo,
      entrada: String(entrada),
      resultado: String(resultado),
      horario: new Date().toLocaleString("pt-BR")
    });
    const limitado = historico.slice(0, MAX_HISTORICO);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(limitado));
  } catch (e) {
    console.warn("Não foi possível salvar no LocalStorage:", e);
  }
}

function renderizarHistorico() {
  const container = document.getElementById("lista-historico");
  const historico = obterHistorico();

  if (historico.length === 0) {
    container.innerHTML = `<div class="historico-vazio">Nenhuma execução registrada ainda. Teste um algoritmo!</div>`;
    return;
  }

  container.innerHTML = historico
    .map(
      (item) => `
      <div class="historico-item">
        <div>
          <strong>${item.algoritmo}</strong><br />
          <small>Entrada: <code>${item.entrada}</code> → Resultado: <strong>${item.resultado}</strong></small>
        </div>
        <small style="color: #64748b;">${item.horario}</small>
      </div>`
    )
    .join("");
}

document.getElementById("btn-limpar-historico").addEventListener("click", () => {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (e) {
    console.warn("Erro ao limpar LocalStorage:", e);
  }
  renderizarHistorico();
});

// ==========================================
// ALGORITMO 1: FIBONACCI
// ==========================================
function fibonacci(n) {
  if (n === 0) return 0;
  if (n === 1) return 1;
  let anterior = 0;
  let atual = 1;
  for (let i = 2; i <= n; i++) {
    const proximo = anterior + atual;
    anterior = atual;
    atual = proximo;
  }
  return atual;
}

function carregarExemploFib(valor) {
  document.getElementById("input-fib").value = valor;
  document.getElementById("erro-fib").textContent = "";
}

document.getElementById("form-fibonacci").addEventListener("submit", (e) => {
  e.preventDefault();
  const input = document.getElementById("input-fib").value.trim();
  const erroEl = document.getElementById("erro-fib");
  const resEl = document.getElementById("resultado-fib");
  const passosEl = document.getElementById("passos-fib");

  erroEl.textContent = "";
  resEl.classList.add("hidden");
  passosEl.classList.add("hidden");

  if (input === "" || isNaN(input)) {
    erroEl.textContent = "Por favor, digite um número válido.";
    return;
  }

  const n = Number(input);
  if (!Number.isInteger(n) || n < 0 || n > 50) {
    erroEl.textContent = "Digite um número inteiro entre 0 e 50.";
    return;
  }

  const resultado = fibonacci(n);

  // Passo a passo visual
  const passos = [];
  if (n >= 0) passos.push("Termo 0 = 0");
  if (n >= 1) passos.push("Termo 1 = 1");
  let a = 0, b = 1;
  for (let i = 2; i <= n; i++) {
    const soma = a + b;
    passos.push(`Termo ${i}: ${a} + ${b} = ${soma}`);
    a = b;
    b = soma;
  }

  resEl.innerHTML = `Resultado: O ${n}º termo da sequência de Fibonacci é <strong>${resultado}</strong>.`;
  passosEl.innerHTML = `<h4>Passo a passo:</h4><ol class="passos-lista">${passos.map((p) => `<li>${p}</li>`).join("")}</ol>`;

  resEl.classList.remove("hidden");
  passosEl.classList.remove("hidden");
  salvarNoHistorico("Fibonacci", `n = ${n}`, resultado);
});

// ==========================================
// ALGORITMO 2: NÚMEROS PRIMOS
// ==========================================
function ehPrimo(n) {
  if (n <= 1) return false;
  if (n <= 3) return true;
  if (n % 2 === 0 || n % 3 === 0) return false;
  for (let i = 5; i * i <= n; i += 6) {
    if (n % i === 0 || n % (i + 2) === 0) return false;
  }
  return true;
}

function carregarExemploPrimo(valor) {
  document.getElementById("input-primo").value = valor;
  document.getElementById("erro-primo").textContent = "";
}

document.getElementById("form-primo").addEventListener("submit", (e) => {
  e.preventDefault();
  const input = document.getElementById("input-primo").value.trim();
  const erroEl = document.getElementById("erro-primo");
  const resEl = document.getElementById("resultado-primo");
  const passosEl = document.getElementById("passos-primo");

  erroEl.textContent = "";
  resEl.classList.add("hidden");
  passosEl.classList.add("hidden");

  if (input === "" || isNaN(input)) {
    erroEl.textContent = "Por favor, digite um número válido.";
    return;
  }

  const n = Number(input);
  if (!Number.isInteger(n) || n < 0) {
    erroEl.textContent = "Digite um número inteiro maior ou igual a 0.";
    return;
  }

  const resultado = ehPrimo(n);
  const passos = [];

  if (n <= 1) {
    passos.push(`${n} é menor ou igual a 1, portanto não é primo.`);
  } else {
    let divisorEncontrado = null;
    for (let i = 2; i * i <= n; i++) {
      if (n % i === 0) {
        passos.push(`Testando divisão por ${i}: ${n} ÷ ${i} = ${n / i} (resto 0 — divisor encontrado!)`);
        divisorEncontrado = i;
        break;
      } else {
        passos.push(`Testando divisão por ${i}: resto ${n % i} (não divide exato).`);
      }
    }
    if (!divisorEncontrado) {
      passos.push(`Nenhum divisor encontrado entre 2 e √${n} (~${Math.floor(Math.sqrt(n))}). Portanto, é primo!`);
    }
  }

  resEl.innerHTML = `Resultado: O número <strong>${n}</strong> ${resultado ? "É PRIMO (true)" : "NÃO é primo (false)"}.`;
  passosEl.innerHTML = `<h4>Passo a passo:</h4><ol class="passos-lista">${passos.map((p) => `<li>${p}</li>`).join("")}</ol>`;

  resEl.classList.remove("hidden");
  passosEl.classList.remove("hidden");
  salvarNoHistorico("Números Primos", `n = ${n}`, resultado ? "true (primo)" : "false (não primo)");
});

// ==========================================
// ALGORITMO 3: BUBBLE SORT
// ==========================================
function bubbleSort(arr) {
  const lista = [...arr];
  const n = lista.length;
  for (let i = 0; i < n - 1; i++) {
    for (let j = 0; j < n - 1 - i; j++) {
      if (lista[j] > lista[j + 1]) {
        [lista[j], lista[j + 1]] = [lista[j + 1], lista[j]];
      }
    }
  }
  return lista;
}

function carregarExemploBubble(valor) {
  document.getElementById("input-bubble").value = valor;
  document.getElementById("erro-bubble").textContent = "";
}

document.getElementById("form-bubble").addEventListener("submit", (e) => {
  e.preventDefault();
  const input = document.getElementById("input-bubble").value.trim();
  const erroEl = document.getElementById("erro-bubble");
  const resEl = document.getElementById("resultado-bubble");
  const passosEl = document.getElementById("passos-bubble");

  erroEl.textContent = "";
  resEl.classList.add("hidden");
  passosEl.classList.add("hidden");

  if (!input) {
    erroEl.textContent = "Digite pelo menos um número separado por vírgula.";
    return;
  }

  const partes = input.split(",").map((p) => p.trim()).filter((p) => p !== "");
  if (partes.length === 0) {
    erroEl.textContent = "A lista não pode estar vazia.";
    return;
  }

  const arr = partes.map(Number);
  if (arr.some((num) => isNaN(num))) {
    erroEl.textContent = "Certifique-se de digitar apenas números separados por vírgula.";
    return;
  }

  const resultado = bubbleSort(arr);

  // Passo a passo visual
  const copia = [...arr];
  const passos = [`Lista inicial: [${copia.join(", ")}]`];
  for (let i = 0; i < copia.length - 1; i++) {
    let trocou = false;
    for (let j = 0; j < copia.length - 1 - i; j++) {
      if (copia[j] > copia[j + 1]) {
        const temp = copia[j];
        copia[j] = copia[j + 1];
        copia[j + 1] = temp;
        passos.push(`Passagem ${i + 1}: trocou ${temp} com ${copia[j]} → [${copia.join(", ")}]`);
        trocou = true;
      }
    }
    if (!trocou) {
      passos.push(`Passagem ${i + 1}: nenhuma troca necessária, lista já ordenada!`);
      break;
    }
  }

  resEl.innerHTML = `Resultado: [${resultado.join(", ")}]`;
  passosEl.innerHTML = `<h4>Passo a passo:</h4><ol class="passos-lista">${passos.map((p) => `<li>${p}</li>`).join("")}</ol>`;

  resEl.classList.remove("hidden");
  passosEl.classList.remove("hidden");
  salvarNoHistorico("Bubble Sort", `[${arr.join(", ")}]`, `[${resultado.join(", ")}]`);
});