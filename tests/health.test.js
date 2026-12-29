const test = require("node:test");
const assert = require("node:assert/strict");

test("health endpoint returns service status", async () => {
    const response = await fetch("http://localhost:3000/api/health");
    assert.equal(response.status, 200);

    const data = await response.json();
    assert.equal(data.status, "ok");
    assert.equal(data.service, "Campus Lost & Found API");
});
