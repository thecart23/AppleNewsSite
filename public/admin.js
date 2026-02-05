// admin.js
const API = "/api";
const token = localStorage.getItem("admin_token");
if (!token) {
  window.location.href = "/login.html";
}

function authHeaders(){
  return { "Authorization": "Bearer " + token };
}

async function loadNews(){
  const res = await fetch(`${API}/news`);
  return res.json();
}

async function renderAdminList(){
  const list = await loadNews();
  const container = document.getElementById("adminList");
  container.innerHTML = "";
  if (!list.length) { container.innerHTML = "<p class='muted'>Nessuna news.</p>"; return; }
  list.slice().reverse().forEach(n => {
    const div = document.createElement("div");
    div.className = "admin-item";
    const img = document.createElement("img");
    img.src = n.imageUrl || "";
    const meta = document.createElement("div"); meta.className="meta";
    meta.innerHTML = `<h4>${escapeHtml(n.title)}</h4><p class='muted'>${escapeHtml(n.description.slice(0,120))}…</p><small class='muted'>${n.category || 'Generale'} • ${new Date(n.createdAt).toLocaleString()}</small>`;
    const btns = document.createElement("div");
    btns.style.marginTop = "8px";
    const del = document.createElement("button");
    del.className="btn-ghost"; del.textContent="Elimina";
    del.addEventListener("click", async ()=> {
      if (!confirm("Eliminare questa news?")) return;
      await fetch(`${API}/news/${n.id}`, { method: "DELETE", headers: authHeaders() });
      renderAdminList();
    });
    btns.appendChild(del);
    meta.appendChild(btns);
    div.appendChild(img); div.appendChild(meta);
    container.appendChild(div);
  });
}

// form submit
document.getElementById("newsForm").addEventListener("submit", async (e)=>{
  e.preventDefault();
  const form = e.target;
  const fd = new FormData(form);
  const res = await fetch(`${API}/news`, { method: "POST", headers: { "Authorization":"Bearer " + token }, body: fd });
  if (res.ok) {
    alert("News pubblicata!");
    form.reset(); renderAdminList();
  } else {
    const err = await res.json(); alert("Errore: " + (err.error || "unknown"));
  }
});

document.getElementById("clearAll").addEventListener("click", async ()=>{
  if (!confirm("Cancella TUTTE le news e immagini?")) return;
  await fetch(`${API}/news`, { method: "DELETE", headers: authHeaders() });
  renderAdminList();
});

function escapeHtml(s){ if(!s) return ""; return s.replace(/[&<>"']/g, (m)=>({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":"&#39;"}[m])); }

renderAdminList();
