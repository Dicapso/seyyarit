(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (t) => String(t ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  // Nömrələr: "070 544 31 11" → +994705443111
  const PHONES = CONTACT.phones.map((p) => {
    const intl = "994" + p.number.replace(/\D/g, "").replace(/^0/, "");
    return { ...p, intl, tel: "tel:+" + intl };
  });
  const WA = PHONES.filter((p) => p.whatsapp);
  const waLink = (msg, i = 0) => `https://wa.me/${(WA[i] || PHONES[0]).intl}?text=${encodeURIComponent(msg)}`;
  const askLink = (name) => waLink(`Salam! "${name}" qiyməti ilə maraqlanıram.`);
  const tel = () => PHONES[0].tel;
  const SITE = "Səyyar IT Xidmətləri";
  const svgI = (d) => `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="${d}"/></svg>`;
  const WA_ICON = svgI("M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.6.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.2 2.2 2.2 0 0 0 .1-1.3c0-.1-.2-.2-.4-.3z");
  const IG_ICON = svgI("M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zm0 8.2a3.2 3.2 0 1 1 0-6.4 3.2 3.2 0 0 1 0 6.4zM17.3 5.5a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4zM12 3.8c2.7 0 3 0 4 .1 2.7.1 4 1.4 4.1 4.1v8c-.1 2.7-1.4 4-4.1 4.1h-8c-2.7-.1-4-1.4-4.1-4.1V8c.1-2.7 1.4-4 4.1-4.1h4zM12 2H8C4.4 2.2 2.2 4.4 2 8v8c.2 3.6 2.4 5.8 6 6h8c3.6-.2 5.8-2.4 6-6V8c-.2-3.6-2.4-5.8-6-6h-4z");
  const TG_ICON = svgI("M21.9 4.3 18.7 19.4c-.2 1-.9 1.3-1.8.8l-4.8-3.6-2.3 2.2c-.3.3-.5.5-1 .5l.3-4.9 9-8.1c.4-.3-.1-.5-.6-.2L6.4 13 1.6 11.5c-1-.3-1-1 .2-1.5l18.7-7.2c.9-.3 1.6.2 1.4 1.5z");
  const PHONE_ICON = svgI("M6.6 10.8a15.2 15.2 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1l-2.3 2.2z");

  // Azərbaycan hərflərini sadələşdir: "sebeke" yazanda "Şəbəkə" tapılsın
  const norm = (t) => String(t).toLowerCase()
    .replace(/[əä]/g, "e").replace(/ı/g, "i").replace(/i̇/g, "i").replace(/ö/g, "o").replace(/ü/g, "u")
    .replace(/ş/g, "s").replace(/ç/g, "c").replace(/ğ/g, "g").replace(/[‑–—]/g, "-");

  const slugify = (t) => norm(t).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const seen = {};
  PRODUCTS.forEach((p) => { let b = slugify(p.name) || "mehsul", k = b, i = 2; while (seen[k]) k = `${b}-${i++}`; seen[k] = 1; p.slug = k; });
  const prodBySlug = Object.fromEntries(PRODUCTS.map((p) => [p.slug, p]));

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
    $$(".js-phone-btn", root).forEach((a) => (a.href = tel()));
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

  const prodImg = (p) => p.img || pcatById[p.cat]?.img || "";
  const prodCard = (p) => `
    <article class="prod" data-name="${esc(p.name)}">
      <a class="prod-img" href="#/mehsul/${p.slug}" tabindex="-1" aria-hidden="true">
        <img src="${esc(prodImg(p))}" alt="" loading="lazy">
        ${p.img ? "" : `<span class="prod-ic">${p.icon}</span>`}
      </a>
      <div class="prod-info">
        <a class="tag" href="#/mehsullar/${pcatById[p.cat]?.slug || ""}">${esc(p.cat)}</a>
        <h3><a href="#/mehsul/${p.slug}">${esc(p.name)}</a></h3>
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

  function viewProduct(slug) {
    const p = prodBySlug[slug];
    if (!p) return viewProducts();
    const cat = pcatById[p.cat] || {};
    const svc = SVC.find((c) => c.id === cat.svc);
    const same = PRODUCTS.filter((x) => x.cat === p.cat && x !== p).slice(0, 4);
    const feats = p.features || [];
    return {
      title: `${p.name} — ${SITE}`,
      side: `/mehsullar/${cat.slug}`,
      html: crumbs([["Məhsullar", "#/mehsullar"], [p.cat, `#/mehsullar/${cat.slug}`], [p.name]]) + `
      <article class="pd">
        <div class="pd-media">
          <img src="${esc(prodImg(p))}" alt="${esc(p.name)}">
          ${p.img ? "" : `<span class="pd-ic">${p.icon}</span>`}
        </div>
        <div class="pd-info">
          <a class="tag" href="#/mehsullar/${cat.slug}">${esc(p.cat)}</a>
          <h1 class="h2">${esc(p.name)}</h1>
          <p class="pd-note">${esc(p.note)}</p>
          ${p.desc ? `<p class="pd-desc">${esc(p.desc)}</p>` : ""}
          ${feats.length ? `<ul class="pd-feats">${feats.map((f) => `<li>${esc(f)}</li>`).join("")}</ul>` : ""}
          <div class="pd-price">
            ${SHOW_PRICES && p.price ? `<b>${p.price} ₼</b>` : `<b>Qiymət sorğu ilə</b><small>Model, say və quraşdırmaya görə dəyişir — yazın, dəqiq qiyməti deyək.</small>`}
          </div>
          <div class="pd-btns">
            <a class="btn btn-wa" target="_blank" rel="noopener" href="${askLink(p.name)}">${WA_ICON} Qiyməti öyrən</a>
            <button class="btn btn-ghost" data-order="${esc(p.name)}">Sifariş formu</button>
            <button class="btn btn-ghost btn-icon" id="pdShare" aria-label="Linki paylaş" title="Linki paylaş">🔗</button>
          </div>
          <ul class="pd-perks">
            <li>🚗 Ünvana çatdırılma və quraşdırma</li>
            <li>🛠️ Quraşdırmadan sonra texniki dəstək</li>
            ${svc ? `<li>${svc.icon} Əlaqəli xidmətlər: <a href="#/xidmetler/${svc.id}">${esc(svc.title)}</a></li>` : ""}
          </ul>
        </div>
      </article>
      ${same.length ? `<section class="block"><div class="block-head"><h2 class="h3">Bu kateqoriyadan digər məhsullar</h2><a href="#/mehsullar/${cat.slug}">Hamısı →</a></div>
        <div class="prod-grid">${same.map(prodCard).join("")}</div></section>` : ""}
      ${ctaBand()}`,
      after() {
        $("#pdShare").addEventListener("click", async () => {
          const url = location.href;
          try {
            if (navigator.share) await navigator.share({ title: p.name, url });
            else { await navigator.clipboard.writeText(url); toast("Link kopyalandı"); }
          } catch (_) {}
        });
      }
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
            ${PHONES.map((p) => `<li>📞 <a href="${p.tel}" data-direct>${esc(p.number)}</a>${p.whatsapp ? ` · <a href="${waLink("Salam, Səyyar IT xidmətləri ilə bağlı sualım var.", WA.indexOf(p))}" data-direct target="_blank" rel="noopener">WhatsApp</a>` : ""}</li>`).join("")}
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
          openPick("wa", msg);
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
      case "mehsul": v = viewProduct(parts[1]); break;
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
    markSide(v.side || "/" + parts.slice(0, 2).join("/"));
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
    ...PRODUCTS.map((p) => ({ type: "prod", title: p.name, icon: p.icon, sub: `Məhsul · ${p.cat}`, href: `#/mehsul/${p.slug}`, item: p, text: `${p.name} ${p.note} ${p.cat}` }))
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
      <a class="q-item${i === qSel ? " sel" : ""}" role="option" href="${x.href}" ${x.type === "svc" ? `data-hl="${esc(x.title)}"` : ""}>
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
      if (target && target.type === "svc") highlight = target.title;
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

  /* ---------- Number picker (WhatsApp / zəng) ---------- */
  const pick = $("#pick");
  function openPick(mode, msg) {
    const list = mode === "wa" ? WA : PHONES;
    if (list.length === 1) { // tək nömrə — birbaşa
      if (mode === "wa") window.open(waLink(msg, 0), "_blank", "noopener"); else location.href = list[0].tel;
      return;
    }
    $("#pickTitle").textContent = mode === "wa" ? "WhatsApp — hansı nömrəyə yazaq?" : "Hansı nömrəyə zəng edək?";
    $("#pickList").innerHTML = list.map((p, i) => `
      <a class="pick-item" data-direct href="${mode === "wa" ? waLink(msg, i) : p.tel}" ${mode === "wa" ? 'target="_blank" rel="noopener"' : ""}>
        <i class="fi ${mode === "wa" ? "wa" : "ph"}">${mode === "wa" ? WA_ICON : PHONE_ICON}</i>
        <span><b>${esc(p.number)}</b><small>${mode === "wa" ? "WhatsApp-da yaz" : "Zəng et"}</small></span>
      </a>`).join("");
    pick.hidden = false;
    $(".pick-item", pick).focus();
  }
  const closePick = () => (pick.hidden = true);
  pick.addEventListener("click", (e) => {
    if (e.target === pick || e.target.closest("[data-pick-close]") || e.target.closest(".pick-item")) closePick();
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !pick.hidden) closePick(); });
  // Bütün WhatsApp və zəng linkləri — iki nömrə olduğu üçün seçim pəncərəsi açılır
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="https://wa.me/"], a[href^="tel:"]');
    if (!a || a.hasAttribute("data-direct")) return;
    e.preventDefault();
    if (a.href.startsWith("tel:")) openPick("tel");
    else openPick("wa", new URL(a.href).searchParams.get("text") || "");
  }, true);

  let toastT;
  function toast(t) {
    const el = $("#toast"); el.textContent = t; el.hidden = false;
    clearTimeout(toastT); toastT = setTimeout(() => (el.hidden = true), 2200);
  }

  /* ---------- Floating contact bubble ---------- */
  $("#fabList").innerHTML =
    WA.map((p, i) => `<a class="fab-item" data-direct target="_blank" rel="noopener" href="${waLink("Salam, Səyyar IT xidmətləri ilə bağlı sualım var.", i)}">
      <i class="fi wa">${WA_ICON}</i><span><b>WhatsApp</b><small>${esc(p.number)}</small></span></a>`).join("") +
    (CONTACT.instagram ? `<a class="fab-item" data-direct target="_blank" rel="noopener" href="https://instagram.com/${esc(CONTACT.instagram)}">
      <i class="fi ig">${IG_ICON}</i><span><b>Instagram</b><small>@${esc(CONTACT.instagram)}</small></span></a>` : "") +
    (CONTACT.telegram ? `<a class="fab-item" data-direct target="_blank" rel="noopener" href="https://t.me/${esc(CONTACT.telegram)}">
      <i class="fi tg">${TG_ICON}</i><span><b>Telegram</b><small>Mesaj göndərin</small></span></a>` : "") +
    PHONES.map((p) => `<a class="fab-item" data-direct href="${p.tel}">
      <i class="fi ph">${PHONE_ICON}</i><span><b>Zəng et</b><small>${esc(p.number)}</small></span></a>`).join("");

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
