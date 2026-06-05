// ===========================================================================================
// GERENCIADOR DE ESTADO DA APLICAÇÃO
// Responsabilidade: Gerenciar dados locais, persistência em localStorage, autenticação
// ===========================================================================================
class AppState {
  constructor() {
    this.currentScreen = "login"; // Tela atual (login, signup, dashboard)
    this.currentUser = null; // Usuário logado
    this.todos = []; // Lista de tarefas
    this.loadFromStorage();
  }

  // Carregar dados do localStorage
  loadFromStorage() {
    const users = JSON.parse(localStorage.getItem("users")) || [];
    const todos = JSON.parse(localStorage.getItem("todos")) || [];
    const currentUser = JSON.parse(localStorage.getItem("currentUser"));

    this.todos = todos;
    this.currentUser = currentUser;

    // Se houver usuário logado, ir para dashboard; caso contrário, login
    if (currentUser) {
      this.currentScreen = "dashboard";
    }
  }

  // Salvar estado atual em localStorage
  saveToStorage() {
    localStorage.setItem("todos", JSON.stringify(this.todos));
    if (this.currentUser) {
      localStorage.setItem("currentUser", JSON.stringify(this.currentUser));
    }
  }

  // Obter todos os usuários cadastrados
  getUsers() {
    return JSON.parse(localStorage.getItem("users")) || [];
  }

  // Salvar lista de usuários
  setUsers(users) {
    localStorage.setItem("users", JSON.stringify(users));
  }

  // Obter apenas as tarefas do usuário logado
  getCurrentUserTodos() {
    if (!this.currentUser) return [];
    return this.todos.filter((todo) => todo.userId === this.currentUser.email);
  }

  // Adicionar nova tarefa
  addTodo(title, type, description) {
    const newTodo = {
      id: Date.now().toString(),
      userId: this.currentUser.email,
      title,
      type,
      description,
      done: false,
      createdAt: new Date().toISOString(),
    };
    this.todos.push(newTodo);
    this.saveToStorage();
  }

  // Marcar tarefa como concluída/não concluída
  toggleTodo(todoId) {
    const todo = this.todos.find((t) => t.id === todoId);
    if (todo) {
      todo.done = !todo.done;
      this.saveToStorage();
    }
  }

  // Deletar uma tarefa
  deleteTodo(todoId) {
    this.todos = this.todos.filter((t) => t.id !== todoId);
    this.saveToStorage();
  }

  // Fazer login de um usuário
  login(email, password) {
    const users = this.getUsers();
    const user = users.find(
      (u) => u.email === email && u.password === password,
    );

    if (user) {
      this.currentUser = { name: user.name, email: user.email };
      this.currentScreen = "dashboard";
      this.saveToStorage();
      return { success: true };
    }

    return { success: false, error: "E-mail ou senha incorretos" };
  }

  // Registrar novo usuário
  signup(name, email, password) {
    const users = this.getUsers();

    // Verificar se e-mail já existe
    if (users.some((u) => u.email === email)) {
      return { success: false, error: "E-mail já cadastrado" };
    }

    // Adicionar novo usuário
    users.push({ name, email, password });
    this.setUsers(users);

    // Fazer login automaticamente
    this.currentUser = { name, email };
    this.currentScreen = "dashboard";
    this.saveToStorage();

    return { success: true };
  }

  // Fazer logout do usuário
  logout() {
    this.currentUser = null;
    this.currentScreen = "login";
    localStorage.removeItem("currentUser");
  }
}

// ===========================================================================================
// VALIDADORES
// Responsabilidade: Validar entrada de dados (email, senha, campos)
// ===========================================================================================
const validators = {
  // Validar formato de e-mail
  validateEmail(email) {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
  },

  // Validar força da senha (mínimo 6 caracteres)
  validatePassword(password) {
    return password.length >= 6;
  },

  // Validar nome (mínimo 3 caracteres)
  validateName(name) {
    return name.trim().length >= 3;
  },

  // Validar título da tarefa (não vazio)
  validateTitle(title) {
    return title.trim().length > 0;
  },
};

// ===========================================================================================
// RENDERIZADOR - GERENCIA A INTERFACE
// Responsabilidade: Renderizar todas as telas (login, signup, dashboard)
// ===========================================================================================
class Renderer {
  constructor(appState) {
    this.appState = appState;
    this.appContainer = document.getElementById("app");
  }

