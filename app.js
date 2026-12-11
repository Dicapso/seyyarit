(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (t) => String(t ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const waLink = (msg) => `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(msg)}`;
  const askLink = (name) => waLink(`Salam! "${name}" qiyməti ilə maraqlanıram.`);
  const tel = () => "tel:" + CONTACT.phone.replace(/\s/g, "");
  const SITE = "Səyyar IT Xidmətləri";

  // Azərbaycan hərflərini sadələşdir: "sebeke" yazanda "Şəbəkə" tapılsın
  const norm = (t) => String(t).toLowerCase()
    .replace(/[əä]/g, "e").replace(/ı/g, "i").replace(/i̇/g, "i").replace(/ö/g, "o").replace(/ü/g, "u")
    .replace(/ş/g, "s").replace(/ç/g, "c").replace(/ğ/g, "g").replace(/[‑–—]/g, "-");

  const SVC = SERVICE_CATEGORIES;
  const PCAT = PRODUCT_CATEGORIES;
  const pcatById = Object.fromEntries(PCAT.map((c) => [c.id, c]));
  const pcatBySlug = Object.fromEntries(PCAT.map((c) => [c.slug, c]));
  const svcCount = SVC.reduce((n, c) => n + c.services.length, 0);
  const prodCount = (id) => PRODUCTS.filter((p) => p.cat === id).length;
  const GAL = typeof GALLERY !== "undefined" ? GALLERY : [];

  let orderPrefill = null; // "Sifariş et" düyməsindən əlaqə formuna
  let highlight = null;    // axtarışdan gələndə kartı vurğula

  /* ---------- Contacts ---------- */
  function wireContacts(root = document) {
    $$(".js-wa", root).forEach((a) => (a.href = waLink("Salam, Səyyar IT xidmətləri ilə bağlı sualım var.")));
    $$(".js-phone", root).forEach((a) => { a.textContent = CONTACT.phone; a.href = tel(); });
    $$(".js-phone-fab, .js-phone-btn", root).forEach((a) => (a.href = tel()));
    $$(".js-phone-num", root).forEach((el) => (el.textContent = CONTACT.phone));
    $$(".js-ig", root).forEach((a) => {
      if (!CONTACT.instagram) return a.closest("li, .fab-item")?.remove();
      a.href = "https://instagram.com/" + CONTACT.instagram;
      if (a.classList.contains("js-ig-text")) a.textContent = "@" + CONTACT.instagram;
    });
    $$(".js-tg", root).forEach((a) => {
      if (!CONTACT.telegram) return a.closest("li, .fab-item")?.remove();
      a.href = "https://t.me/" + CONTACT.telegram;
    });
    $$(".js-mail", root).forEach((a) => { a.href = "mailto:" + CONTACT.email; a.textContent = CONTACT.email; });
  }
  wireContacts();
  $("#yr").textContent = new Date().getFullYear();

  /* ---------- Shared pieces ---------- */
  function priceTag(p, name) {
    if (!SHOW_PRICES) return `<a class="price ask" href="${askLink(name)}" target="_blank" rel="noopener">Qiyməti öyrən</a>`;
    if (p == null) return `<span class="price soon">Tezliklə</span>`;
    return `<span class="price">${typeof p === "number" ? p + " ₼" : esc(p)}</span>`;
  }
  const crumbs = (items) => `<nav class="crumbs" aria-label="Yol"><a href="#/">Ana səhifə</a>${items.map(([t, h]) =>
    ` <span>/</span> ${h ? `<a href="${h}">${esc(t)}</a>` : `<b>${esc(t)}</b>`}`).join("")}</nav>`;
  const pageHead = (eyebrow, title, text) =>
    `<div class="sec-head"><span class="eyebrow">${esc(eyebrow)}</span><h1 class="h2">${esc(title)}</h1>${text ? `<p>${esc(text)}</p>` : ""}</div>`;

  const svcTiles = () => `<div class="svc-tiles">${SVC.map((c) => `
    <a class="svc-tile" href="#/xidmetler/${c.id}">
      <span class="svc-tile-ic">${c.icon}</span><b>${esc(c.title)}</b><em>${c.services.length} xidmət</em>
    </a>`).join("")}</div>`;

  const catCards = () => `<div class="cat-grid">${PCAT.map((c) => `
    <a class="cat-card" href="#/mehsullar/${c.slug}">
      <img src="${esc(c.img)}" alt="" loading="lazy">
      <span class="cat-body"><b>${esc(c.id)}</b><small>${esc(c.desc)}</small></span>
      <em>${prodCount(c.id)} məhsul</em>
    </a>`).join("")}</div>`;

  const galleryGrid = (list) => `<div class="gal-grid">${list.map((g) => `
    <figure class="gal-item" data-gi="${GAL.indexOf(g)}" tabindex="0" role="button" aria-label="${esc(g.title)}">
      <img src="${esc(g.img)}" alt="${esc(g.title)}" loading="lazy">
      <figcaption><b>${esc(g.title)}</b>${g.desc ? `<small>${esc(g.desc)}</small>` : ""}</figcaption>
    </figure>`).join("")}</div>`;

  const svcCard = (s, cat) => `
    <article class="svc" data-name="${esc(s.name)}">
      <div class="svc-top"><div class="svc-ic">${cat.icon}</div>${priceTag(s.price, s.name)}</div>
      <h3>${esc(s.name)}</h3>
      ${s.desc ? `<p>${esc(s.desc)}</p>` : ""}
      <button class="link" data-order="${esc(s.name)}">Sifariş et →</button>
    </article>`;

  const prodCard = (p) => `
    <article class="prod" data-name="${esc(p.name)}">
      <div class="prod-img">
        <img src="${esc(p.img || pcatById[p.cat]?.img || "")}" alt="${esc(p.name)}" loading="lazy">
        ${p.img ? "" : `<span class="prod-ic">${p.icon}</span>`}
      </div>
      <div class="prod-info">
        <a class="tag" href="#/mehsullar/${pcatById[p.cat]?.slug || ""}">${esc(p.cat)}</a>
        <h3>${esc(p.name)}</h3>
        <p>${esc(p.note)}</p>
      </div>
      <div class="prod-foot${SHOW_PRICES ? "" : " ask"}">
        ${SHOW_PRICES ? `<b>${p.price ? p.price + " ₼" : "Qiymət soruşun"}</b>` : `<span class="muted-sm">Qiymət — sorğu ilə</span>`}
        <a class="btn btn-sm" target="_blank" rel="noopener" href="${askLink(p.name)}">${SHOW_PRICES ? "Sifariş" : "Qiyməti öyrən"}</a>
      </div>
    </article>`;

  const steps = () => `<ol class="steps">
      <li><b>1</b><h3>Sorğu</h3><p>Zəng edin, WhatsApp yazın və ya formu doldurun.</p></li>
      <li><b>2</b><h3>Baxış və qiymət</h3><p>Ehtiyacı dəqiqləşdirir, şəffaf qiymət təklif edirik.</p></li>
      <li><b>3</b><h3>Yerində icra</h3><p>Usta ünvana gəlir, quraşdırma və yazılmanı edir.</p></li>
      <li><b>4</b><h3>Servis</h3><p>Zəmanət və sonrakı texniki dəstək.</p></li>
    </ol>`;

  const ctaBand = () => `<section class="cta-band">
      <div><h2 class="h3">Qiyməti öyrənmək istəyirsiniz?</h2><p>Ehtiyacınızı yazın — tezliklə cavab verək.</p></div>
      <div class="cta-btns"><a class="btn btn-wa js-wa" target="_blank" rel="noopener" href="#">WhatsApp-a yaz</a><a class="btn btn-ghost js-phone-btn" href="#">Zəng et</a></div>
    </section>`;

  /* ---------- Views ---------- */
  function viewHome() {
    const all = SVC.flatMap((c) => c.services.map((s) => ({ ...s, icon: c.icon, cat: c.id })));
    const pop = POPULAR.map((n) => all.find((s) => s.name === n)).filter(Boolean);
    return {
      title: `${SITE} — Proqram təminatı, təhlükəsizlik və şəbəkə həlləri`,
      html: `
      <section class="hero">
        <div class="hero-in">
          <div>
            <span class="pill">🚗 Ünvanınıza gəlirik — Bakı və rayonlar</span>
            <h1>Kompüterdən təhlükəsizliyə qədər — <em>bütün IT işləri</em> bir ünvanda</h1>
            <p class="lead">Windows və lisenziyalı proqramlar, kamera və turniket sistemləri, şəbəkə quraşdırılması. Usta ofisinizə, evinizə və ya obyektinizə gəlir.</p>
            <div class="hero-btns"><a href="#/xidmetler" class="btn">Xidmətlər</a><a href="#/mehsullar" class="btn btn-ghost">Məhsullar</a></div>
            <ul class="stats">
              <li><b>${SVC.length}</b><span>xidmət istiqaməti</span></li>
              <li><b>${svcCount}+</b><span>xidmət növü</span></li>
              <li><b>24/7</b><span>sorğu qəbulu</span></li>
            </ul>
          </div>
          <div class="hero-card">
            <div class="hc-head"><b>🔥 Populyar xidmətlər</b><a href="#/xidmetler">Hamısı →</a></div>
            <div class="popular">${pop.map((s) => `
              <a class="hc-row" href="#/xidmetler/${s.cat}" data-hl="${esc(s.name)}">
                <span class="hc-ic">${s.icon}</span><span class="hc-name">${esc(s.name)}</span><span class="hc-go">→</span>
              </a>`).join("")}</div>
          </div>
        </div>
      </section>

      <section class="block">
        <div class="block-head"><h2 class="h3">Xidmət istiqamətləri</h2><a href="#/xidmetler">Hamısı →</a></div>
        ${svcTiles()}
      </section>

      <section class="block">
        <div class="block-head"><h2 class="h3">Məhsul kateqoriyaları</h2><a href="#/mehsullar">Bütün məhsullar →</a></div>
        ${catCards()}
      </section>

      ${GAL.length ? `<section class="block">
        <div class="block-head"><h2 class="h3">Qalereya</h2><a href="#/qalereya">Hamısına bax →</a></div>
        ${galleryGrid(GAL.slice(0, 4))}
      </section>` : ""}

      <section class="block">
        <div class="block-head"><h2 class="h3">Necə işləyirik</h2></div>
        ${steps()}
      </section>
      ${ctaBand()}`
    };
  }

  function viewServices(id) {
    const cat = SVC.find((c) => c.id === id);
    if (!cat) return {
      title: `Xidmətlər — ${SITE}`,
      html: crumbs([["Xidmətlər"]]) + pageHead("Xidmətlər", "Bütün xidmət istiqamətləri", "İstiqaməti seçin — hər kateqoriyada konkret xidmətləri görəcəksiniz.") + svcTiles() + ctaBand()
    };
    const note = SHOW_PRICES ? cat.note : null;
    const others = SVC.filter((c) => c !== cat);
    return {
      title: `${cat.title} — ${SITE}`,
      html: crumbs([["Xidmətlər", "#/xidmetler"], [cat.title]]) +
        `<div class="cat-head"><span class="cat-head-ic">${cat.icon}</span><div>
          <span class="eyebrow">Xidmətlər · ${cat.services.length}</span><h1 class="h2">${esc(cat.title)}</h1></div></div>` +
        (note ? `<p class="cat-note">ℹ️ ${esc(note)}</p>` : "") +
        `<div class="svc-grid">${cat.services.map((s) => svcCard(s, cat)).join("")}</div>` +
        `<section class="block"><div class="block-head"><h2 class="h3">Digər istiqamətlər</h2></div>
          <div class="chips">${others.map((c) => `<a href="#/xidmetler/${c.id}">${c.icon} ${esc(c.title)}</a>`).join("")}</div></section>` +
        ctaBand()
    };
  }

  function viewProducts(slug) {
    const cat = pcatBySlug[slug];
    const list = cat ? PRODUCTS.filter((p) => p.cat === cat.id) : PRODUCTS;
    return {
      title: `${cat ? cat.id : "Məhsullar"} — ${SITE}`,
      html: crumbs(cat ? [["Məhsullar", "#/mehsullar"], [cat.id]] : [["Məhsullar"]]) +
        (cat
          ? `<div class="cat-banner"><img src="${esc(cat.img)}" alt=""><div><span class="eyebrow">Məhsullar · ${list.length}</span><h1 class="h2">${esc(cat.id)}</h1><p>${esc(cat.desc)}</p></div></div>`
          : pageHead("Mağaza", "Satışda olan məhsullar", "Avadanlıq və lisenziyalar — quraşdırma ilə birlikdə. Qiymətlər model və miqdara görə dəyişdiyi üçün sorğu ilə bildirilir.")) +
        `<div class="shop-bar">
          <div class="chips">
            <a href="#/mehsullar" class="${cat ? "" : "on"}">Hamısı <em>${PRODUCTS.length}</em></a>
            ${PCAT.map((c) => `<a href="#/mehsullar/${c.slug}" class="${cat === c ? "on" : ""}">${esc(c.id)} <em>${prodCount(c.id)}</em></a>`).join("")}
          </div>
          <div class="view-toggle" id="viewToggle" role="group" aria-label="Görünüş">
            <button data-v="grid" aria-label="Kart görünüşü" title="Kartlar"><svg viewBox="0 0 20 20" width="18" height="18"><path fill="currentColor" d="M2 2h7v7H2zM11 2h7v7h-7zM2 11h7v7H2zM11 11h7v7h-7z"/></svg></button>
            <button data-v="list" aria-label="Siyahı görünüşü" title="Siyahı"><svg viewBox="0 0 20 20" width="18" height="18"><path fill="currentColor" d="M2 3h4v4H2zM8 4h10v2H8zM2 8h4v4H2zM8 9h10v2H8zM2 13h4v4H2zM8 14h10v2H8z"/></svg></button>
          </div>
        </div>
        <div class="prod-grid" id="prodGrid">${list.map(prodCard).join("")}</div>` + ctaBand(),
      after: initViewToggle
    };
  }

  let galList = GAL;
  function viewGallery(cat) {
    const cats = [...new Set(GAL.map((g) => g.cat))].map((id) => SVC.find((c) => c.id === id)).filter(Boolean);
    galList = cat ? GAL.filter((g) => g.cat === cat) : GAL;
    return {
      title: `Qalereya — ${SITE}`,
      html: crumbs([["Qalereya"]]) + pageHead("Qalereya", "Gördüyümüz işlərdən", "Kamera, giriş-çıxış, şəbəkə və təmir işlərindən nümunələr. Şəklə basın — böyük açılsın.") +
        `<div class="chips gal-chips"><a href="#/qalereya" class="${cat ? "" : "on"}">Hamısı</a>${cats.map((c) =>
          `<a href="#/qalereya/${c.id}" class="${cat === c.id ? "on" : ""}">${c.icon} ${esc(c.title)}</a>`).join("")}</div>` +
        galleryGrid(galList) + ctaBand()
    };
  }

  function viewContact() {
    return {
      title: `Əlaqə və sifariş — ${SITE}`,
      html: crumbs([["Əlaqə"]]) + `
      <section class="contact">
        <div>
          <span class="eyebrow">Əlaqə</span>
          <h1 class="h2">Sifariş və ya sual?</h1>
          <p>Formu doldurun — mesaj birbaşa WhatsApp-a hazır gələcək.</p>
          <ul class="contact-list">
            <li>📞 <a href="#" class="js-phone"></a></li>
            <li>💬 <a href="#" class="js-wa" target="_blank" rel="noopener">WhatsApp</a></li>
            <li>📷 <a href="#" class="js-ig js-ig-text" target="_blank" rel="noopener">Instagram</a></li>
            <li>✉️ <a href="#" class="js-mail"></a></li>
            <li>🕘 Hər gün 09:00 – 21:00</li>
          </ul>
        </div>
        <form class="form" id="orderForm">
          <label>Adınız<input name="ad" required placeholder="Məs: Elvin Həsənov"></label>
          <label>Telefon<input name="tel" type="tel" required placeholder="+994 __ ___ __ __"></label>
          <label>Xidmət / məhsul
            <select name="xidmet" id="formService">${SVC.map((c) =>
              `<optgroup label="${esc(c.title)}">${c.services.map((s) => `<option>${esc(s.name)}</option>`).join("")}</optgroup>`).join("")}
              <optgroup label="Məhsullar">${PRODUCTS.map((p) => `<option>${esc(p.name)}</option>`).join("")}</optgroup>
            </select>
          </label>
          <label>Ünvan<input name="unvan" placeholder="Şəhər, rayon"></label>
          <label class="full">Qeyd<textarea name="qeyd" rows="3" placeholder="Qısa təsvir…"></textarea></label>
          <button class="btn full" type="submit">WhatsApp ilə göndər</button>
        </form>
      </section>
      <section class="block"><div class="block-head"><h2 class="h3">Necə işləyirik</h2></div>${steps()}</section>`,
      after() {
        const sel = $("#formService");
        if (orderPrefill) { sel.value = orderPrefill; orderPrefill = null; }
        $("#orderForm").addEventListener("submit", (e) => {
          e.preventDefault();
          const f = new FormData(e.target);
          const msg = `Salam! Sifariş:\nAd: ${f.get("ad")}\nTelefon: ${f.get("tel")}\nXidmət: ${f.get("xidmet")}\nÜnvan: ${f.get("unvan") || "-"}\nQeyd: ${f.get("qeyd") || "-"}`;
          window.open(waLink(msg), "_blank", "noopener");
        });
      }
    };
  }

  function viewSearch(q) {
    const r = search(q, 200);
    const svcs = r.filter((x) => x.type === "svc"), prods = r.filter((x) => x.type === "prod"), cats = r.filter((x) => x.type === "cat");
    return {
      title: `"${q}" üzrə axtarış — ${SITE}`,
      html: crumbs([["Axtarış"]]) + pageHead("Axtarış", `"${q}" üzrə nəticələr`, r.length ? `${r.length} nəticə tapıldı.` : "") +
        (!r.length ? `<div class="empty-box"><p>Heç nə tapılmadı. Başqa söz yoxlayın və ya bizə birbaşa yazın.</p><a class="btn btn-wa js-wa" target="_blank" rel="noopener" href="#">WhatsApp-a yaz</a></div>` : "") +
        (cats.length ? `<section class="block"><div class="block-head"><h2 class="h3">Kateqoriyalar</h2></div><div class="chips">${cats.map((x) => `<a href="${x.href}">${x.icon} ${esc(x.title)}</a>`).join("")}</div></section>` : "") +
        (svcs.length ? `<section class="block"><div class="block-head"><h2 class="h3">Xidmətlər <em class="count">${svcs.length}</em></h2></div><div class="svc-grid">${svcs.map((x) => svcCard(x.item, x.cat)).join("")}</div></section>` : "") +
        (prods.length ? `<section class="block"><div class="block-head"><h2 class="h3">Məhsullar <em class="count">${prods.length}</em></h2></div><div class="prod-grid">${prods.map((x) => prodCard(x.item)).join("")}</div></section>` : "")
    };
  }

  /* ---------- Sidebar ---------- */
  function buildSide() {
    $("#sideNav").innerHTML = `
      <a class="side-link" href="#/" data-r="/"><span>🏠</span>Ana səhifə</a>
      <div class="side-group">
        <a class="side-title" href="#/xidmetler" data-r="/xidmetler">Xidmətlər <em>${svcCount}</em></a>
        ${SVC.map((c) => `<a class="side-link" href="#/xidmetler/${c.id}" data-r="/xidmetler/${c.id}"><span>${c.icon}</span>${esc(c.title)}<em>${c.services.length}</em></a>`).join("")}
      </div>
      <div class="side-group">
        <a class="side-title" href="#/mehsullar" data-r="/mehsullar">Məhsullar <em>${PRODUCTS.length}</em></a>
        ${PCAT.map((c) => `<a class="side-link" href="#/mehsullar/${c.slug}" data-r="/mehsullar/${c.slug}"><span>${c.icon}</span>${esc(c.id)}<em>${prodCount(c.id)}</em></a>`).join("")}
      </div>
      <div class="side-group">
        ${GAL.length ? `<a class="side-link" href="#/qalereya" data-r="/qalereya"><span>🖼️</span>Qalereya</a>` : ""}
        <a class="side-link" href="#/elaqe" data-r="/elaqe"><span>📞</span>Əlaqə və sifariş</a>
      </div>
      <div class="side-card">
        <b>Qiymət sorğusu</b><small>Qiymətlər sorğu ilə bildirilir — yazın, cavab verək.</small>
        <a class="btn btn-sm btn-wa js-wa" target="_blank" rel="noopener" href="#">WhatsApp</a>
      </div>`;
    wireContacts($("#sideNav"));
  }
  function markSide(path) {
    const exact = $$("#sideNav [data-r]").some((a) => a.dataset.r === path);
    $$("#sideNav [data-r]").forEach((a) => {
      const r = a.dataset.r;
      // tam uyğun yoxdursa (məs. /qalereya/temir) — ən yaxın valideyni işıqlandır
      const on = exact ? r === path : r !== "/" && path.startsWith(r + "/");
      a.classList.toggle("on", on);
      if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
  }
  const setSide = (open) => {
    document.body.classList.toggle("side-open", open);
    $("#burger").setAttribute("aria-expanded", open);
  };
  $("#burger").addEventListener("click", () => setSide(!document.body.classList.contains("side-open")));
  $("#sideBackdrop").addEventListener("click", () => setSide(false));
  $("#sideNav").addEventListener("click", (e) => e.target.closest("a") && setSide(false));
  buildSide();

  /* ---------- Router ---------- */
  function route() {
    const raw = decodeURIComponent(location.hash.replace(/^#/, "")) || "/";
    const parts = raw.split("/").filter(Boolean);
    let v;
    switch (parts[0]) {
      case undefined: v = viewHome(); break;
      case "xidmetler": v = viewServices(parts[1]); break;
      case "mehsullar": v = viewProducts(parts[1]); break;
      case "qalereya": v = GAL.length ? viewGallery(parts[1]) : viewHome(); break;
      case "elaqe": v = viewContact(); break;
      case "axtar": v = viewSearch(parts.slice(1).join("/")); break;
      default: v = viewHome();
    }
    const view = $("#view");
    view.innerHTML = v.html;
    document.title = v.title;
    wireContacts(view);
    v.after && v.after();
    markSide("/" + parts.slice(0, 2).join("/"));
    setSide(false);
    closeResults();
    if (parts[0] !== "axtar") qInput.value = "";

    const target = highlight && $$("[data-name]", view).find((el) => el.dataset.name === highlight);
    highlight = null;
    if (target) {
      target.scrollIntoView({ block: "center" });
      target.classList.add("flash");
    } else {
      window.scrollTo(0, 0);
    }
    view.focus({ preventScroll: true });
  }
  window.addEventListener("hashchange", route);

  // Kliklər: "Sifariş et" → əlaqə formu; populyar/axtarış nəticəsi → kartı vurğula; qalereya → lightbox
  document.addEventListener("click", (e) => {
    const o = e.target.closest("[data-order]");
    if (o) { orderPrefill = o.dataset.order; location.hash = "#/elaqe"; return; }
    const h = e.target.closest("[data-hl]");
    if (h) highlight = h.dataset.hl;
    const g = e.target.closest("[data-gi]");
    if (g) openLb(+g.dataset.gi);
  });
  document.addEventListener("keydown", (e) => {
    const g = e.target.closest?.("[data-gi]");
    if (g && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); openLb(+g.dataset.gi); }
  });

  /* ---------- Grid / list toggle ---------- */
  function initViewToggle() {
    const views = $("#viewToggle"), grid = $("#prodGrid");
    const setView = (v) => {
      grid.classList.toggle("list", v === "list");
      views.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.v === v));
      try { localStorage.setItem("prodView", v); } catch (_) {}
    };
    views.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) setView(b.dataset.v); });
    let saved = "grid"; try { saved = localStorage.getItem("prodView") || "grid"; } catch (_) {}
    setView(saved);
  }

  /* ---------- Search ---------- */
  const INDEX = [
    ...SVC.map((c) => ({ type: "cat", title: c.title, icon: c.icon, sub: "Xidmət kateqoriyası", href: `#/xidmetler/${c.id}`, text: c.title })),
    ...PCAT.map((c) => ({ type: "cat", title: c.id, icon: c.icon, sub: "Məhsul kateqoriyası", href: `#/mehsullar/${c.slug}`, text: c.id + " " + c.desc })),
    ...SVC.flatMap((c) => c.services.map((s) => ({ type: "svc", title: s.name, icon: c.icon, sub: c.title, href: `#/xidmetler/${c.id}`, item: s, cat: c, text: `${s.name} ${s.desc || ""} ${c.title}` }))),
    ...PRODUCTS.map((p) => ({ type: "prod", title: p.name, icon: p.icon, sub: `Məhsul · ${p.cat}`, href: `#/mehsullar/${pcatById[p.cat]?.slug || ""}`, item: p, text: `${p.name} ${p.note} ${p.cat}` }))
  ].map((x) => ({ ...x, n: norm(x.text), nt: norm(x.title) }));

  function search(q, limit = 8) {
    const words = norm(q).trim().split(/\s+/).filter(Boolean);
    if (!words.length) return [];
    return INDEX.map((x) => {
      if (!words.every((w) => x.n.includes(w))) return null;
      let score = x.type === "cat" ? 3 : 0;
      words.forEach((w) => { if (x.nt.startsWith(w)) score += 4; else if (x.nt.includes(" " + w)) score += 2; else if (x.nt.includes(w)) score += 1; });
      return { ...x, score };
    }).filter(Boolean).sort((a, b) => b.score - a.score).slice(0, limit);
  }

  const qInput = $("#q"), qBox = $("#qResults");
  let qSel = -1, qItems = [];
  function closeResults() { qBox.hidden = true; qSel = -1; }
  function hlText(t, q) {
    const words = norm(q).trim().split(/\s+/).filter(Boolean);
    const chars = [...t];
    const n = chars.map((ch) => norm(ch).slice(0, 1) || ch).join("");
    const marks = new Array(chars.length).fill(false);
    words.forEach((w) => { let i = n.indexOf(w); while (i >= 0) { for (let k = i; k < i + w.length; k++) marks[k] = true; i = n.indexOf(w, i + 1); } });
    let out = "", open = false;
    chars.forEach((ch, i) => {
      if (marks[i] && !open) { out += "<mark>"; open = true; }
      if (!marks[i] && open) { out += "</mark>"; open = false; }
      out += esc(ch);
    });
    return out + (open ? "</mark>" : "");
  }
  function renderResults() {
    const q = qInput.value;
    if (!q.trim()) return closeResults();
    qItems = search(q, 8);
    qBox.innerHTML = (qItems.length ? qItems.map((x, i) => `
      <a class="q-item${i === qSel ? " sel" : ""}" role="option" href="${x.href}" ${x.type !== "cat" ? `data-hl="${esc(x.title)}"` : ""}>
        <span class="q-ic">${x.icon}</span><span class="q-txt"><b>${hlText(x.title, q)}</b><small>${esc(x.sub)}</small></span>
      </a>`).join("") : `<div class="q-empty">Nəticə yoxdur</div>`) +
      `<a class="q-all" href="#/axtar/${encodeURIComponent(q.trim())}">Bütün nəticələrə bax ↵</a>`;
    qBox.hidden = false;
  }
  qInput.addEventListener("input", () => { qSel = -1; renderResults(); });
  qInput.addEventListener("focus", renderResults);
  qInput.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!qItems.length) return;
      qSel = (qSel + (e.key === "ArrowDown" ? 1 : -1) + qItems.length) % qItems.length;
      renderResults();
    } else if (e.key === "Enter") {
      e.preventDefault();
      const q = qInput.value.trim();
      if (!q) return;
      const target = qSel >= 0 ? qItems[qSel] : null;
      if (target && target.type !== "cat") highlight = target.title;
      const href = target ? target.href : "#/axtar/" + encodeURIComponent(q);
      qInput.blur(); closeResults();
      if (location.hash === href) route(); else location.hash = href;
    } else if (e.key === "Escape") { closeResults(); qInput.blur(); }
  });
  // eyni səhifədəki nəticəyə klik — hashchange olmur, özümüz yeniləyək
  qBox.addEventListener("click", (e) => {
    const a = e.target.closest("a");
    if (a && a.getAttribute("href") === location.hash) { e.preventDefault(); if (a.dataset.hl) highlight = a.dataset.hl; route(); }
  });
  document.addEventListener("click", (e) => { if (!$("#search").contains(e.target)) closeResults(); });
  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); qInput.focus(); qInput.select(); }
    else if (e.key === "/" && !/input|textarea|select/i.test(document.activeElement.tagName)) { e.preventDefault(); qInput.focus(); }
  });

  /* ---------- Lightbox ---------- */
  const lb = $("#lightbox");
  let lbList = [], lbI = 0;
  function openLb(gi) {
    lbList = location.hash.startsWith("#/qalereya") ? galList : GAL;
    lbI = Math.max(0, lbList.indexOf(GAL[gi]));
    showLb(); lb.hidden = false; document.body.classList.add("lb-open");
    $(".lb-close", lb).focus();
  }
  function showLb() {
    const g = lbList[lbI];
    $("#lbImg").src = g.img; $("#lbImg").alt = g.title;
    $("#lbCap").innerHTML = `<b>${esc(g.title)}</b>${g.desc ? ` — ${esc(g.desc)}` : ""} <span>${lbI + 1} / ${lbList.length}</span>`;
  }
  const closeLb = () => { lb.hidden = true; document.body.classList.remove("lb-open"); };
  const stepLb = (d) => { lbI = (lbI + d + lbList.length) % lbList.length; showLb(); };
  lb.addEventListener("click", (e) => {
    const a = e.target.closest("[data-lb]")?.dataset.lb;
    if (a === "close" || e.target === lb) closeLb(); else if (a === "prev") stepLb(-1); else if (a === "next") stepLb(1);
  });
  document.addEventListener("keydown", (e) => {
    if (lb.hidden) return;
    if (e.key === "Escape") closeLb(); else if (e.key === "ArrowLeft") stepLb(-1); else if (e.key === "ArrowRight") stepLb(1);
  });

  /* ---------- Floating contact bubble ---------- */
  const fab = $("#fab");
  $("#fabBtn").addEventListener("click", () => {
    const open = fab.classList.toggle("open");
    $("#fabBtn").setAttribute("aria-expanded", open);
  });
  document.addEventListener("click", (e) => { if (!fab.contains(e.target)) { fab.classList.remove("open"); $("#fabBtn").setAttribute("aria-expanded", false); } });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") fab.classList.remove("open"); });
  setTimeout(() => { if (!fab.classList.contains("open")) fab.classList.add("hint"); }, 6000);

  route();
})();
