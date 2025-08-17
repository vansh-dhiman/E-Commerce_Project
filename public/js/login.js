document.getElementById("loginForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value.trim();

  try {
    const res = await fetch("/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password })
    });

    const data = await res.json();
    document.getElementById("msg").innerText = data.message;

    if (res.ok) {
      // ✅ JWT token ko localStorage me store karo
      localStorage.setItem("token", data.token);

      // ✅ Redirect product page par
      window.location.href = "/productListing";
    }
  } catch (err) {
    document.getElementById("msg").innerText = "Error: " + err.message;
  }
});
