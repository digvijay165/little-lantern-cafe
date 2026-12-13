// Database access. In production DATABASE_URL points at PostgreSQL and queries go through a `pg`
// pool. Without it the app runs on PGlite, a real Postgres compiled to WebAssembly that stores its
// files in ./data/pgdata, so local development needs no database server and row level security,
// SQL and constraints behave exactly as they will in production. DATABASE_URL=memory:// gives a
// throwaway in-memory database (used by the tests).
const fs = require('node:fs');
const path = require('node:path');
const seed = require('./seed');

// Read lazily: the Cloudflare Worker has no file system and passes the schema in with useSchema().
let SCHEMA = null;
const schema = () => (SCHEMA ??= fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8'));
function useSchema(text) { SCHEMA = text; }

// On Cloudflare Workers a connection opened while handling one request cannot be used by another,
// so there the pool lives for a single request (see withRequestPool). Hyperdrive keeps the real
// database connections warm, so opening a pool per request is cheap.
const { AsyncLocalStorage } = require('node:async_hooks');
const requestScope = new AsyncLocalStorage();

class PgDriver {
  constructor(url, { perRequest = false } = {}) {
    this.kind = 'postgres';
    this.url = url;
    this.perRequest = perRequest;
    if (!perRequest) this.shared = this.createPool();
  }
  createPool() {
    const { Pool } = require('pg');
    return new Pool({ connectionString: this.url, max: Number(process.env.DB_POOL_SIZE || (this.perRequest ? 3 : 10)) });
  }
  get pool() {
    if (!this.perRequest) return this.shared;
    const scope = requestScope.getStore();
    if (!scope) throw new Error('No database scope for this request.');
    return (scope.pool ??= this.createPool());
  }
  query(sql, params) { return this.pool.query(sql, params); }
  exec(sql) { return this.pool.query(sql); }
  async transaction(fn) {
    const client = await this.pool.connect();
    try {
      await client.query('begin');
      const result = await fn((sql, params) => client.query(sql, params));
      await client.query('commit');
      return result;
    } catch (error) {
      await client.query('rollback').catch(() => {});
      throw error;
    } finally {
      client.release();
    }
  }
  close() { return this.perRequest ? Promise.resolve() : this.shared.end(); }
}

// Runs fn with its own connection pool; returns fn's result and a promise that closes the pool.
async function withRequestPool(fn) {
  const scope = {};
  const result = await requestScope.run(scope, fn);
  return { result, done: scope.pool ? scope.pool.end().catch(() => {}) : Promise.resolve() };
}

class PgliteDriver {
  constructor(db, kind) { this.db = db; this.kind = kind; }
  static async open(dataDir) {
    const pgliteModule = '@electric-sql/pglite'; // a variable, so bundlers for the Worker build skip it
    const { PGlite } = await import(pgliteModule);
    if (dataDir) fs.mkdirSync(dataDir, { recursive: true });
    const db = dataDir ? await PGlite.create(dataDir) : await PGlite.create();
    return new PgliteDriver(db, dataDir ? 'pglite' : 'memory');
  }
  query(sql, params) { return this.db.query(sql, params); }
  exec(sql) { return this.db.exec(sql); }
  transaction(fn) { return this.db.transaction(tx => fn((sql, params) => tx.query(sql, params))); }
  close() { return this.db.close(); }
}

let driver = null;

async function connect(url = process.env.DATABASE_URL, { perRequest = false } = {}) {
  if (url && url.startsWith('postgres')) driver = new PgDriver(url, { perRequest });
  else if (url === 'memory://') driver = await PgliteDriver.open(null);
  else driver = await PgliteDriver.open(process.env.PGLITE_DIR || path.join(__dirname, '..', 'data', 'pgdata'));
  await driver.exec(schema());
  await createAppRole();
  await seed(driver);
  await require('./settings').load(driver);
  return driver;
}

// Superusers skip row level security even when it is forced, and PGlite (and some hosted
// databases) connect as one. So user-scoped transactions switch to cafe_app, a plain role that can
// use the tables but is always subject to the policies.
let appRole = false;
async function createAppRole() {
  try {
    await driver.exec(`
      do $$ begin
        if not exists (select 1 from pg_roles where rolname = 'cafe_app') then create role cafe_app nologin; end if;
      end $$;
      grant usage on schema public to cafe_app;
      grant select, insert, update, delete on all tables in schema public to cafe_app;
      grant usage, select on all sequences in schema public to cafe_app;
      grant cafe_app to current_user;
    `);
    appRole = true;
  } catch (error) {
    console.warn(`[db] Could not set up the cafe_app role (${error.message}). Row level security relies on FORCE alone, so do not connect as a superuser.`);
  }
}

function query(sql, params) {
  return driver.query(sql, params);
}

// Runs fn inside a transaction with the row level security context set to this user. Every query
// on orders or order_items must go through here; outside it the policies match no rows at all.
function asUser(user, fn) {
  return driver.transaction(async q => {
    if (appRole) await q('set local role cafe_app');
    await q("select set_config('app.user_id', $1, true), set_config('app.role', $2, true)", [user.id, user.role]);
    return fn(q);
  });
}

module.exports = {
  connect,
  useSchema,
  withRequestPool,
  query,
  asUser,
  get kind() { return driver?.kind; },
  ping: () => driver.query('select 1'),
  close: () => driver?.close()
};
