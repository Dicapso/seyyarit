(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (t) => String(t ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  /* ---------- Dil ---------- */
  const LANG_IDS = LANGS.map((l) => l.id);
  let LANG = (() => {
    const q = new URLSearchParams(location.search).get("lang");
    if (LANG_IDS.includes(q)) return q;
    try { const s = localStorage.getItem("lang"); if (LANG_IDS.includes(s)) return s; } catch (_) {}
    return "az";
  })();
  // UI mətni: L("key", arg0, arg1…)
  const L = (k, ...a) => {
    let s = UI[LANG]?.[k] ?? UI.az[k] ?? k;
    a.forEach((v, i) => (s = s.split(`{${i}}`).join(v)));
    return s;
  };
  // Data mətni (data.js) → seçilmiş dil
  const TR = { ru: {}, en: {} };
  (typeof I18N_DATA !== "undefined" ? I18N_DATA : []).forEach(([az, ru, en]) => { TR.ru[az] = ru; TR.en[az] = en; });
  const T = (txt) => (txt == null || LANG === "az" ? txt : TR[LANG][txt] ?? txt);

  // Nömrələr: "070 544 31 11" → +994705443111
  const PHONES = CONTACT.phones.map((p) => {
    const intl = "994" + p.number.replace(/\D/g, "").replace(/^0/, "");
    return { ...p, intl, tel: "tel:+" + intl };
  });
  const WA = PHONES.filter((p) => p.whatsapp);
  const waLink = (msg, i = 0) => `https://wa.me/${(WA[i] || PHONES[0]).intl}?text=${encodeURIComponent(msg)}`;
  const askLink = (name) => waLink(L("waAsk", T(name)));
  const tel = () => PHONES[0].tel;
  const svgI = (d) => `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="${d}"/></svg>`;
  const WA_ICON = svgI("M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.6.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.2 2.2 2.2 0 0 0 .1-1.3c0-.1-.2-.2-.4-.3z");
  const IG_ICON = svgI("M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zm0 8.2a3.2 3.2 0 1 1 0-6.4 3.2 3.2 0 0 1 0 6.4zM17.3 5.5a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4zM12 3.8c2.7 0 3 0 4 .1 2.7.1 4 1.4 4.1 4.1v8c-.1 2.7-1.4 4-4.1 4.1h-8c-2.7-.1-4-1.4-4.1-4.1V8c.1-2.7 1.4-4 4.1-4.1h4zM12 2H8C4.4 2.2 2.2 4.4 2 8v8c.2 3.6 2.4 5.8 6 6h8c3.6-.2 5.8-2.4 6-6V8c-.2-3.6-2.4-5.8-6-6h-4z");
  const TG_ICON = svgI("M21.9 4.3 18.7 19.4c-.2 1-.9 1.3-1.8.8l-4.8-3.6-2.3 2.2c-.3.3-.5.5-1 .5l.3-4.9 9-8.1c.4-.3-.1-.5-.6-.2L6.4 13 1.6 11.5c-1-.3-1-1 .2-1.5l18.7-7.2c.9-.3 1.6.2 1.4 1.5z");
  const PHONE_ICON = svgI("M6.6 10.8a15.2 15.2 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1l-2.3 2.2z");

  // Hərfləri sadələşdir: "sebeke" yazanda "Şəbəkə", "еж" → "ёж" tapılsın
  const norm = (t) => String(t).toLowerCase()
    .replace(/[əä]/g, "e").replace(/ı/g, "i").replace(/i̇/g, "i").replace(/ö/g, "o").replace(/ü/g, "u")
    .replace(/ş/g, "s").replace(/ç/g, "c").replace(/ğ/g, "g").replace(/ё/g, "е").replace(/[‑–—]/g, "-");

  const slugify = (t) => norm(t).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  let prodBySlug = {};
  function indexProducts() {
    const seen = {};
    PRODUCTS.forEach((p) => { let b = slugify(p.name) || "mehsul", k = b, i = 2; while (seen[k]) k = `${b}-${i++}`; seen[k] = 1; p.slug = k; });
    prodBySlug = Object.fromEntries(PRODUCTS.map((p) => [p.slug, p]));
  }
  indexProducts();

  const SVC = SERVICE_CATEGORIES;
  const PCAT = PRODUCT_CATEGORIES;
  const pcatById = Object.fromEntries(PCAT.map((c) => [c.id, c]));
  const pcatBySlug = Object.fromEntries(PCAT.map((c) => [c.slug, c]));
  const svcCount = SVC.reduce((n, c) => n + c.services.length, 0);
  const prodCount = (id) => PRODUCTS.filter((p) => p.cat === id).length;
  const GAL = typeof GALLERY !== "undefined" ? GALLERY : [];
  // emoji → SVG ikon (icons.js)
  [...SVC, ...PCAT, ...PRODUCTS].forEach((x) => (x.icon = ikon(x.icon)));

  let orderPrefill = null; // "Sifariş et" düyməsindən əlaqə formuna
  let highlight = null;    // axtarışdan gələndə kartı vurğula
  let quickPrefill = null; // ana səhifədəki sürətli forma üçün
  let goQuick = false;     // route-dan sonra sürətli formaya sürüş

  /* ---------- Contacts ---------- */
  function wireContacts(root = document) {
    $$(".js-wa", root).forEach((a) => (a.href = waLink(L("waHello"))));
    $$(".js-phone-btn", root).forEach((a) => (a.href = tel()));
    $$(".js-ig", root).forEach((a) => {
      if (!CONTACT.instagram) return a.closest("li, .fab-item")?.remove();
      a.href = "https://instagram.com/" + CONTACT.instagram;
      if (a.classList.contains("js-ig-text")) a.textContent = "@" + CONTACT.instagram;
    });
    $$(".js-mail", root).forEach((a) => { a.href = "mailto:" + CONTACT.email; a.textContent = CONTACT.email; });
  }
  $("#yr").textContent = new Date().getFullYear();

  /* ---------- Shared pieces ---------- */
  function priceTag(p, name) {
    if (!SHOW_PRICES) return `<a class="price ask" href="${askLink(name)}" target="_blank" rel="noopener">${L("askPrice")}</a>`;
    if (p == null) return `<span class="price soon">${L("soon")}</span>`;
    return `<span class="price">${typeof p === "number" ? p + " ₼" : esc(T(p))}</span>`;
  }
  const crumbs = (items) => `<nav class="crumbs" aria-label="${L("crumbs")}"><a href="#/">${L("home")}</a>${items.map(([t, h]) =>
    ` <span>/</span> ${h ? `<a href="${h}">${esc(t)}</a>` : `<b>${esc(t)}</b>`}`).join("")}</nav>`;
  const pageHead = (eyebrow, title, text) =>
    `<div class="sec-head"><span class="eyebrow">${esc(eyebrow)}</span><h1 class="h2">${esc(title)}</h1>${text ? `<p>${esc(text)}</p>` : ""}</div>`;

  const svcTiles = () => `<div class="svc-tiles">${SVC.map((c) => `
    <a class="svc-tile" href="#/xidmetler/${c.id}">
      <span class="svc-tile-ic">${c.icon}</span><b>${esc(T(c.title))}</b><em>${L("nSvc", c.services.length)}</em>
    </a>`).join("")}</div>`;

  const catCards = () => `<div class="cat-grid">${PCAT.map((c) => `
    <a class="cat-card" href="#/mehsullar/${c.slug}">
      <img src="${esc(c.img)}" alt="" loading="lazy">
      <span class="cat-body"><b>${esc(T(c.id))}</b><small>${esc(T(c.desc))}</small></span>
      <em>${L("nProd", prodCount(c.id))}</em>
    </a>`).join("")}</div>`;

  const galleryGrid = (list) => `<div class="gal-grid">${list.map((g) => `
    <figure class="gal-item" data-gi="${GAL.indexOf(g)}" tabindex="0" role="button" aria-label="${esc(T(g.title))}">
      <img src="${esc(g.img)}" alt="${esc(T(g.title))}" loading="lazy">
      <figcaption><b>${esc(T(g.title))}</b>${g.desc ? `<small>${esc(T(g.desc))}</small>` : ""}</figcaption>
    </figure>`).join("")}</div>`;

  const svcCard = (s, cat, btn) => `
    <article class="svc" data-name="${esc(s.name)}">
      <div class="svc-top"><div class="svc-ic">${cat.icon}</div>${priceTag(s.price, s.name)}</div>
      <h3>${esc(T(s.name))}</h3>
      ${s.desc ? `<p>${esc(T(s.desc))}</p>` : ""}
      <button class="link" data-order="${esc(s.name)}">${btn || L("orderLink")}</button>
    </article>`;

  const prodImg = (p) => p.img || pcatById[p.cat]?.img || "";
  const prodCard = (p) => `
    <article class="prod" data-name="${esc(p.name)}">
      <a class="prod-img" href="#/mehsul/${p.slug}" tabindex="-1" aria-hidden="true">
        <img src="${esc(prodImg(p))}" alt="" loading="lazy">
        ${p.img ? "" : `<span class="prod-ic">${p.icon}</span>`}
      </a>
      <div class="prod-info">
        <a class="tag" href="#/mehsullar/${pcatById[p.cat]?.slug || ""}">${esc(T(p.cat))}</a>
        <h3><a href="#/mehsul/${p.slug}">${esc(T(p.name))}</a></h3>
        <p>${esc(T(p.note))}</p>
      </div>
      <div class="prod-foot${SHOW_PRICES ? "" : " ask"}">
        ${SHOW_PRICES ? `<b>${p.price ? p.price + " ₼" : L("priceAsk")}</b>` : `<span class="muted-sm">${L("priceByReq")}</span>`}
        <a class="btn btn-sm" target="_blank" rel="noopener" href="${askLink(p.name)}">${SHOW_PRICES ? L("orderBtn") : L("askPrice")}</a>
      </div>
    </article>`;

  const steps = () => `<ol class="steps">${[1, 2, 3, 4].map((i) =>
    `<li><b>${i}</b><h3>${L(`s${i}t`)}</h3><p>${L(`s${i}d`)}</p></li>`).join("")}</ol>`;

  const ctaBand = () => `<section class="cta-band">
      <div><h2 class="h3">${L("ctaT")}</h2><p>${L("ctaD")}</p></div>
      <div class="cta-btns"><a class="btn btn-wa js-wa" target="_blank" rel="noopener" href="#">${L("ctaWa")}</a><a class="btn btn-ghost js-phone-btn" href="#">${L("call")}</a></div>
    </section>`;

  /* ---------- Views ---------- */
  const QTABS = ["proqram", "komputer", "tehlukesizlik", "giris", "sebeke", "temir"].filter((id) => SVC.some((c) => c.id === id));
  const svcOptions = () => SVC.map((c) =>
    `<optgroup label="${esc(T(c.title))}">${c.services.map((s) => `<option value="${esc(s.name)}" data-cat="${c.id}">${esc(T(s.name))}</option>`).join("")}</optgroup>`).join("");

  function viewHome() {
    const all = SVC.flatMap((c) => c.services.map((s) => ({ s, c })));
    const pop = POPULAR.map((n) => all.find((x) => x.s.name === n)).filter(Boolean).slice(0, 6);
    const faq = [1, 2, 3, 4, 5].map((i) => `<details${i === 1 ? " open" : ""}><summary>${L(`faq${i}q`)}</summary><p>${L(`faq${i}a`)}</p></details>`).join("");
    return {
      title: `${L("site")} — ${L("siteTag")}`,
      html: `
      <section class="hero">
        <div class="hero-in">
          <div>
            <span class="pill"><span class="pulse"></span>${L("pill")}</span>
            <h1>${L("h1a")}<em>${L("h1em")}</em>${L("h1b")}</h1>
            <p class="lead">${L("lead")}</p>
            <div class="hero-btns"><a href="#/xidmetler" class="btn btn-navy">${L("services")}</a><a href="#/mehsullar" class="btn btn-ghost">${L("products")}</a></div>
            <ul class="trust">
              <li><b>${SVC.length}</b><span>${L("trust1")}</span></li>
              <li><b>${svcCount}+</b><span>${L("trust2")}</span></li>
              <li><b>09–21</b><span>${L("trust3")}</span></li>
            </ul>
          </div>
          <div class="dispatch" id="quick">
            <h2>${L("qfTitle")}</h2>
            <p class="dispatch-sub">${L("qfSub")}</p>
            <div class="qtabs" role="group">${QTABS.map((id) => {
              const c = SVC.find((x) => x.id === id);
              return `<button type="button" class="qtab" data-cat="${id}"><i>${c.icon}</i>${L("tab_" + id)}</button>`;
            }).join("")}</div>
            <form class="qf" id="quickForm">
              <label>${L("qfSvc")}<select name="svc" id="qfSvc">${svcOptions()}</select></label>
              <div class="qf-row">
                <label>${L("qfArea")}<input name="area" placeholder="${esc(L("qfAreaPh"))}"></label>
                <label>${L("qfPhone")}<input name="tel" id="qfTel" type="tel" required placeholder="${esc(L("qfPhonePh"))}"></label>
              </div>
              <label>${L("qfNote")}<input name="note" placeholder="${esc(L("qfNotePh"))}"></label>
              <button class="btn" type="submit">${ikon("send")} ${L("qfSend")}</button>
              <p class="qf-note">${L("qfFoot")}</p>
            </form>
          </div>
        </div>
      </section>

      <section class="block">
        <div class="section-head"><h2>${L("popTitle")}</h2><p>${L("popSub")}</p></div>
        <div class="svc-grid">${pop.map((x) => svcCard(x.s, x.c, L("pickSvc"))).join("")}</div>
      </section>

      <section class="block">
        <div class="section-head"><h2>${L("svcDirs")}</h2><p>${L("dirsSub", SVC.length, svcCount)}</p></div>
        ${svcTiles()}
      </section>

      <section class="block">
        <div class="section-head"><h2>${L("prodCats")}</h2><p>${L("prodSub2")}</p><a class="more" href="#/mehsullar">${L("allProds")}</a></div>
        ${catCards()}
      </section>

      ${GAL.length ? `<section class="block">
        <div class="section-head"><h2>${L("gallery")}</h2><p>${L("galText")}</p><a class="more" href="#/qalereya">${L("seeAll")}</a></div>
        ${galleryGrid(GAL.slice(0, 4))}
      </section>` : ""}

      <section class="band">
        <div class="section-head"><h2>${L("how")}</h2><p>${L("howSub")}</p></div>
        ${steps()}
      </section>

      <section class="band">
        <div class="section-head"><h2>${L("faqTitle")}</h2><p>${L("faqSub")}</p></div>
        <div class="faq">${faq}</div>
      </section>
      ${ctaBand()}`,
      after() {
        const sel = $("#qfSvc");
        const syncTabs = () => {
          const cat = sel.selectedOptions[0]?.dataset.cat;
          $$(".qtab").forEach((b) => b.setAttribute("aria-pressed", b.dataset.cat === cat));
        };
        $$(".qtab").forEach((b) => b.addEventListener("click", () => {
          const c = SVC.find((x) => x.id === b.dataset.cat);
          sel.value = c.services[0].name; syncTabs();
        }));
        sel.addEventListener("change", syncTabs);
        if (quickPrefill) { sel.value = quickPrefill; quickPrefill = null; }
        syncTabs();
        $("#quickForm").addEventListener("submit", (e) => {
          e.preventDefault();
          const f = new FormData(e.target);
          openPick("wa", L("qfMsg", sel.selectedOptions[0]?.text || f.get("svc"), f.get("area") || "-", f.get("tel"), f.get("note") || "-"));
        });
      }
    };
  }

  function viewServices(id) {
    const cat = SVC.find((c) => c.id === id);
    if (!cat) return {
      title: `${L("services")} — ${L("site")}`,
      html: crumbs([[L("services")]]) + pageHead(L("services"), L("allSvcTitle"), L("allSvcText")) + svcTiles() + ctaBand()
    };
    const note = SHOW_PRICES ? cat.note : null;
    const others = SVC.filter((c) => c !== cat);
    return {
      title: `${T(cat.title)} — ${L("site")}`,
      html: crumbs([[L("services"), "#/xidmetler"], [T(cat.title)]]) +
        `<div class="cat-head"><span class="cat-head-ic">${cat.icon}</span><div>
          <span class="eyebrow">${L("services")} · ${cat.services.length}</span><h1 class="h2">${esc(T(cat.title))}</h1></div></div>` +
        (note ? `<p class="cat-note">${ikon("info")} ${esc(T(note))}</p>` : "") +
        `<div class="svc-grid">${cat.services.map((s) => svcCard(s, cat)).join("")}</div>` +
        `<section class="block"><div class="block-head"><h2 class="h3">${L("otherDirs")}</h2></div>
          <div class="chips">${others.map((c) => `<a href="#/xidmetler/${c.id}">${c.icon} ${esc(T(c.title))}</a>`).join("")}</div></section>` +
        ctaBand()
    };
  }

  function viewProducts(slug) {
    const cat = pcatBySlug[slug];
    const list = cat ? PRODUCTS.filter((p) => p.cat === cat.id) : PRODUCTS;
    return {
      title: `${cat ? T(cat.id) : L("products")} — ${L("site")}`,
      html: crumbs(cat ? [[L("products"), "#/mehsullar"], [T(cat.id)]] : [[L("products")]]) +
        (cat
          ? `<div class="cat-banner"><img src="${esc(cat.img)}" alt=""><div><span class="eyebrow">${L("products")} · ${list.length}</span><h1 class="h2">${esc(T(cat.id))}</h1><p>${esc(T(cat.desc))}</p></div></div>`
          : pageHead(L("shop"), L("shopTitle"), L("shopText"))) +
        `<div class="shop-bar">
          <div class="chips">
            <a href="#/mehsullar" class="${cat ? "" : "on"}">${L("all")} <em>${PRODUCTS.length}</em></a>
            ${PCAT.map((c) => `<a href="#/mehsullar/${c.slug}" class="${cat === c ? "on" : ""}">${esc(T(c.id))} <em>${prodCount(c.id)}</em></a>`).join("")}
          </div>
          <div class="view-toggle" id="viewToggle" role="group" aria-label="${L("viewAria")}">
            <button data-v="grid" aria-label="${L("viewGrid")}" title="${L("viewGrid")}"><svg viewBox="0 0 20 20" width="18" height="18"><path fill="currentColor" d="M2 2h7v7H2zM11 2h7v7h-7zM2 11h7v7H2zM11 11h7v7h-7z"/></svg></button>
            <button data-v="list" aria-label="${L("viewList")}" title="${L("viewList")}"><svg viewBox="0 0 20 20" width="18" height="18"><path fill="currentColor" d="M2 3h4v4H2zM8 4h10v2H8zM2 8h4v4H2zM8 9h10v2H8zM2 13h4v4H2zM8 14h10v2H8z"/></svg></button>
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
      title: `${T(p.name)} — ${L("site")}`,
      side: `/mehsullar/${cat.slug}`,
      html: crumbs([[L("products"), "#/mehsullar"], [T(p.cat), `#/mehsullar/${cat.slug}`], [T(p.name)]]) + `
      <article class="pd">
        <div class="pd-media">
          <img src="${esc(prodImg(p))}" alt="${esc(T(p.name))}">
          ${p.img ? "" : `<span class="pd-ic">${p.icon}</span>`}
        </div>
        <div class="pd-info">
          <a class="tag" href="#/mehsullar/${cat.slug}">${esc(T(p.cat))}</a>
          <h1 class="h2">${esc(T(p.name))}</h1>
          <p class="pd-note">${esc(T(p.note))}</p>
          ${p.desc ? `<p class="pd-desc">${esc(T(p.desc))}</p>` : ""}
          ${feats.length ? `<ul class="pd-feats">${feats.map((f) => `<li>${esc(T(f))}</li>`).join("")}</ul>` : ""}
          <div class="pd-price">
            ${SHOW_PRICES && p.price ? `<b>${p.price} ₼</b>` : `<b>${L("pdPriceT")}</b><small>${L("pdPriceD")}</small>`}
          </div>
          <div class="pd-btns">
            <a class="btn btn-wa" target="_blank" rel="noopener" href="${askLink(p.name)}">${WA_ICON} ${L("askPrice")}</a>
            <button class="btn btn-ghost" data-order="${esc(p.name)}">${L("orderForm")}</button>
            <button class="btn btn-ghost btn-icon" id="pdShare" aria-label="${L("share")}" title="${L("share")}">${ikon("link")}</button>
          </div>
          <ul class="pd-perks">
            <li>${ikon("truck")} ${L("perk1")}</li>
            <li>${ikon("wrench")} ${L("perk2")}</li>
            ${svc ? `<li>${svc.icon} ${L("related")} <a href="#/xidmetler/${svc.id}">${esc(T(svc.title))}</a></li>` : ""}
          </ul>
        </div>
      </article>
      ${same.length ? `<section class="block"><div class="block-head"><h2 class="h3">${L("sameCat")}</h2><a href="#/mehsullar/${cat.slug}">${L("allArrow")}</a></div>
        <div class="prod-grid">${same.map(prodCard).join("")}</div></section>` : ""}
      ${ctaBand()}`,
      after() {
        $("#pdShare").addEventListener("click", async () => {
          const url = location.href;
          try {
            if (navigator.share) await navigator.share({ title: T(p.name), url });
            else { await navigator.clipboard.writeText(url); toast(L("copied")); }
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
      title: `${L("gallery")} — ${L("site")}`,
      html: crumbs([[L("gallery")]]) + pageHead(L("gallery"), L("galTitle"), L("galText")) +
        `<div class="chips gal-chips"><a href="#/qalereya" class="${cat ? "" : "on"}">${L("all")}</a>${cats.map((c) =>
          `<a href="#/qalereya/${c.id}" class="${cat === c.id ? "on" : ""}">${c.icon} ${esc(T(c.title))}</a>`).join("")}</div>` +
        galleryGrid(galList) + ctaBand()
    };
  }

  function viewContact() {
    return {
      title: `${L("contactSide")} — ${L("site")}`,
      html: crumbs([[L("contact")]]) + `
      <section class="contact">
        <div>
          <span class="eyebrow">${L("contact")}</span>
          <h1 class="h2">${L("contactTitle")}</h1>
          <p>${L("contactText")}</p>
          <ul class="contact-list">
            ${PHONES.map((p) => `<li>${ikon("call")} <a href="${p.tel}" data-direct>${esc(p.number)}</a>${p.whatsapp ? ` · <a href="${waLink(L("waHello"), WA.indexOf(p))}" data-direct target="_blank" rel="noopener">WhatsApp</a>` : ""}</li>`).join("")}
            <li>${ikon("insta")} <a href="#" class="js-ig js-ig-text" target="_blank" rel="noopener">Instagram</a></li>
            <li>${ikon("mail")} <a href="#" class="js-mail"></a></li>
            <li>${ikon("clock")} ${L("hours")}</li>
          </ul>
        </div>
        <form class="form" id="orderForm">
          <label>${L("fName")}<input name="ad" required placeholder="${esc(L("fNamePh"))}"></label>
          <label>${L("fTel")}<input name="tel" type="tel" required placeholder="+994 __ ___ __ __"></label>
          <label>${L("fSvc")}
            <select name="xidmet" id="formService">${SVC.map((c) =>
              `<optgroup label="${esc(T(c.title))}">${c.services.map((s) => `<option value="${esc(s.name)}">${esc(T(s.name))}</option>`).join("")}</optgroup>`).join("")}
              <optgroup label="${esc(L("products"))}">${PRODUCTS.map((p) => `<option value="${esc(p.name)}">${esc(T(p.name))}</option>`).join("")}</optgroup>
            </select>
          </label>
          <label>${L("fAddr")}<input name="unvan" placeholder="${esc(L("fAddrPh"))}"></label>
          <label class="full">${L("fNote")}<textarea name="qeyd" rows="3" placeholder="${esc(L("fNotePh"))}"></textarea></label>
          <button class="btn full" type="submit">${L("fSend")}</button>
        </form>
      </section>
      <section class="block"><div class="block-head"><h2 class="h3">${L("how")}</h2></div>${steps()}</section>`,
      after() {
        const sel = $("#formService");
        if (orderPrefill) { sel.value = orderPrefill; orderPrefill = null; }
        $("#orderForm").addEventListener("submit", (e) => {
          e.preventDefault();
          const f = new FormData(e.target);
          const svcName = sel.options[sel.selectedIndex]?.text || f.get("xidmet");
          openPick("wa", L("orderMsg", f.get("ad"), f.get("tel"), svcName, f.get("unvan") || "-", f.get("qeyd") || "-"));
        });
      }
    };
  }

  function viewSearch(q) {
    const r = search(q, 200);
    const svcs = r.filter((x) => x.type === "svc"), prods = r.filter((x) => x.type === "prod"), cats = r.filter((x) => x.type === "cat");
    return {
      title: `${L("searchDoc", q)} — ${L("site")}`,
      html: crumbs([[L("search")]]) + pageHead(L("search"), L("searchTitle", q), r.length ? L("found", r.length) : "") +
        (!r.length ? `<div class="empty-box"><p>${L("none")}</p><a class="btn btn-wa js-wa" target="_blank" rel="noopener" href="#">${L("ctaWa")}</a></div>` : "") +
        (cats.length ? `<section class="block"><div class="block-head"><h2 class="h3">${L("categories")}</h2></div><div class="chips">${cats.map((x) => `<a href="${x.href}">${x.icon} ${esc(x.title)}</a>`).join("")}</div></section>` : "") +
        (svcs.length ? `<section class="block"><div class="block-head"><h2 class="h3">${L("services")} <em class="count">${svcs.length}</em></h2></div><div class="svc-grid">${svcs.map((x) => svcCard(x.item, x.cat)).join("")}</div></section>` : "") +
        (prods.length ? `<section class="block"><div class="block-head"><h2 class="h3">${L("products")} <em class="count">${prods.length}</em></h2></div><div class="prod-grid">${prods.map((x) => prodCard(x.item)).join("")}</div></section>` : "")
    };
  }

  /* ---------- Sidebar ---------- */
  function buildSide() {
    $("#sideNav").innerHTML = `
      <a class="side-link" href="#/" data-r="/"><span>${ikon("house")}</span>${L("home")}</a>
      <div class="side-group">
        <a class="side-title" href="#/xidmetler" data-r="/xidmetler">${L("services")} <em>${svcCount}</em></a>
        ${SVC.map((c) => `<a class="side-link" href="#/xidmetler/${c.id}" data-r="/xidmetler/${c.id}"><span>${c.icon}</span>${esc(T(c.title))}<em>${c.services.length}</em></a>`).join("")}
      </div>
      <div class="side-group">
        <a class="side-title" href="#/mehsullar" data-r="/mehsullar">${L("products")} <em>${PRODUCTS.length}</em></a>
        ${PCAT.map((c) => `<a class="side-link" href="#/mehsullar/${c.slug}" data-r="/mehsullar/${c.slug}"><span>${c.icon}</span>${esc(T(c.id))}<em>${prodCount(c.id)}</em></a>`).join("")}
      </div>
      <div class="side-group">
        ${GAL.length ? `<a class="side-link" href="#/qalereya" data-r="/qalereya"><span>${ikon("image")}</span>${L("gallery")}</a>` : ""}
        <a class="side-link" href="#/elaqe" data-r="/elaqe"><span>${ikon("call")}</span>${L("contactSide")}</a>
      </div>
      <div class="side-card">
        <b>${L("priceReq")}</b><small>${L("priceReqD")}</small>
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

  /* ---------- Static texts (index.html: data-i18n / data-i18n-ph / data-i18n-aria) ---------- */
  function applyStatic() {
    document.documentElement.lang = LANG;
    $$("[data-i18n]").forEach((el) => (el.textContent = L(el.dataset.i18n)));
    $$("[data-i18n-ph]").forEach((el) => (el.placeholder = L(el.dataset.i18nPh)));
    $$("[data-i18n-aria]").forEach((el) => el.setAttribute("aria-label", L(el.dataset.i18nAria)));
    $$("#langSw button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.lang === LANG));
  }
  $("#langSw").innerHTML = LANGS.map((l) => `<button type="button" data-lang="${l.id}" title="${l.name}" lang="${l.id}">${l.label}</button>`).join("");
  $("#langSw").addEventListener("click", (e) => {
    const b = e.target.closest("[data-lang]");
    if (!b || b.dataset.lang === LANG) return;
    LANG = b.dataset.lang;
    try { localStorage.setItem("lang", LANG); } catch (_) {}
    // ?lang=… URL-də qalıbsa, yenisi ilə əvəz et
    if (new URLSearchParams(location.search).has("lang")) history.replaceState(null, "", "?lang=" + LANG + location.hash);
    renderAll(true);
  });

  /* ---------- Router ---------- */
  function route(keepScroll) {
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
    const y = window.scrollY;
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
    if (goQuick && $("#quick")) { goQuick = false; scrollQuick(); }
    else if (target) {
      target.scrollIntoView({ block: "center" });
      target.classList.add("flash");
    } else {
      window.scrollTo(0, keepScroll === true ? y : 0);
    }
    if (keepScroll !== true) view.focus({ preventScroll: true });
  }
  window.addEventListener("hashchange", () => route());

  // Kliklər: "Sifariş et" → əlaqə formu; populyar/axtarış nəticəsi → kartı vurğula; qalereya → lightbox
  document.addEventListener("click", (e) => {
    const o = e.target.closest("[data-order]");
    if (o) {
      const sel = $("#qfSvc");
      if (sel && [...sel.options].some((op) => op.value === o.dataset.order)) {
        sel.value = o.dataset.order; sel.dispatchEvent(new Event("change")); scrollQuick();
      } else { orderPrefill = o.dataset.order; location.hash = "#/elaqe"; }
      return;
    }
    const qk = e.target.closest("[data-quick]");
    if (qk) {
      e.preventDefault();
      if ($("#quickForm")) scrollQuick(); else { goQuick = true; location.hash = "#/"; }
      return;
    }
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

  /* ---------- Search (hər üç dildə axtarır, nəticəni seçilmiş dildə göstərir) ---------- */
  const all3 = (t) => (t ? [t, TR.ru[t], TR.en[t]].filter(Boolean).join(" ") : "");
  let INDEX = [];
  function buildIndex() {
    INDEX = [
      ...SVC.map((c) => ({ type: "cat", title: T(c.title), icon: c.icon, sub: L("svcCat"), href: `#/xidmetler/${c.id}`, text: all3(c.title) })),
      ...PCAT.map((c) => ({ type: "cat", title: T(c.id), icon: c.icon, sub: L("prodCat"), href: `#/mehsullar/${c.slug}`, text: all3(c.id) + " " + all3(c.desc) })),
      ...SVC.flatMap((c) => c.services.map((s) => ({ type: "svc", title: T(s.name), key: s.name, icon: c.icon, sub: T(c.title), href: `#/xidmetler/${c.id}`, item: s, cat: c,
        text: `${all3(s.name)} ${all3(s.desc)} ${all3(c.title)}` }))),
      ...PRODUCTS.map((p) => ({ type: "prod", title: T(p.name), icon: p.icon, sub: L("prodSub", T(p.cat)), href: `#/mehsul/${p.slug}`, item: p,
        text: `${all3(p.name)} ${all3(p.note)} ${all3(p.cat)} ${(p.features || []).map(all3).join(" ")}` }))
    ].map((x) => ({ ...x, n: norm(x.text), nt: norm(x.title) }));
  }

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
      <a class="q-item${i === qSel ? " sel" : ""}" role="option" href="${x.href}" ${x.type === "svc" ? `data-hl="${esc(x.key)}"` : ""}>
        <span class="q-ic">${x.icon}</span><span class="q-txt"><b>${hlText(x.title, q)}</b><small>${esc(x.sub)}</small></span>
      </a>`).join("") : `<div class="q-empty">${L("noRes")}</div>`) +
      `<a class="q-all" href="#/axtar/${encodeURIComponent(q.trim())}">${L("allRes")}</a>`;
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
      if (target && target.type === "svc") highlight = target.key;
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
    $("#lbImg").src = g.img; $("#lbImg").alt = T(g.title);
    $("#lbCap").innerHTML = `<b>${esc(T(g.title))}</b>${g.desc ? ` — ${esc(T(g.desc))}` : ""} <span>${lbI + 1} / ${lbList.length}</span>`;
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
    $("#pickTitle").textContent = mode === "wa" ? L("pickWa") : L("pickTel");
    $("#pickList").innerHTML = list.map((p, i) => `
      <a class="pick-item" data-direct href="${mode === "wa" ? waLink(msg, i) : p.tel}" ${mode === "wa" ? 'target="_blank" rel="noopener"' : ""}>
        <i class="fi ${mode === "wa" ? "wa" : "ph"}">${mode === "wa" ? WA_ICON : PHONE_ICON}</i>
        <span><b>${esc(p.number)}</b><small>${mode === "wa" ? L("pickWaSub") : L("call")}</small></span>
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

  /* ---------- Sürətli forma / üzən düymələr / footer ---------- */
  function scrollQuick() {
    const q = $("#quick");
    q.scrollIntoView({ behavior: "smooth", block: "center" });
    q.classList.toggle("flash", false); void q.offsetWidth; q.classList.add("flash");
    setTimeout(() => $("#qfTel")?.focus({ preventScroll: true }), 450);
  }
  $("#waIc").innerHTML = WA_ICON;
  $("#navPhone").innerHTML = ikon("call") + " " + esc(PHONES[0].number);
  $("#callIc").innerHTML = ikon("call");
  function buildFoot() {
    $("#footContacts").innerHTML =
      PHONES.map((p) => `<li>${ikon("call")} <a href="${p.tel}" data-direct>${esc(p.number)}</a></li>`).join("") +
      (WA.length ? `<li>${ikon("chat")} <a href="${waLink(L("waHello"))}" target="_blank" rel="noopener">WhatsApp</a></li>` : "") +
      (CONTACT.instagram ? `<li>${ikon("insta")} <a href="https://instagram.com/${esc(CONTACT.instagram)}" target="_blank" rel="noopener">@${esc(CONTACT.instagram)}</a></li>` : "") +
      (CONTACT.email ? `<li>${ikon("mail")} <a href="mailto:${esc(CONTACT.email)}">${esc(CONTACT.email)}</a></li>` : "");
  }

  /* ---------- Hamısını çək (ilk açılış və dil dəyişəndə) ---------- */
  function renderAll(keepScroll) {
    applyStatic();
    buildIndex();
    buildSide();
    buildFoot();
    wireContacts($(".nav")); wireContacts($("#float"));
    route(keepScroll);
  }
  renderAll();

  /* ---------- Paneldən təsdiqlənmiş məhsullar (panel.html → /api/products) ---------- */
  fetch("/api/products", { cache: "no-store" }).then((r) => (r.ok ? r.json() : [])).then((list) => {
    if (!Array.isArray(list) || !list.length) return;
    const names = new Set(PRODUCTS.map((p) => p.name));
    list.forEach((x) => {
      if (!x?.name || names.has(x.name)) return;
      const cat = pcatById[x.cat] ? x.cat : PCAT[0].id;
      PRODUCTS.push({
        name: x.name, cat, icon: pcatById[cat].icon, price: null, note: x.note || "",
        features: Array.isArray(x.params) ? x.params : [], fromPanel: true
      });
    });
    indexProducts();
    renderAll(true);
  }).catch(() => {});
})();
