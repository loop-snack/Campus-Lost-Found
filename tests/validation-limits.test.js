const test = require("node:test");
const assert = require("node:assert/strict");
const { validateReport } = require("../validation");

test("rejects missing report location", () => {
    const report = {
        name: "Keys",
        type: "Lost",
        category: "Personal",
        location: "",
        description: "Silver keys"
    };

    assert.equal(validateReport(report), "location is required");
});

test("rejects oversized descriptions", () => {
    const report = {
        name: "Keys",
        type: "Lost",
        category: "Personal",
        location: "Library",
        description: "x".repeat(1001)
    };

    assert.equal(validateReport(report), "Description is too long");
});
