const test = require("node:test");
const assert = require("node:assert/strict");

function validateReport(report) {
    return Boolean(
        report.name &&
        report.type &&
        report.category &&
        report.location &&
        report.description
    );
}

test("accepts complete report", () => {
    assert.equal(validateReport({
        name: "Notebook",
        type: "Lost",
        category: "Books",
        location: "Library",
        description: "Blue notebook"
    }), true);
});

test("rejects report with missing name", () => {
    assert.equal(validateReport({
        type: "Lost",
        category: "Books",
        location: "Library",
        description: "Blue notebook"
    }), false);
});
