const test = require("node:test");
const assert = require("node:assert/strict");

const BASE_URL = "http://localhost:3000";

test("API health endpoint responds successfully", async () => {
    const response = await fetch(`${BASE_URL}/api/health`);
    assert.equal(response.status, 200);

    const body = await response.json();
    assert.equal(body.status, "ok");
});

test("statistics endpoint returns expected fields", async () => {
    const response = await fetch(`${BASE_URL}/api/statistics`);
    assert.equal(response.status, 200);

    const body = await response.json();

    assert.equal(typeof body.total, "number");
    assert.equal(typeof body.lost, "number");
    assert.equal(typeof body.found, "number");
    assert.ok(Array.isArray(body.categories));
});
