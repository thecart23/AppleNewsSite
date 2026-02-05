// script.js
const API = "/api";

async function fetchNews() {
  const res = await fetch(`${API}/news`);
  return await res.json();
}

async function fetchCategories() {
  const res = await fetch(`${API}/categories`);
  return await res.json();
}

function qs(sel){ return document.querySelector(sel); }
function qsa(sel){ return Array.from(document.querySelectorAll(sel)); }

function formatDate(iso){
  return new Date(iso).toLocaleString("it-IT");
}

// Modal handling
const modal = qs("#modal");
const modalClose = qs("#modalClose");
const modalImg = qs("#modalImg");
const modalTitle = qs("#modalTitle");
const modalDesc = qs("#modalDesc");
const commentsList = qs("#commentsList");
const commentForm = qs("#commentForm");
let currentNewsId = null;

modalClose.addEventListener("click", ()=> modal.classList.add("hidden"));
modal.addEventListener("click", e => { if(e.target === modal) modal.classList.add("hidden"); });

async function openModal(item) {
  currentNewsId = item.id;
  modalImg.src = item.imageUrl || "";
  modalTitle.textContent = item.title;
  modalDesc.textContent = item.description;
  modal.classList.remove("hidden");
  await loadComments(item.id);
}

async function loadComments(newsId){
  commentsList.innerHTML = "<p class='muted'>Caricamento...</p>";
  const res = await fetch(`${API}/news/${newsId}/comments`);
  const data = await res.json();
if (!data.length) commentsList.innerHTML = "<p class='muted'>Nessun commento — sii il primo!</p>";
else commentsList.innerHTML = data.map(c => {
  const voted = JSON.parse(localStorage.getItem('voted_comments') || "{}");
  const userVote = voted[c.id]; // "like" | "dislike" | undefined
  return `
    <div class="comment">
      <strong>${escapeHtml(c.name)}</strong>
      <small>${formatDate(c.createdAt)}</small>
      <p>${escapeHtml(c.message)}</p>
      <div class="comment-actions">
        <button class="like-btn ${userVote==='like'?'voted':''}" data-id="${c.id}">👍 <span>${c.likes||0}</span></button>
        <button class="dislike-btn ${userVote==='dislike'?'voted':''}" data-id="${c.id}">👎 <span>${c.dislikes||0}</span></button>
      </div>
    </div>
  `;
}).join("");

const voted = JSON.parse(localStorage.getItem('voted_comments') || "{}");

// Like button
qsa(".like-btn").forEach(btn=>{
  btn.addEventListener("click", async ()=>{
    const id = btn.dataset.id;
    const userVote = voted[id];

    if(userVote==="like") return; // già like, niente da fare

    const res = await fetch(`${API}/comments/${id}/like`, {method:"POST"});
    if(res.ok){
      const updated = await res.json();
      btn.querySelector("span").textContent = updated.likes;
      btn.classList.add("voted");

      // se prima era dislike, togli 1 dislike sul backend e frontend
      if(userVote==="dislike"){
        const sibling = btn.nextElementSibling; // bottone dislike
        if(sibling){
          sibling.querySelector("span").textContent = Math.max(0, updated.dislikes-1);
          sibling.classList.remove("voted");
        }
      }
      voted[id] = "like";
      localStorage.setItem("voted_comments", JSON.stringify(voted));
    }
  });
});

// Dislike button
qsa(".dislike-btn").forEach(btn=>{
  btn.addEventListener("click", async ()=>{
    const id = btn.dataset.id;
    const userVote = voted[id];

    if(userVote==="dislike") return; // già dislike, niente da fare

    const res = await fetch(`${API}/comments/${id}/dislike`, {method:"POST"});
    if(res.ok){
      const updated = await res.json();
      btn.querySelector("span").textContent = updated.dislikes;
      btn.classList.add("voted");

      // se prima era like, togli 1 like sul frontend
      if(userVote==="like"){
        const sibling = btn.previousElementSibling; // bottone like
        if(sibling){
          sibling.querySelector("span").textContent = Math.max(0, updated.likes-1);
          sibling.classList.remove("voted");
        }
      }
      voted[id] = "dislike";
      localStorage.setItem("voted_comments", JSON.stringify(voted));
    }
  });
});

}