  // ===== TELA DE LOGIN =====
  renderLoginScreen(errorMessage = "") {
    this.appContainer.innerHTML = `
            <div class="w-full max-w-md fade-in">
                <div class="glass rounded-3xl p-8 shadow-2xl">
                    <!-- Cabeçalho -->
                    <div class="text-center mb-8">
                        <h1 class="text-5xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent mb-2">To-Do</h1>
                        <p class="text-slate-400">Seu gerenciador de tarefas elegante</p>
                    </div>

                    <!-- Mensagem de Erro -->
                    ${
                      errorMessage
                        ? `
                        <div class="error-message rounded-lg px-4 py-3 mb-6 text-sm">
                            ${errorMessage}
                        </div>
                    `
                        : ""
                    }

                    <!-- Formulário de Login -->
                    <form id="loginForm" class="space-y-4">
                        <div>
                            <label class="block text-sm font-semibold text-slate-300 mb-2">E-mail</label>
                            <input 
                                type="email" 
                                id="loginEmail" 
                                placeholder="seu@email.com" 
                                class="w-full input-field rounded-xl px-4 py-3 text-sm"
                            >
                            <div class="error-text text-red-400 text-xs mt-1 hidden" id="loginEmailError"></div>
                        </div>

                        <div>
                            <label class="block text-sm font-semibold text-slate-300 mb-2">Senha</label>
                            <input 
                                type="password" 
                                id="loginPassword" 
                                placeholder="••••••••" 
                                class="w-full input-field rounded-xl px-4 py-3 text-sm"
                            >
                            <div class="error-text text-red-400 text-xs mt-1 hidden" id="loginPasswordError"></div>
                        </div>

                        <button 
                            type="submit" 
                            class="w-full btn-primary text-white font-semibold py-3 rounded-xl mt-6 transition-all"
                        >
                            Entrar
                        </button>
                    </form>

                    <!-- Link para Cadastro -->
                    <div class="mt-6 text-center border-t border-slate-700 pt-6">
                        <p class="text-slate-400 text-sm">
                            Não tem conta? 
                            <button id="switchToSignup" class="text-blue-400 hover:text-blue-300 font-semibold transition-colors">
                                Cadastre-se aqui
                            </button>
                        </p>
                    </div>
                </div>
            </div>
        `;

    document
      .getElementById("loginForm")
      .addEventListener("submit", (e) => this.handleLogin(e));
    document
      .getElementById("switchToSignup")
      .addEventListener("click", () => this.renderSignupScreen());
  }

  // ===== TELA DE CADASTRO =====
  renderSignupScreen(errorMessage = "") {
    this.appContainer.innerHTML = `
            <div class="w-full max-w-md fade-in">
                <div class="glass rounded-3xl p-8 shadow-2xl">
                    <!-- Cabeçalho -->
                    <div class="text-center mb-8">
                        <h1 class="text-5xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent mb-2">To-Do</h1>
                        <p class="text-slate-400">Crie sua conta</p>
                    </div>

                    <!-- Mensagem de Erro -->
                    ${
                      errorMessage
                        ? `
                        <div class="error-message rounded-lg px-4 py-3 mb-6 text-sm">
                            ${errorMessage}
                        </div>
                    `
                        : ""
                    }

                    <!-- Formulário de Cadastro -->
                    <form id="signupForm" class="space-y-4">
                        <div>
                            <label class="block text-sm font-semibold text-slate-300 mb-2">Nome Completo</label>
                            <input 
                                type="text" 
                                id="signupName" 
                                placeholder="João Silva" 
                                class="w-full input-field rounded-xl px-4 py-3 text-sm"
                            >
                            <div class="error-text text-red-400 text-xs mt-1 hidden" id="signupNameError"></div>
                        </div>

                        <div>
                            <label class="block text-sm font-semibold text-slate-300 mb-2">E-mail</label>
                            <input 
                                type="email" 
                                id="signupEmail" 
                                placeholder="seu@email.com" 
                                class="w-full input-field rounded-xl px-4 py-3 text-sm"
                            >
                            <div class="error-text text-red-400 text-xs mt-1 hidden" id="signupEmailError"></div>
                        </div>

                        <div>
                            <label class="block text-sm font-semibold text-slate-300 mb-2">Senha (Mínimo 6 caracteres)</label>
                            <input 
                                type="password" 
                                id="signupPassword" 
                                placeholder="••••••••" 
                                class="w-full input-field rounded-xl px-4 py-3 text-sm"
                            >
                            <div class="error-text text-red-400 text-xs mt-1 hidden" id="signupPasswordError"></div>
                        </div>

                        <button 
                            type="submit" 
                            class="w-full btn-primary text-white font-semibold py-3 rounded-xl mt-6 transition-all"
                        >
                            Criar Conta
                        </button>
                    </form>

                    <!-- Link para Login -->
                    <div class="mt-6 text-center border-t border-slate-700 pt-6">
                        <p class="text-slate-400 text-sm">
                            Já tem conta? 
                            <button id="switchToLogin" class="text-blue-400 hover:text-blue-300 font-semibold transition-colors">
                                Faça login
                            </button>
                        </p>
                    </div>
                </div>
            </div>
        `;

    document
      .getElementById("signupForm")
      .addEventListener("submit", (e) => this.handleSignup(e));
    document
      .getElementById("switchToLogin")
      .addEventListener("click", () => this.renderLoginScreen());
  }

