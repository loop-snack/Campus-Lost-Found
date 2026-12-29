const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "campus-api-"));
process.env.DATA_FILE = path.join(tempDir, "reports.json");

const app = require("../server");

test("Campus Lost and Found API integration", async t => {
    const server = app.listen(0);
    await new Promise(resolve => server.once("listening", resolve));

    const base = `http://127.0.0.1:${server.address().port}`;

    t.after(async () => {
        await new Promise(resolve => server.close(resolve));
        fs.rmSync(tempDir, { recursive: true, force: true });
    });

    await t.test("creates a valid report", async () => {
        const response = await fetch(`${base}/api/reports`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                name: "Student ID Card",
                type: "Lost",
                category: "Documents",
                location: "Library",
                description: "Blue student ID card"
            })
        });

        assert.equal(response.status, 201);
        const report = await response.json();
        assert.equal(report.name, "Student ID Card");
    });

    await t.test("rejects an invalid report", async () => {
        const response = await fetch(`${base}/api/reports`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                name: "",
                type: "Lost",
                category: "Documents",
                location: "Library",
                description: "Missing name"
            })
        });

        assert.equal(response.status, 400);
    });

    await t.test("retrieves saved reports", async () => {
        const response = await fetch(`${base}/api/reports`);
        assert.equal(response.status, 200);

        const reports = await response.json();
        assert.equal(reports.length, 1);
        assert.equal(reports[0].name, "Student ID Card");
    });

    await t.test("filters reports by status", async () => {
        const response = await fetch(
            `${base}/api/reports/filter?status=Open`
        );

        assert.equal(response.status, 200);
        const reports = await response.json();
        assert.equal(reports.length, 1);
    });
});
