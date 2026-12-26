const test = require("node:test");
const assert = require("node:assert");
const app = require("../index");
const router = require("../routes/api");
const dokumen = require("../docs/openapi.json");

test("semua endpoint tercatat di Swagger", () => {
    const rute = router.stack
        .filter((l) => l.route)
        .flatMap((l) =>
            Object.keys(l.route.methods).map(
                (m) => `${m.toUpperCase()} ${l.route.path.replace(":id", "{id}")}`
            )
        );
    const tercatat = Object.entries(dokumen.paths).flatMap(([path, op]) =>
        Object.keys(op).map((m) => `${m.toUpperCase()} ${path}`)
    );
    assert.deepStrictEqual(tercatat.sort(), rute.sort());
});

test("halaman Swagger terbuka tanpa login dan tanpa database", async () => {
    const server = app.listen(0);
    try {
        const url = `http://127.0.0.1:${server.address().port}`;
        assert.strictEqual((await fetch(`${url}/api-docs`)).status, 200);
        assert.strictEqual((await fetch(`${url}/openapi.json`)).status, 200);
    } finally {
        server.close();
    }
});
