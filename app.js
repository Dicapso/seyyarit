(function () {
  const $ = (s) => document.querySelector(s);
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const waLink = (msg) => `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(msg)}`;
  const askLink = (name) => waLink(`Salam! "${name}" qiyməti ilə maraqlanıram.`);

  // Contacts
  document.querySelectorAll(".js-wa").forEach((a) => (a.href = waLink("Salam, Səyyar IT xidmətləri ilə bağlı sualım var.")));
  document.querySelectorAll(".js-phone").forEach((a) => {
    a.textContent = CONTACT.phone;
    a.href = "tel:" + CONTACT.phone.replace(/\s/g, "");
  });
  document.querySelectorAll(".js-phone-fab").forEach((a) => (a.href = "tel:" + CONTACT.phone.replace(/\s/g, "")));
  document.querySelectorAll(".js-phone-num").forEach((el) => (el.textContent = CONTACT.phone));
  document.querySelectorAll(".js-ig").forEach((a) => {
    if (!CONTACT.instagram) return a.closest("li, .fab-item")?.remove();
    a.href = "https://instagram.com/" + CONTACT.instagram;
    if (a.classList.contains("js-ig-text")) a.textContent = "@" + CONTACT.instagram;
  });
  document.querySelectorAll(".js-tg").forEach((a) => {
    if (!CONTACT.telegram) return a.closest("li, .fab-item")?.remove();
    a.href = "https://t.me/" + CONTACT.telegram;
  });
  document.querySelectorAll(".js-mail").forEach((a) => {
    a.href = "mailto:" + CONTACT.email;
    if (a.classList.contains("js-mail-text")) a.textContent = CONTACT.email;
  });
  $("#yr").textContent = new Date().getFullYear();

  // Mobile menu
  $("#burger").addEventListener("click", () => document.body.classList.toggle("menu-open"));
  $("#menu").addEventListener("click", (e) => e.target.tagName === "A" && document.body.classList.remove("menu-open"));

  // Price display: SHOW_PRICES=false → "Qiyməti öyrən" (WhatsApp)
  function priceTag(p, name) {
    if (!SHOW_PRICES) return `<a class="price ask" href="${askLink(name)}" target="_blank" rel="noopener">Qiyməti öyrən</a>`;
    if (p == null) return `<span class="price soon">Tezliklə</span>`;
    return `<span class="price">${typeof p === "number" ? p + " ₼" : esc(p)}</span>`;
  }

  // Services
  const tabs = $("#svcTabs"), grid = $("#svcGrid");
  function showCat(id) {
    const cat = SERVICE_CATEGORIES.find((c) => c.id === id);
    tabs.querySelectorAll("button").forEach((b) => b.setAttribute("aria-selected", b.dataset.id === id));
    const note = SHOW_PRICES ? cat.note : null;
    grid.innerHTML = (note ? `<p class="cat-note">ℹ️ ${esc(note)}</p>` : "") +
      cat.services.map((s) => `
      <article class="svc">
        <div class="svc-top"><div class="svc-ic">${cat.icon}</div>${priceTag(s.price, s.name)}</div>
        <h3>${esc(s.name)}</h3>
        ${s.desc ? `<p>${esc(s.desc)}</p>` : ""}
        <button class="link" data-order="${esc(s.name)}">Sifariş et →</button>
      </article>`).join("");
  }
  $("#statCats").textContent = SERVICE_CATEGORIES.length;
  $("#statSvcs").textContent = SERVICE_CATEGORIES.reduce((n, c) => n + c.services.length, 0) + "+";
  tabs.innerHTML = SERVICE_CATEGORIES.map((c) =>
    `<button role="tab" data-id="${c.id}"><span>${c.icon}</span>${esc(c.title)}<em>${c.services.length}</em></button>`).join("");
  tabs.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) showCat(b.dataset.id); });
  showCat(SERVICE_CATEGORIES[0].id);

  // Product categories (image cards)
  const catImg = Object.fromEntries(PRODUCT_CATEGORIES.map((c) => [c.id, c.img]));
  const count = (id) => PRODUCTS.filter((p) => p.cat === id).length;
  $("#catGrid").innerHTML = PRODUCT_CATEGORIES.map((c) => `
    <button class="cat-card" data-c="${esc(c.id)}">
      <img src="${esc(c.img)}" alt="" loading="lazy">
      <span class="cat-body"><b>${esc(c.id)}</b><small>${esc(c.desc)}</small></span>
      <em>${count(c.id)} məhsul</em>
    </button>`).join("");
  $("#catGrid").addEventListener("click", (e) => {
    const b = e.target.closest("[data-c]");
    if (!b) return;
    activeCat = b.dataset.c; renderProducts();
    $("#prodGrid").scrollIntoView({ behavior: "smooth", block: "start" });
  });

  // Products
  const cats = ["Hamısı", ...PRODUCT_CATEGORIES.map((c) => c.id)];
  let activeCat = "Hamısı";
  const chips = $("#prodChips"), pgrid = $("#prodGrid"), search = $("#prodSearch");
  chips.innerHTML = cats.map((c) => `<button data-c="${esc(c)}">${esc(c)}</button>`).join("");
  function renderProducts() {
    const q = search.value.trim().toLowerCase();
    chips.querySelectorAll("button").forEach((b) => b.classList.toggle("on", b.dataset.c === activeCat));
    const list = PRODUCTS.filter((p) => (activeCat === "Hamısı" || p.cat === activeCat) &&
      (p.name + " " + p.note + " " + p.cat).toLowerCase().includes(q));
    pgrid.innerHTML = list.map((p) => `
      <article class="prod">
        <div class="prod-img">
          <img src="${esc(p.img || catImg[p.cat] || "")}" alt="${esc(p.name)}" loading="lazy">
          ${p.img ? "" : `<span class="prod-ic">${p.icon}</span>`}
        </div>
        <div class="prod-info">
          <span class="tag">${esc(p.cat)}</span>
          <h3>${esc(p.name)}</h3>
          <p>${esc(p.note)}</p>
        </div>
        <div class="prod-foot${SHOW_PRICES ? "" : " ask"}">
          ${SHOW_PRICES ? `<b>${p.price ? p.price + " ₼" : "Qiymət soruşun"}</b>` : `<span class="muted-sm">Qiymət — sorğu ilə</span>`}
          <a class="btn btn-sm" target="_blank" rel="noopener" href="${askLink(p.name)}">${SHOW_PRICES ? "Sifariş" : "Qiyməti öyrən"}</a>
        </div>
      </article>`).join("");
    $("#prodEmpty").hidden = list.length > 0;
  }
  chips.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) { activeCat = b.dataset.c; renderProducts(); } });
  search.addEventListener("input", renderProducts);
  renderProducts();

  // Grid / list view toggle
  const views = $("#viewToggle");
  const setView = (v) => {
    pgrid.classList.toggle("list", v === "list");
    views.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.v === v));
    try { localStorage.setItem("prodView", v); } catch (_) {}
  };
  views.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) setView(b.dataset.v); });
  let saved = "grid"; try { saved = localStorage.getItem("prodView") || "grid"; } catch (_) {}
  setView(saved);

  // Form
  const sel = $("#formService");
  sel.innerHTML = SERVICE_CATEGORIES.map((c) =>
    `<optgroup label="${esc(c.title)}">${c.services.map((s) => `<option>${esc(s.name)}</option>`).join("")}</optgroup>`).join("") +
    `<optgroup label="Məhsullar">${PRODUCTS.map((p) => `<option>${esc(p.name)}</option>`).join("")}</optgroup>`;

  // Popular services (hero)
  const all = SERVICE_CATEGORIES.flatMap((c) => c.services.map((s) => ({ ...s, icon: c.icon })));
  $("#popular").innerHTML = POPULAR.map((n) => all.find((s) => s.name === n)).filter(Boolean).map((s) => `
    <button class="hc-row" data-order="${esc(s.name)}">
      <span class="hc-ic">${s.icon}</span><span class="hc-name">${esc(s.name)}</span>
      ${SHOW_PRICES ? priceTag(s.price, s.name) : `<span class="hc-go">→</span>`}
    </button>`).join("");

  function goOrder(e) {
    const b = e.target.closest("[data-order]");
    if (!b) return;
    sel.value = b.dataset.order;
    $("#elaqe").scrollIntoView({ behavior: "smooth" });
  }
  grid.addEventListener("click", goOrder);
  $("#popular").addEventListener("click", goOrder);

  $("#orderForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    const msg = `Salam! Sifariş:\nAd: ${f.get("ad")}\nTelefon: ${f.get("tel")}\nXidmət: ${f.get("xidmet")}\nÜnvan: ${f.get("unvan") || "-"}\nQeyd: ${f.get("qeyd") || "-"}`;
    window.open(waLink(msg), "_blank", "noopener");
  });

  // Floating contact bubble
  const fab = $("#fab");
  $("#fabBtn").addEventListener("click", () => {
    const open = fab.classList.toggle("open");
    $("#fabBtn").setAttribute("aria-expanded", open);
  });
  document.addEventListener("click", (e) => { if (!fab.contains(e.target)) { fab.classList.remove("open"); $("#fabBtn").setAttribute("aria-expanded", false); } });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") fab.classList.remove("open"); });
  setTimeout(() => { if (!fab.classList.contains("open")) fab.classList.add("hint"); }, 6000);
})();