  // ===== TELA DE DASHBOARD =====
  renderDashboard() {
    const user = this.appState.currentUser;
    const todos = this.appState.getCurrentUserTodos();

    // Separar tarefas concluídas e não concluídas
    const incompleteTodos = todos.filter((t) => !t.done);
    const completedTodos = todos.filter((t) => t.done);
    const allTodos = [...incompleteTodos, ...completedTodos];

    this.appContainer.innerHTML = `
            <div class="w-full max-w-3xl fade-in">
                <!-- CABEÇALHO COM LOGOUT -->
                <div class="glass rounded-3xl p-8 mb-8 shadow-2xl glass-hover">
                    <div class="flex justify-between items-center">
                        <div>
                            <h1 class="text-4xl font-bold text-slate-100">
                                Olá, <span class="bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">${this.escapeHtml(user.name)}</span>! 👋
                            </h1>
                            <p class="text-slate-400 text-sm mt-1">
                                ${allTodos.length} tarefa${allTodos.length !== 1 ? "s" : ""} 
                                ${completedTodos.length > 0 ? ` • ${completedTodos.length} concluída${completedTodos.length !== 1 ? "s" : ""}` : ""}
                            </p>
                        </div>
                        <button 
                            id="logoutBtn" 
                            class="btn-secondary px-6 py-3 rounded-xl font-semibold hover:bg-red-500/20 hover:border-red-500/50 transition-all"
                        >
                            Sair
                        </button>
                    </div>
                </div>

                <!-- FORMULÁRIO DE NOVA TAREFA -->
                <div class="glass rounded-3xl p-8 mb-8 shadow-2xl glass-hover">
                    <h2 class="text-2xl font-bold text-slate-100 mb-6">Nova Tarefa</h2>
                    <form id="addTodoForm" class="space-y-4">
                        <div>
                            <label class="block text-sm font-semibold text-slate-300 mb-2">Título *</label>
                            <input 
                                type="text" 
                                id="todoTitle" 
                                placeholder="Digite o título da sua tarefa" 
                                class="w-full input-field rounded-xl px-4 py-3 text-sm"
                            >
                            <div class="error-text text-red-400 text-xs mt-1 hidden" id="titleError"></div>
                        </div>

                        <div class="grid grid-cols-2 gap-4">
                            <div>
                                <label class="block text-sm font-semibold text-slate-300 mb-2">Tipo</label>
                                <select id="todoType" class="w-full input-field rounded-xl px-4 py-3 text-sm">
                                    <option value="work">💼 Trabalho</option>
                                    <option value="personal">🎯 Pessoal</option>
                                    <option value="study">📚 Estudos</option>
                                </select>
                            </div>
                        </div>

                        <div>
                            <label class="block text-sm font-semibold text-slate-300 mb-2">Descrição (opcional)</label>
                            <textarea 
                                id="todoDescription" 
                                placeholder="Adicione detalhes sobre a tarefa..." 
                                class="w-full input-field rounded-xl px-4 py-3 text-sm resize-none" 
                                rows="3"
                            ></textarea>
                        </div>

                        <button 
                            type="submit" 
                            class="w-full btn-primary text-white font-semibold py-3 rounded-xl transition-all"
                        >
                            + Adicionar Tarefa
                        </button>
                    </form>
                </div>

                <!-- LISTA DE TAREFAS -->
                <div>
                    ${
                      allTodos.length === 0
                        ? `
                            <div class="glass rounded-3xl p-12 text-center shadow-2xl">
                                <p class="text-4xl mb-3">📋</p>
                                <p class="text-slate-300 font-semibold text-lg">Nenhuma tarefa cadastrada ainda</p>
                                <p class="text-slate-500 text-sm mt-2">Crie sua primeira tarefa acima!</p>
                            </div>
                        `
                        : `
                            <div class="space-y-3">
                                ${allTodos.map((todo) => this.renderTodoCard(todo)).join("")}
                            </div>
                        `
                    }
                </div>
            </div>
        `;

    // Adicionar listeners
    document
      .getElementById("addTodoForm")
      .addEventListener("submit", (e) => this.handleAddTodo(e));
    document
      .getElementById("logoutBtn")
      .addEventListener("click", () => this.handleLogout());

    // Listeners para cada tarefa
    allTodos.forEach((todo) => {
      const completeBtn = document.getElementById(`complete-${todo.id}`);
      const deleteBtn = document.getElementById(`delete-${todo.id}`);

      if (completeBtn)
        completeBtn.addEventListener("click", () =>
          this.handleToggleTodo(todo.id),
        );
      if (deleteBtn)
        deleteBtn.addEventListener("click", () =>
          this.handleDeleteTodo(todo.id),
        );
    });
  }