function escapeHtml(s){ if(!s) return ""; return s.replace(/[&<>"']/g, (m)=>({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":"&#39;"}[m])); }

// comment submit
commentForm.addEventListener("submit", async (e)=>{
  e.preventDefault();
  const fd = new FormData(commentForm);
  const payload = { name: fd.get("name"), message: fd.get("message") };
  const res = await fetch(`${API}/news/${currentNewsId}/comments`, {
    method: "POST", headers: {"Content-Type":"application/json"}, body: JSON.stringify(payload)
  });
  if (res.ok) {
    commentForm.reset();
    loadComments(currentNewsId);
  } else alert("Errore invio commento");
});

// render list
async function renderList(){
  const list = await fetchNews();
  const container = qs("#news-list");
  container.innerHTML = "";
  const tpl = qs("#cardTemplate");
  const searchVal = qs("#search").value.trim().toLowerCase();
  const catFilter = qs("#categoryFilter").value;
  const sortBy = qs("#sortBy").value;

  let items = list.slice();
  if (searchVal) items = items.filter(i => i.title.toLowerCase().includes(searchVal) || i.description.toLowerCase().includes(searchVal));
  if (catFilter) items = items.filter(i => i.category === catFilter);
  if (sortBy === "newest") items.sort((a,b)=> new Date(b.createdAt)-new Date(a.createdAt));
  if (sortBy === "oldest") items.sort((a,b)=> new Date(a.createdAt)-new Date(b.createdAt));
  if (sortBy === "title") items.sort((a,b)=> a.title.localeCompare(b.title));

  if (!items.length) {
    container.innerHTML = `<p class="muted">Nessuna news trovata.</p>`;
    return;
  }

  items.forEach(item => {
    const node = tpl.content.cloneNode(true);
    node.querySelector(".card-title").textContent = item.title;
    node.querySelector(".card-desc").textContent = item.description.slice(0,140) + (item.description.length>140?'…':'');
    node.querySelector(".card-author").textContent = item.author || "Redazione";
    node.querySelector(".card-time").textContent = formatDate(item.createdAt);
    const img = node.querySelector(".card-img");
    if (item.imageUrl) img.src = item.imageUrl;
    else img.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='400'%3E%3Crect width='100%' height='100%' fill='%230b0b0b'/%3E%3C/svg%3E";
    node.querySelector(".card-tag").textContent = item.category || "Generale";

    const card = node.querySelector(".card");
    card.addEventListener("click", () => openModal(item));
    container.appendChild(node);
    // IntersectionObserver animation
    observer.observe(container.lastElementChild);
  });
}

// category populate
async function populateCategories(){
  const cats = await fetchCategories();
  const sel = qs("#categoryFilter");
  sel.innerHTML = `<option value="">Tutte le categorie</option>` + cats.map(c=>`<option value="${c}">${c}</option>`).join("");
}

// search/filters
qs("#search").addEventListener("input", debounce(()=> renderList(), 250));
qs("#categoryFilter").addEventListener("change", renderList);
qs("#sortBy").addEventListener("change", renderList);

// theme toggle
const themeToggle = qs("#themeToggle");
themeToggle.addEventListener("click", () => {
  const isDark = document.documentElement.classList.toggle("light-mode");
  themeToggle.textContent = isDark ? "Dark" : "Light";
});

// keyboard escape to close modal
document.addEventListener("keydown", e => { if (e.key === "Escape") modal.classList.add("hidden"); });

// debounce helper
function debounce(fn, wait){ let t; return (...a)=>{ clearTimeout(t); t=setTimeout(()=>fn(...a), wait); } }

// simple observer for reveal animations
const observer = new IntersectionObserver((entries)=>{
  entries.forEach(ent=>{
    if (ent.isIntersecting) ent.target.classList.add("reveal");
  });
}, { threshold: 0.15 });

// initial load
(async ()=>{
  await populateCategories();
  await renderList();
})();
