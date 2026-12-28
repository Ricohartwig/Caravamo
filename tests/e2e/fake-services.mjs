/**
 * Lokaler Ersatz für Supabase (REST + Auth), R2, Stripe und Resend. Nur für tests/e2e.
 * Die Datenbank ist echtes Postgres mit den echten Migrationen, damit RLS und Spaltenrechte wirklich greifen.
 */
import { createHash, createSign, generateKeyPairSync, randomUUID } from "node:crypto";
import { createServer } from "node:http";
import pg from "pg";

pg.types.setTypeParser(1082, (v) => v); // date als Text wie in PostgREST
pg.types.setTypeParser(20, Number); pg.types.setTypeParser(1700, Number);
const pool = new pg.Pool({ database: "caravamo_test", max: 4 });
const PORT = 4400;
const { publicKey, privateKey } = generateKeyPairSync("ec", { namedCurve: "P-256" });
const jwk = { ...publicKey.export({ format: "jwk" }), kid: "test", alg: "ES256", use: "sig", key_ops: ["verify"] };
const b64 = (v) => Buffer.from(typeof v === "string" ? v : JSON.stringify(v)).toString("base64url");
const jwt = (user) => { const now = Math.floor(Date.now() / 1000); const body = `${b64({ alg: "ES256", typ: "JWT", kid: "test" })}.${b64({ sub: user.id, email: user.email, role: "authenticated", aud: "authenticated", iss: `http://localhost:${PORT}/auth/v1`, iat: now, exp: now + 3600, session_id: randomUUID() })}`; return `${body}.${createSign("SHA256").update(body).sign({ key: privateKey, dsaEncoding: "ieee-p1363" }).toString("base64url")}`; };
const claims = (token) => { try { return JSON.parse(Buffer.from(token.split(".")[1], "base64url")); } catch { return null; } };

export const state = { mails: [], authMails: [], objects: new Map(), stripe: { sessions: [], customers: [], subscriptions: new Map() }, passwords: new Map(), log: [] };

const REL = {
  listings: { listing_media: ["many", "listing_id"], dealers: ["one", "dealer_id"] }, inquiries: { listings: ["one", "listing_id"] },
  profiles: { dealers: ["single", "owner_id"] }, dealers: { listings: ["many", "dealer_id"] }, listing_media: { listings: ["one", "listing_id"] },
};
const id = (s) => { if (!/^[a-z_][a-z0-9_]*$/.test(s)) throw Object.assign(new Error(`Ungültiger Name ${s}`), { status: 400 }); return `"${s}"`; };
function split(s) { const out = []; let depth = 0, cur = ""; for (const c of s) { if (c === "(") depth++; if (c === ")") depth--; if (c === "," && !depth) { out.push(cur.trim()); cur = ""; } else cur += c; } if (cur.trim()) out.push(cur.trim()); return out; }
const parseSelect = (s) => split(s || "*").map((p) => { const m = p.match(/^(?:(\w+):)?(\w+)(!inner)?\((.*)\)$/s); return m ? { alias: m[1] ?? m[2], table: m[2], inner: !!m[3], sel: m[4] } : { col: p }; });
function cond(table, col, expr, vals) {
  let not = "", e = expr; if (e.startsWith("not.")) { not = "not "; e = e.slice(4); }
  const i = e.indexOf("."), op = e.slice(0, i), v = e.slice(i + 1), c = `${table}.${id(col)}`;
  if (op === "is") return `${not}${c} is ${v === "null" ? "null" : v === "true" ? "true" : "false"}`;
  if (op === "in") { vals.push(v.slice(1, -1).split(",").map((x) => x.replace(/^"|"$/g, ""))); return `${not}${c}::text = any($${vals.length})`; }
  const ops = { eq: "=", neq: "<>", gt: ">", gte: ">=", lt: "<", lte: "<=" }; if (!ops[op]) throw new Error(`Operator ${op}`);
  vals.push(v); return `${not}${c} ${ops[op]} $${vals.length}`;
}
const join = (parent, t, a, b) => { const r = REL[parent]?.[t]; if (!r) throw Object.assign(new Error(`Keine Beziehung ${parent} → ${t}`), { status: 400 }); return { kind: r[0], on: r[0] === "one" ? `${b}.id = ${a}.${id(r[1])}` : `${b}.${id(r[1])} = ${a}.id` }; };
function columns(table, a, sel) {
  return parseSelect(sel).map((p) => {
    if (p.col) return p.col === "*" ? `${a}.*` : `${a}.${id(p.col)}`;
    const j = join(table, p.table, a, "e");
    if (p.sel === "count") return `(select json_build_array(json_build_object('count', count(*))) from ${id(p.table)} e where ${j.on}) as ${id(p.alias)}`;
    const inner = `select ${columns(p.table, "e", p.sel)} from ${id(p.table)} e where ${j.on}`;
    return j.kind === "many" ? `(select coalesce(json_agg(x), '[]') from (${inner}) x) as ${id(p.alias)}` : `(select row_to_json(x) from (${inner}) x limit 1) as ${id(p.alias)}`;
  }).join(", ");
}
async function asRole(role, sub, fn) {
  const c = await pool.connect();
  try { await c.query("begin"); await c.query("select set_config('request.jwt.sub', $1, true)", [sub ?? ""]); await c.query(`set local role ${role}`); const r = await fn(c); await c.query("commit"); return r; }
  catch (e) { await c.query("rollback"); throw e; } finally { c.release(); }
}
async function rest(req, url, body) {
  const key = req.headers.apikey ?? "", token = (req.headers.authorization ?? "").replace("Bearer ", ""), c = claims(token);
  const role = key === "sb_secret_test" ? "service_role" : c?.role === "authenticated" ? "authenticated" : "anon";
  const path = url.pathname.replace("/rest/v1/", ""), prefer = req.headers.prefer ?? "", single = (req.headers.accept ?? "").includes("vnd.pgrst.object");
  return asRole(role, c?.sub, async (db) => {
    if (path.startsWith("rpc/")) {
      const fn = path.slice(4), args = Object.entries(body ?? {});
      const { rows: [meta] } = await db.query("select proretset, (select typtype from pg_type where oid = prorettype) t, prorettype::regtype::text rt from pg_proc where proname = $1 and pronamespace = 'public'::regnamespace", [fn]);
      const r = await db.query(`select * from public.${id(fn)}(${args.map(([k], i) => `${id(k)} => $${i + 1}`).join(", ")}) r`, args.map(([, v]) => (v && typeof v === "object" ? JSON.stringify(v) : v)));
      return { status: 200, data: meta.proretset ? r.rows : meta.rt === "void" ? null : r.rows[0]?.r };
    }
    const vals = [], where = [], embed = [], sel = url.searchParams.get("select") ?? "*";
    for (const [k, v] of url.searchParams) {
      if (["select", "order", "limit", "offset", "on_conflict", "columns"].includes(k)) continue;
      if (k.includes(".")) { const [t, col] = k.split("."); embed.push([t, col, v]); } else where.push(cond("t", k, v, vals));
    }
    for (const p of parseSelect(sel)) if (p.inner) { const j = join(path, p.table, "t", "i"); where.push(`exists (select 1 from ${id(p.table)} i where ${j.on}${embed.filter(([t]) => t === p.table).map(([, col, v]) => ` and ${cond("i", col, v, vals)}`).join("")})`); }
    const w = where.length ? ` where ${where.join(" and ")}` : "";
    const returning = async (rows) => {
      if (!prefer.includes("return=representation")) return { status: 201, data: null };
      if (single && rows.length !== 1) return { status: 406, data: { code: "PGRST116", message: `${rows.length} Zeilen`, details: `The result contains ${rows.length} rows` } };
      return { status: 201, data: single ? rows[0] : rows };
    };
    const enc = (v) => (v && typeof v === "object" && !Array.isArray(v) ? JSON.stringify(v) : v);
    const jsonCols = new Set(["opening_hours"]);
    const val = (k, v) => (jsonCols.has(k) ? JSON.stringify(v) : enc(v));
    if (req.method === "GET" || req.method === "HEAD") {
      let count; if (prefer.includes("count=exact")) count = (await db.query(`select count(*) n from ${id(path)} t${w}`, vals)).rows[0].n;
      if (req.method === "HEAD") return { status: 200, count };
      const order = (url.searchParams.get("order") ?? "").split(",").filter(Boolean).map((o) => { const [col, dir] = o.split("."); return `t.${id(col)} ${dir === "desc" ? "desc" : "asc"}`; }).join(", ");
      const limit = Math.min(1000, Number(url.searchParams.get("limit") ?? 1000));
      const r = await db.query(`select ${columns(path, "t", sel)} from ${id(path)} t${w}${order ? ` order by ${order}` : ""} limit ${limit} offset ${Number(url.searchParams.get("offset") ?? 0)}`, vals);
      if (single && r.rows.length !== 1) return { status: 406, data: { code: "PGRST116", message: "Zeilenzahl", details: `The result contains ${r.rows.length} rows` } };
      return { status: 200, data: single ? r.rows[0] : r.rows, count };
    }
    const ret = prefer.includes("return=representation") ? ` returning ${columns(path, "t", sel)}` : "";
    if (req.method === "POST") {
      const rows = Array.isArray(body) ? body : [body], out = [];
      for (const row of rows) { const k = Object.keys(row); const r = await db.query(`insert into ${id(path)} as t (${k.map(id)}) values (${k.map((_, i) => `$${i + 1}`)})${prefer.includes("ignore-duplicates") ? " on conflict do nothing" : ""}${ret}`, k.map((x) => val(x, row[x]))); out.push(...r.rows); }
      return returning(out);
    }
    if (req.method === "PATCH") { const k = Object.keys(body); const base = vals.length; const r = await db.query(`update ${id(path)} t set ${k.map((x, i) => `${id(x)} = $${base + i + 1}`)}${w}${ret}`, [...vals, ...k.map((x) => val(x, body[x]))]); return returning(r.rows); }
    if (req.method === "DELETE") { const r = await db.query(`delete from ${id(path)} t${w}${ret}`, vals); return returning(r.rows); }
    throw new Error("Methode");
  });
}
const authUser = (u) => ({ id: u.id, aud: "authenticated", role: "authenticated", email: u.email, app_metadata: {}, user_metadata: u.raw_user_meta_data ?? {}, identities: [], created_at: new Date().toISOString() });
const session = (u) => ({ access_token: jwt(u), token_type: "bearer", expires_in: 3600, expires_at: Math.floor(Date.now() / 1000) + 3600, refresh_token: u.id, user: authUser(u) });
async function auth(req, url, body) {
  const p = url.pathname.replace("/auth/v1", ""), me = claims((req.headers.authorization ?? "").replace("Bearer ", ""));
  const by = async (col, v) => (await pool.query(`select * from auth.users where ${col} = $1`, [v])).rows[0];
  if (p === "/.well-known/jwks.json") return { status: 200, data: { keys: [jwk] } };
  if (p === "/signup") {
    let u = await by("email", body.email);
    if (!u) { u = (await pool.query("insert into auth.users (email, raw_user_meta_data) values ($1, $2) returning *", [body.email, JSON.stringify(body.data)])).rows[0]; state.passwords.set(u.id, { hash: createHash("sha256").update(body.password).digest("hex"), confirmed: false }); state.authMails.push({ type: "email", to: body.email, token: u.id, redirect: url.searchParams.get("redirect_to") }); }
    return { status: 200, data: authUser(u) };
  }
  if (p === "/recover") { const u = await by("email", body.email); if (u) state.authMails.push({ type: "recovery", to: body.email, token: u.id, redirect: url.searchParams.get("redirect_to") }); return { status: 200, data: {} }; }
  if (p === "/verify") { const u = await by("id", body.token_hash); if (!u) return { status: 403, data: { error_code: "otp_expired", msg: "abgelaufen" } }; state.passwords.get(u.id).confirmed = true; return { status: 200, data: session(u) }; }
  if (p === "/token") {
    if (url.searchParams.get("grant_type") === "refresh_token") return { status: 200, data: session(await by("id", body.refresh_token)) };
    const u = await by("email", body.email), pw = u && state.passwords.get(u.id);
    if (!pw || pw.hash !== createHash("sha256").update(body.password).digest("hex")) return { status: 400, data: { error_code: "invalid_credentials", msg: "falsch" } };
    if (!pw.confirmed) return { status: 400, data: { error_code: "email_not_confirmed", msg: "unbestätigt" } };
    return { status: 200, data: session(u) };
  }
  if (p === "/logout") return { status: 204 };
  if (p === "/user" && me) { const u = await by("id", me.sub); if (!u) return { status: 403, data: { error_code: "user_not_found", msg: "weg" } }; if (req.method === "PUT" && body.password) state.passwords.get(u.id).hash = createHash("sha256").update(body.password).digest("hex"); return { status: 200, data: authUser(u) }; }
  if (p.startsWith("/admin/users/") && req.headers.apikey === "sb_secret_test") { const uid = p.split("/")[3], u = await by("id", uid); if (!u) return { status: 404, data: { msg: "fehlt" } }; if (req.method === "DELETE") await pool.query("delete from auth.users where id = $1", [uid]); return { status: 200, data: authUser(u) }; }
  return { status: 404, data: { msg: p } };
}
function stripeApi(req, url, form) {
  const p = url.pathname.replace("/v1", ""), s = state.stripe;
  if (p === "/prices") { const k = url.searchParams.get("lookup_keys[0]"); return { status: 200, data: { object: "list", data: [{ id: `price_${k}`, object: "price", lookup_key: k }] } }; }
  if (p === "/customers") { const c = { id: `cus_${s.customers.length + 1}`, object: "customer", email: form.get("email") }; s.customers.push(c); return { status: 200, data: c }; }
  if (p === "/checkout/sessions") { const o = Object.fromEntries(form); const cs = { id: `cs_${s.sessions.length + 1}`, object: "checkout.session", url: `http://localhost:${PORT}/bezahlseite`, form: o }; s.sessions.push(cs); return { status: 200, data: cs }; }
  if (p === "/billing_portal/sessions") return { status: 200, data: { id: "bps_1", object: "billing_portal.session", url: `http://localhost:${PORT}/portal` } };
  if (p === "/subscriptions" ) return { status: 200, data: { object: "list", data: [...s.subscriptions.values()].filter((x) => x.customer === url.searchParams.get("customer") && x.status === "active") } };
  if (p.startsWith("/subscriptions/")) return { status: 200, data: s.subscriptions.get(p.split("/")[2]) };
  return { status: 404, data: { error: { message: p } } };
}
export const start = async () => {
  // Listen von Aufzählungstypen kennt der Postgres-Treiber nicht von selbst.
  const { rows } = await pool.query("select oid from pg_type where typname = '_bed_type'");
  pg.types.setTypeParser(rows[0].oid, (v) => v.slice(1, -1).split(",").filter(Boolean));
  return listen();
};
const listen = () => new Promise((resolve) => {
  const server = createServer(async (req, res) => {
    const url = new URL(req.url, `http://localhost:${PORT}`), chunks = []; for await (const c of req) chunks.push(c);
    const raw = Buffer.concat(chunks);
    res.setHeader("Access-Control-Allow-Origin", req.headers.origin ?? "*"); res.setHeader("Access-Control-Allow-Headers", req.headers["access-control-request-headers"] ?? "*"); res.setHeader("Access-Control-Allow-Methods", "GET,POST,PUT,PATCH,DELETE,HEAD"); res.setHeader("Access-Control-Allow-Credentials", "true");
    if (req.method === "OPTIONS") return res.writeHead(204).end();
    try {
      let r;
      if (url.pathname.startsWith("/r2/") || url.pathname.startsWith("/media/")) {
        const key = url.pathname.replace(/^\/(r2\/caravamo|media)\//, "");
        if (req.method === "PUT") { state.objects.set(key, { data: raw, type: req.headers["content-type"], signed: url.searchParams.get("X-Amz-SignedHeaders") }); return res.writeHead(200).end(); }
        if (req.method === "DELETE") { state.objects.delete(key); return res.writeHead(204).end(); }
        const o = state.objects.get(key); if (!o) return res.writeHead(404).end(); res.writeHead(200, { "Content-Type": o.type }); return res.end(req.method === "HEAD" ? undefined : o.data);
      }
      if (url.pathname === "/resend/emails") { const m = JSON.parse(raw); state.mails.push({ ...m, key: req.headers["idempotency-key"] }); r = { status: 200, data: { id: randomUUID() } }; }
      else if (url.pathname.startsWith("/v1/")) r = stripeApi(req, url, new URLSearchParams(raw.toString()));
      else if (url.pathname.startsWith("/auth/v1")) r = await auth(req, url, raw.length ? JSON.parse(raw) : null);
      else if (url.pathname.startsWith("/rest/v1")) r = await rest(req, url, raw.length ? JSON.parse(raw) : null);
      else { res.writeHead(200, { "Content-Type": "text/html" }); return res.end(`<h1>${url.pathname}</h1>`); }
      if (r.count !== undefined) res.setHeader("Content-Range", `0-0/${r.count}`);
      res.writeHead(r.status, { "Content-Type": "application/json" }); res.end(r.data === undefined || r.data === null ? (r.status === 200 ? "null" : "") : JSON.stringify(r.data));
    } catch (e) {
      state.log.push(`${req.method} ${url.pathname}${url.search.slice(0, 160)} → ${e.message}`);
      res.writeHead(e.status ?? (e.code === "42501" ? 403 : 400), { "Content-Type": "application/json" }); res.end(JSON.stringify({ code: e.code ?? "XX", message: e.message, details: e.detail ?? null, hint: null }));
    }
  }).listen(PORT, () => resolve({ stop: () => { server.close(); pool.end(); }, pool }));
});