  // ===== RENDERIZAR CARD DE TAREFA =====
  renderTodoCard(todo) {
    const typeBadges = {
      work: { class: "badge-work", label: "💼 Trabalho" },
      personal: { class: "badge-personal", label: "🎯 Pessoal" },
      study: { class: "badge-study", label: "📚 Estudos" },
    };

    const badge = typeBadges[todo.type] || typeBadges.personal;
    const isCompleted = todo.done;

    return `
            <div class="task-card glass rounded-2xl p-6 shadow-lg glass-hover transition-all ${isCompleted ? "task-completed" : ""}">
                <div class="flex items-start justify-between">
                    <div class="flex-1">
                        <h3 class="task-title text-lg font-semibold text-slate-200 ${isCompleted ? "line-through text-slate-400" : ""}">
                            ${this.escapeHtml(todo.title)}
                        </h3>
                        
                        ${
                          todo.description
                            ? `
                            <p class="task-description text-slate-400 text-sm mt-2 ${isCompleted ? "line-through text-slate-500" : ""}">
                                ${this.escapeHtml(todo.description)}
                            </p>
                        `
                            : ""
                        }

                        <div class="flex items-center gap-3 mt-4">
                            <span class="px-3 py-1 rounded-full text-xs font-medium ${badge.class}">
                                ${badge.label}
                            </span>
                            <span class="text-xs text-slate-500">
                                ${new Date(todo.createdAt).toLocaleDateString(
                                  "pt-BR",
                                  {
                                    year: "numeric",
                                    month: "short",
                                    day: "numeric",
                                  },
                                )}
                            </span>
                        </div>
                    </div>

                    <!-- BOTÕES -->
                    <div class="flex gap-2 ml-4">
                        <button 
                            id="complete-${todo.id}" 
                            class="btn-secondary px-4 py-2 rounded-lg text-xs font-semibold hover:bg-green-500/30 hover:border-green-500/50 transition-all whitespace-nowrap"
                        >
                            ${isCompleted ? "✓ Feito" : "Concluir"}
                        </button>
                        <button 
                            id="delete-${todo.id}" 
                            class="btn-secondary px-4 py-2 rounded-lg text-xs font-semibold hover:bg-red-500/30 hover:border-red-500/50 transition-all"
                        >
                            🗑
                        </button>
                    </div>
                </div>
            </div>
        `;
  }

  // ===== MANIPULADORES DE EVENTOS =====

