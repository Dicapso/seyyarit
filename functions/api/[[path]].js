/* Səyyar IT — məhsul paneli API (Cloudflare Pages Functions + KV)
 *
 *  GET  /api/products        — hamı: təsdiqlənmiş məhsullar (saytda göstərilir)
 *  GET  /api/whoami          — parol yoxlanışı → { role: "manager" | "admin" }
 *  GET  /api/items           — menecer: öz təklifləri, admin: hamısı
 *  POST /api/items           — menecer/admin: yeni məhsul təklifi (status: pending)
 *  POST /api/items/:id       — admin: { action: "approve" | "reject" | "delete" }
 *
 *  Parollar Cloudflare-də gizli dəyişən kimi saxlanılır: MANAGER_PASS, ADMIN_PASS
 *  Yaddaş: KV namespace, binding adı PRODUCTS_KV, açar "items"
 */

const KEY = "items";
const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" }
  });

// sabit-zamanlı müqayisə (parolu hərf-hərf təxmin etməyə imkan verməsin)
function same(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || !a || !b) return false;
  let diff = a.length ^ b.length;
  for (let i = 0; i < Math.max(a.length, b.length); i++) diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  return diff === 0;
}
function roleOf(request, env) {
  const pass = request.headers.get("x-pass") || "";
  if (same(pass, env.ADMIN_PASS)) return "admin";
  if (same(pass, env.MANAGER_PASS)) return "manager";
  return null;
}

const load = async (env) => JSON.parse((await env.PRODUCTS_KV.get(KEY)) || "[]");
const save = (env, items) => env.PRODUCTS_KV.put(KEY, JSON.stringify(items));
const clean = (v, max) => String(v ?? "").replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, max);
const cleanLines = (v, max) => String(v ?? "").split(/\r?\n/).map((l) => clean(l, 200)).filter(Boolean).slice(0, max);
const publicItem = ({ id, name, cat, price, note, params, created }) => ({ id, name, cat, price, note, params, created });

export async function onRequest({ request, env, params }) {
  if (!env.PRODUCTS_KV) return json({ error: "Yaddaş (KV) qoşulmayıb" }, 503);
  const path = (params.path || []).join("/");
  const method = request.method;

  // Hamıya açıq: saytda göstəriləcək təsdiqlənmiş məhsullar
  if (path === "products" && method === "GET") {
    const items = (await load(env)).filter((x) => x.status === "approved").map(publicItem);
    return new Response(JSON.stringify(items), {
      headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" }
    });
  }

  const role = roleOf(request, env);
  if (!role) {
    await new Promise((r) => setTimeout(r, 600)); // parol təxminini yavaşlat
    return json({ error: "Parol səhvdir" }, 401);
  }

  if (path === "whoami") return json({ role });

  if (path === "items" && method === "GET") {
    const items = await load(env);
    return json(role === "admin" ? items : items.filter((x) => x.by === "manager"));
  }

  if (path === "items" && method === "POST") {
    let body;
    try { body = await request.json(); } catch { return json({ error: "Məlumat oxunmadı" }, 400); }
    const name = clean(body.name, 120);
    if (!name) return json({ error: "Məhsulun adı boşdur" }, 400);
    const item = {
      id: crypto.randomUUID(),
      name,
      cat: clean(body.cat, 60),
      price: clean(body.price, 40),
      note: clean(body.note, 140),
      params: cleanLines(body.params, 20),
      status: role === "admin" && body.approve ? "approved" : "pending",
      by: role,
      created: new Date().toISOString()
    };
    const items = await load(env);
    if (items.length >= 500) return json({ error: "Siyahı doludur" }, 400);
    items.push(item);
    await save(env, items);
    return json(item, 201);
  }

  const m = path.match(/^items\/([\w-]+)$/);
  if (m && method === "POST") {
    if (role !== "admin") return json({ error: "Bu əməliyyat yalnız admin üçündür" }, 403);
    let body;
    try { body = await request.json(); } catch { return json({ error: "Məlumat oxunmadı" }, 400); }
    const items = await load(env);
    const i = items.findIndex((x) => x.id === m[1]);
    if (i < 0) return json({ error: "Tapılmadı" }, 404);
    if (body.action === "approve") items[i].status = "approved";
    else if (body.action === "reject") items[i].status = "rejected";
    else if (body.action === "delete") items.splice(i, 1);
    else return json({ error: "Naməlum əməliyyat" }, 400);
    await save(env, items);
    return json({ ok: true });
  }

  return json({ error: "Tapılmadı" }, 404);
}
