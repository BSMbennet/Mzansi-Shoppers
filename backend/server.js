const http = require("node:http");
const PORT = Number(process.env.PORT || 4000);

// Fictional pitch-demo data only. Do not replace this with unofficial scraping.
// Live retailer data requires written authorisation, secure consent and approved APIs.
const accounts = [
  { id: "demo-tfg", retailer: "TFG", accountType: "credit", creditLimit: 10000, outstandingBalance: 5500, availableCredit: 4500, currency: "ZAR", lastSyncedAt: null, syncStatus: "demo" },
  { id: "demo-mrp", retailer: "Mr Price", accountType: "credit", creditLimit: 5000, outstandingBalance: 2250, availableCredit: 2750, currency: "ZAR", lastSyncedAt: null, syncStatus: "demo" },
  { id: "demo-ww", retailer: "Woolworths", accountType: "credit", creditLimit: 8000, outstandingBalance: 6500, availableCredit: 1500, currency: "ZAR", lastSyncedAt: null, syncStatus: "demo" }
];

const server = http.createServer((req, res) => {
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Access-Control-Allow-Origin", process.env.CORS_ORIGIN || "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") { res.writeHead(204); return res.end(); }

  if (req.method === "GET" && req.url === "/api/health") {
    res.writeHead(200); return res.end(JSON.stringify({ ok: true, service: "mzansi-shoppers-api", mode: "demo" }));
  }
  if (req.method === "GET" && req.url === "/api/retailers") {
    res.writeHead(200); return res.end(JSON.stringify({ mode: "demo", retailers: ["TFG", "Mr Price", "Woolworths", "Truworths", "Shoprite Xtra Savings", "Checkers Xtra Savings"] }));
  }
  if (req.method === "GET" && req.url === "/api/accounts") {
    res.writeHead(200); return res.end(JSON.stringify({ mode: "demo", warning: "Fictional sample data. No retailer connections are active.", accounts }));
  }
  res.writeHead(404); res.end(JSON.stringify({ error: "Not found" }));
});

server.listen(PORT, () => {
  console.log(`Mzansi Shoppers demo API listening on port ${PORT}`);
});