  // Validar e fazer login
  handleLogin(e) {
    e.preventDefault();

    const email = document.getElementById("loginEmail").value.trim();
    const password = document.getElementById("loginPassword").value;

    // Limpar mensagens de erro
    const emailErrorEl = document.getElementById("loginEmailError");
    const passwordErrorEl = document.getElementById("loginPasswordError");
    emailErrorEl.classList.add("hidden");
    passwordErrorEl.classList.add("hidden");

    let hasError = false;

    // Validar e-mail
    if (!email) {
      emailErrorEl.textContent = "E-mail é obrigatório";
      emailErrorEl.classList.remove("hidden");
      hasError = true;
    } else if (!validators.validateEmail(email)) {
      emailErrorEl.textContent = "E-mail inválido";
      emailErrorEl.classList.remove("hidden");
      hasError = true;
    }

    // Validar senha
    if (!password) {
      passwordErrorEl.textContent = "Senha é obrigatória";
      passwordErrorEl.classList.remove("hidden");
      hasError = true;
    }

    if (hasError) return;

    // Fazer login
    const result = this.appState.login(email, password);

    if (result.success) {
      this.renderDashboard();
    } else {
      this.renderLoginScreen(result.error);
    }
  }

  // Validar e cadastrar novo usuário
  handleSignup(e) {
    e.preventDefault();

    const name = document.getElementById("signupName").value.trim();
    const email = document.getElementById("signupEmail").value.trim();
    const password = document.getElementById("signupPassword").value;

    // Limpar mensagens de erro
    const nameErrorEl = document.getElementById("signupNameError");
    const emailErrorEl = document.getElementById("signupEmailError");
    const passwordErrorEl = document.getElementById("signupPasswordError");
    nameErrorEl.classList.add("hidden");
    emailErrorEl.classList.add("hidden");
    passwordErrorEl.classList.add("hidden");

    let hasError = false;

    // Validar nome
    if (!validators.validateName(name)) {
      nameErrorEl.textContent = "Nome deve ter pelo menos 3 caracteres";
      nameErrorEl.classList.remove("hidden");
      hasError = true;
    }

    // Validar e-mail
    if (!email) {
      emailErrorEl.textContent = "E-mail é obrigatório";
      emailErrorEl.classList.remove("hidden");
      hasError = true;
    } else if (!validators.validateEmail(email)) {
      emailErrorEl.textContent = "E-mail inválido";
      emailErrorEl.classList.remove("hidden");
      hasError = true;
    }

    // Validar senha
    if (!validators.validatePassword(password)) {
      passwordErrorEl.textContent = "Senha deve ter pelo menos 6 caracteres";
      passwordErrorEl.classList.remove("hidden");
      hasError = true;
    }

    if (hasError) return;

    // Fazer signup
    const result = this.appState.signup(name, email, password);

    if (result.success) {
      this.renderDashboard();
    } else {
      this.renderSignupScreen(result.error);
    }
  }

  // Adicionar nova tarefa
  handleAddTodo(e) {
    e.preventDefault();

    const title = document.getElementById("todoTitle").value.trim();
    const type = document.getElementById("todoType").value;
    const description = document.getElementById("todoDescription").value.trim();

    const titleErrorEl = document.getElementById("titleError");
    titleErrorEl.classList.add("hidden");

    // Validar título
    if (!validators.validateTitle(title)) {
      titleErrorEl.textContent = "Título é obrigatório";
      titleErrorEl.classList.remove("hidden");
      return;
    }

    // Adicionar tarefa
    this.appState.addTodo(title, type, description);

    // Limpar formulário
    document.getElementById("todoTitle").value = "";
    document.getElementById("todoType").value = "work";
    document.getElementById("todoDescription").value = "";

    // Reenderizar dashboard
    this.renderDashboard();
  }

  // Marcar tarefa como concluída
  handleToggleTodo(todoId) {
    this.appState.toggleTodo(todoId);
    this.renderDashboard();
  }

  // Deletar tarefa
  handleDeleteTodo(todoId) {
    if (confirm("Deseja deletar esta tarefa?")) {
      this.appState.deleteTodo(todoId);
      this.renderDashboard();
    }
  }

  // Fazer logout
  handleLogout() {
    if (confirm("Deseja sair?")) {
      this.appState.logout();
      this.renderLoginScreen();
    }
  }

  // Escapar HTML para evitar injeção
  escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
  }
}

// ===========================================================================================
// INICIALIZAÇÃO DA APLICAÇÃO
// Responsabilidade: Iniciar o aplicativo quando o DOM estiver pronto
// ===========================================================================================
document.addEventListener("DOMContentLoaded", () => {
  const appState = new AppState();
  const renderer = new Renderer(appState);

  // Renderizar tela apropriada baseado no estado
  if (appState.currentScreen === "login") {
    renderer.renderLoginScreen();
  } else if (appState.currentScreen === "dashboard") {
    renderer.renderDashboard();
  }
});
