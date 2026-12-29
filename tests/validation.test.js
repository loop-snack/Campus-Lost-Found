const test = require("node:test");
const assert = require("node:assert/strict");
const { validateReport } = require("../validation");

test("accepts a valid report", () => {
    const report = {
        name: "Wallet",
        type: "Lost",
        category: "Accessories",
        location: "Library",
        description: "Black wallet"
    };

    assert.equal(validateReport(report), null);
});

test("rejects a report with missing fields", () => {
    assert.match(validateReport({ name: "Wallet" }), /required/);
});

test("rejects an invalid report type", () => {
    const report = {
        name: "Wallet",
        type: "Unknown",
        category: "Accessories",
        location: "Library",
        description: "Black wallet"
    };

    assert.equal(validateReport(report), "Type must be Lost or Found");
});
