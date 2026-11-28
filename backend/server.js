const http = require("node:http");
const { randomUUID } = require("node:crypto");

const PORT = Number(process.env.PORT || 4000);
const MAX_BODY = 32 * 1024;

// DEMO ONLY: this API uses in-memory fictional data and has no authentication,
// database persistence, or retailer connections. Do not deploy with real customer data.
const accounts = [
  { id: "demo-tfg", retailer: "TFG", accountType: "credit", creditLimit: 10000, outstandingBalance: 5500, availableCredit: 4500, currency: "ZAR", dataSource: "demonstration", lastUpdatedAt: null },
  { id: "demo-mrp", retailer: "Mr Price", accountType: "credit", creditLimit: 5000, outstandingBalance: 2250, availableCredit: 2750, currency: "ZAR", dataSource: "demonstration", lastUpdatedAt: null },
  { id: "demo-ww", retailer: "Woolworths", accountType: "credit", creditLimit: 8000, outstandingBalance: 6500, availableCredit: 1500, currency: "ZAR", dataSource: "demonstration", lastUpdatedAt: null }
];
const loyalty = [
  { id: "demo-xtra", programme: "Xtra Savings", retailer: "Shoprite Group", points: 450, dataSource: "demonstration" },
  { id: "demo-wr", programme: "WRewards", retailer: "Woolworths", points: 120, dataSource: "demonstration" }
];
const reminders = [
  { id: "demo-rem-1", title: "TFG payment due", type: "payment_due", dueDate: "2026-12-05", completed: false },
  { id: "demo-rem-2", title: "Mr Price payment due", type: "payment_due", dueDate: "2026-12-10", completed: false }
];

function send(res, status, payload) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
  res.end(JSON.stringify(payload));
}
function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = "";
    req.on("data", chunk => {
      raw += chunk;
      if (raw.length > MAX_BODY) {
        reject(Object.assign(new Error("Request body too large"), { status: 413 }));
        req.destroy();
      }
    });
    req.on("end", () => {
      if (!raw) return resolve({});
      try { resolve(JSON.parse(raw)); }
      catch { reject(Object.assign(new Error("Invalid JSON body"), { status: 400 })); }
    });
    req.on("error", reject);
  });
}
function validText(value, max = 80) {
  return typeof value === "string" && value.trim().length > 0 && value.trim().length <= max;
}
function validAmount(value) {
  return typeof value === "number" && Number.isFinite(value) && value >= 0;
}
function accountPayload(input, existing = {}) {
  const retailer = input.retailer ?? existing.retailer;
  const accountType = input.accountType ?? existing.accountType ?? "credit";
  const creditLimit = input.creditLimit ?? existing.creditLimit;
  const outstandingBalance = input.outstandingBalance ?? existing.outstandingBalance;
  if (!validText(retailer)) throw Object.assign(new Error("retailer is required"), { status: 400 });
  if (!["credit", "store_account", "loyalty"].includes(accountType)) throw Object.assign(new Error("Unsupported accountType"), { status: 400 });
  if (accountType !== "loyalty" && (!validAmount(creditLimit) || !validAmount(outstandingBalance))) {
    throw Object.assign(new Error("Non-negative creditLimit and outstandingBalance are required"), { status: 400 });
  }
  return {
    id: existing.id || randomUUID(), retailer: retailer.trim(), accountType,
    creditLimit: accountType === "loyalty" ? null : creditLimit,
    outstandingBalance: accountType === "loyalty" ? null : outstandingBalance,
    availableCredit: accountType === "loyalty" ? null : Math.max(0, creditLimit - outstandingBalance),
    currency: "ZAR", dataSource: "manual_demo", lastUpdatedAt: new Date().toISOString()
  };
}
function collectionRoute(pathname) {
  const match = pathname.match(/^\/api\/(accounts|loyalty|reminders)(?:\/([^/]+))?$/);
  return match ? { name: match[1], id: match[2] } : null;
}
const collections = { accounts, loyalty, reminders };
const server = http.createServer(async (req, res) => {
  const allowedOrigin = process.env.CORS_ORIGIN || "http://localhost:3000";
  const origin = req.headers.origin;
  if (origin && origin === allowedOrigin) res.setHeader("Access-Control-Allow-Origin", origin);
  res.setHeader("Vary", "Origin");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, PATCH, DELETE, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") { res.writeHead(204); return res.end(); }
  const url = new URL(req.url, `http://localhost:${PORT}`);

  if (req.method === "GET" && url.pathname === "/api/health") {
    return send(res, 200, { ok: true, service: "mzansi-shoppers-api", mode: "demo", persistence: "in-memory", authentication: false });
  }
  if (req.method === "GET" && url.pathname === "/api/retailers") {
    return send(res, 200, { mode: "demo", retailers: ["TFG", "Mr Price", "Woolworths", "Truworths", "Shoprite Xtra Savings", "Checkers Xtra Savings"] });
  }

  const route = collectionRoute(url.pathname);
  if (route) {
    const collection = collections[route.name];
    if (req.method === "GET" && !route.id) return send(res, 200, { mode: "demo", items: collection });
    if (req.method === "POST" && !route.id) {
      try {
        const body = await readBody(req);
        let item;
        if (route.name === "accounts") item = accountPayload(body);
        else if (route.name === "loyalty") {
          if (!validText(body.programme) || !validText(body.retailer) || !Number.isInteger(body.points) || body.points < 0) throw Object.assign(new Error("programme, retailer and non-negative integer points are required"), { status: 400 });
          item = { id: randomUUID(), programme: body.programme.trim(), retailer: body.retailer.trim(), points: body.points, dataSource: "manual_demo" };
        } else {
          if (!validText(body.title) || !validText(body.dueDate, 10)) throw Object.assign(new Error("title and dueDate are required"), { status: 400 });
          item = { id: randomUUID(), title: body.title.trim(), type: validText(body.type) ? body.type : "custom", dueDate: body.dueDate, completed: false };
        }
        collection.push(item);
        return send(res, 201, { item });
      } catch (error) { return send(res, error.status || 400, { error: error.message }); }
    }
    if (route.id) {
      const index = collection.findIndex(item => item.id === route.id);
      if (index < 0) return send(res, 404, { error: "Record not found" });
      if (req.method === "DELETE") {
        const [deleted] = collection.splice(index, 1);
        return send(res, 200, { deleted: deleted.id });
      }
      if (req.method === "PATCH") {
        try {
          const body = await readBody(req);
          let next;
          if (route.name === "accounts") next = accountPayload(body, collection[index]);
          else if (route.name === "loyalty") {
            next = { ...collection[index], ...body };
            if (!validText(next.programme) || !validText(next.retailer) || !Number.isInteger(next.points) || next.points < 0) throw Object.assign(new Error("Invalid loyalty fields"), { status: 400 });
          } else {
            next = { ...collection[index], ...body };
            if (!validText(next.title) || typeof next.completed !== "boolean") throw Object.assign(new Error("Invalid reminder fields"), { status: 400 });
          }
          collection[index] = next;
          return send(res, 200, { item: next });
        } catch (error) { return send(res, error.status || 400, { error: error.message }); }
      }
    }
  }
  return send(res, 404, { error: "Not found" });
});

server.listen(PORT, () => console.log(`Mzansi Shoppers demo API listening on http://localhost:${PORT}`));
