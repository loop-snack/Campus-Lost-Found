const test = require("node:test");
const assert = require("node:assert/strict");

function filterReports(reports, type) {
    return reports.filter(r => r.type === type);
}

test("filters lost reports", () => {
    const reports = [
        { type: "Lost" },
        { type: "Found" },
        { type: "Lost" }
    ];

    assert.equal(filterReports(reports, "Lost").length, 2);
});

test("filters found reports", () => {
    assert.equal(
        filterReports([{ type: "Found" }], "Found").length,
        1
    );
});

test("handles empty report collection", () => {
    assert.deepEqual(filterReports([], "Lost"), []);
});
