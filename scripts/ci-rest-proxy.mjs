import http from "node:http";

const target = process.env.POSTGREST_URL ?? "http://127.0.0.1:3001";

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url ?? "/", "http://127.0.0.1");
  if (url.pathname === "/auth/v1/health") {
    res.writeHead(200, { "content-type": "application/json" });
    res.end(JSON.stringify({ status: "ok" }));
    return;
  }
  if (!url.pathname.startsWith("/rest/v1/")) {
    res.writeHead(404, { "content-type": "application/json" });
    res.end(JSON.stringify({ error: "not found" }));
    return;
  }

  const upstream = `${target}${url.pathname.replace("/rest/v1", "")}${url.search}`;
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const headers = { ...req.headers, host: "127.0.0.1:3001" };
  delete headers["content-length"];
  const response = await fetch(upstream, {
    method: req.method,
    headers,
    body: chunks.length ? Buffer.concat(chunks) : undefined,
  });
  const body = Buffer.from(await response.arrayBuffer());
  res.writeHead(response.status, {
    "content-type": response.headers.get("content-type") ?? "application/json",
  });
  res.end(body);
});

server.listen(54321, "127.0.0.1", () => {
  console.log("ci rest proxy ready on 54321");
});
