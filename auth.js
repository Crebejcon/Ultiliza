(() => {
  const SUPABASE_URL = "https://yyxlhacsfabmmomflqyr.supabase.co";
  const SUPABASE_KEY = "sb_publishable_f38MNLRMZidVnHgYFuGpdA_o8GlRyyU";
  const client = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
  const $ = (id) => document.getElementById(id);
  const modal = $("accountDialog");
  const status = $("authStatus");
  const accountButton = $("accountBtn");
  const form = $("authForm");
  let mode = "login";

  function message(text, error = false) {
    status.textContent = text;
    status.className = error ? "auth-status is-error" : "auth-status";
  }
  function showMode(next) {
    mode = next;
    $("authSubmit").textContent = mode === "signup" ? "Criar minha conta" : "Entrar";
    $("nameField").hidden = mode !== "signup";
    $("authSwitch").textContent = mode === "signup" ? "Já tenho uma conta — entrar" : "Ainda não tenho conta — criar";
    message("");
  }
  function openDialog() {
    modal.showModal();
    showMode("login");
  }
  async function refreshUser(user) {
    if (!user) {
      accountButton.textContent = "Entrar / Criar conta";
      $("accountSummary").hidden = true;
      return;
    }
    accountButton.textContent = "Minha conta";
    $("accountSummary").hidden = false;
    $("accountEmail").textContent = user.email || "";
    const { data, error } = await client.from("profiles")
      .select("display_name, plan, role")
      .eq("id", user.id).maybeSingle();
    if (error) {
      $("accountName").textContent = "Conta conectada";
      $("accountPlan").textContent = "Plano: Free";
      return;
    }
    $("accountName").textContent = data?.display_name || "Minha conta";
    $("accountPlan").textContent = "Plano: " + (data?.plan || "free").toUpperCase();
  }
  accountButton.addEventListener("click", async () => {
    const { data } = await client.auth.getSession();
    if (!data.session) return openDialog();
    $("accountSummary").hidden = !$("accountSummary").hidden;
  });
  $("authClose").addEventListener("click", () => modal.close());
  $("authSwitch").addEventListener("click", () => showMode(mode === "login" ? "signup" : "login"));
  $("signOutBtn").addEventListener("click", async () => {
    const { error } = await client.auth.signOut();
    if (error) return message(error.message, true);
    $("accountSummary").hidden = true;
    modal.close();
    await refreshUser(null);
  });
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const email = $("authEmail").value.trim();
    const password = $("authPassword").value;
    const name = $("authName").value.trim();
    if (mode === "signup" && !name) return message("Informe seu nome.", true);
    $("authSubmit").disabled = true;
    message(mode === "signup" ? "Criando sua conta..." : "Entrando...");
    try {
      if (mode === "signup") {
        const { data, error } = await client.auth.signUp({
          email, password, options: { data: { display_name: name } }
        });
        if (error) throw error;
        if (!data.session) {
          message("Conta criada! Confira seu e-mail para confirmar o cadastro antes de entrar.");
        } else {
          message("Conta criada com sucesso!");
          await refreshUser(data.user);
          setTimeout(() => modal.close(), 900);
        }
      } else {
        const { data, error } = await client.auth.signInWithPassword({ email, password });
        if (error) throw error;
        message("Login realizado!");
        await refreshUser(data.user);
        setTimeout(() => modal.close(), 700);
      }
    } catch (error) {
      message(error.message || "Não foi possível concluir. Tente novamente.", true);
    } finally {
      $("authSubmit").disabled = false;
    }
  });
  client.auth.onAuthStateChange((_event, session) => {
    refreshUser(session?.user || null);
  });
  client.auth.getSession().then(({ data }) => refreshUser(data.session?.user || null));
  window.utilizaSupabase = client;
})();