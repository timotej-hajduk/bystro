const http = require("node:http");
const path = require("node:path");
const fs = require("node:fs/promises");

const root = path.join(__dirname, "dist");
const mime = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8", ".webmanifest": "application/manifest+json",
  ".woff2": "font/woff2", ".png": "image/png", ".webp": "image/webp", ".txt": "text/plain; charset=utf-8"
};
const args = process.argv.slice(2);
function option(name, fallback) {
  const i = args.indexOf(name);
  return i !== -1 && args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : fallback;
}
const host = option("--host", args.includes("--host") ? "0.0.0.0" : "127.0.0.1");
const port = Number(option("--port", process.env.PORT || 5173));

async function serve(req, res) {
  if (!["GET", "HEAD"].includes(req.method)) { res.writeHead(405, { Allow: "GET, HEAD" }).end(); return; }
  let pathname;
  try { pathname = decodeURIComponent(new URL(req.url, "http://localhost").pathname); }
  catch { res.writeHead(400).end(); return; }
  try {
    const file = await fs.realpath(path.resolve(root, "." + (pathname.endsWith("/") ? pathname + "index.html" : pathname)));
    if (!file.startsWith(root + path.sep)) { res.writeHead(404).end(); return; }
    const data = await fs.readFile(file);
    res.writeHead(200, { "Content-Type": mime[path.extname(file)] || "application/octet-stream", "Cache-Control": "no-cache" });
    res.end(req.method === "HEAD" ? undefined : data);
  } catch { res.writeHead(404).end(); }
}
if (require.main === module) {
  const server = http.createServer(serve);
  server.on("error", error => { console.error("Server sa nepodarilo spustiť.", error.message); process.exitCode = 1; });
  server.listen(port, host, () => console.log("Bystro beží na http://" + host + ":" + server.address().port));
}
module.exports = serve;
