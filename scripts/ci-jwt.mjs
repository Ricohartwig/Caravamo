import crypto from "node:crypto";

const secret = process.env.CI_JWT_SECRET ?? "caravamo-local-jwt-secret-32chars-min";
const role = process.argv[2] ?? "anon";

function b64url(input) {
  return Buffer.from(input).toString("base64url");
}

const header = b64url(JSON.stringify({ alg: "HS256", typ: "JWT" }));
const body = b64url(JSON.stringify({ role, iss: "caravamo-ci" }));
const sig = crypto.createHmac("sha256", secret).update(`${header}.${body}`).digest("base64url");
process.stdout.write(`${header}.${body}.${sig}`);
