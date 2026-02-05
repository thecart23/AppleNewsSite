// login.js
document.getElementById("loginForm").addEventListener("submit", async (e)=>{
  e.preventDefault();
  const pw = e.target.password.value;
  const res = await fetch("/api/login", { method: "POST", headers: {"Content-Type":"application/json"}, body: JSON.stringify({ password: pw })});
  if (res.ok) {
    const data = await res.json();
    localStorage.setItem("admin_token", data.token);
    window.location.href = "/admin.html";
  } else {
    alert("Password errata");
  }
});
