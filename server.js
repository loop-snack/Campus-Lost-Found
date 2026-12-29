const { validateReport } = require("./validation");
const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 3000;
const dataDir = path.join(__dirname, "data");
const dataFile = path.join(dataDir, "reports.json");

if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir);
if (!fs.existsSync(dataFile)) fs.writeFileSync(dataFile, "[]");

app.use(express.json());
app.use("/data", (req, res) => res.sendStatus(404));
app.use(express.static(__dirname));

function readReports() {
    return JSON.parse(fs.readFileSync(dataFile, "utf8"));
}

function writeReports(reports) {
    fs.writeFileSync(dataFile, JSON.stringify(reports, null, 2));
}

// Get all reports
app.get("/api/reports", (req, res) => {
    res.json(readReports());
});

// Add a report
app.post("/api/reports", (req, res) => {
    const validationError = validateReport(req.body);
    if (validationError) {
        return res.status(400).json({ error: validationError });
    }
    const { name, type, category, location, description } = req.body;

    if (!name || !type || !category || !location || !description) {
        return res.status(400).json({ error: "All fields are required." });
    }

    const reports = readReports();
    const report = {
        id: Date.now(),
        name, type, category, location, description,
        date: new Date().toLocaleString()
    };

    reports.unshift(report);
    writeReports(reports);
    res.status(201).json(report);
});

// Update a report
app.put("/api/reports/:id", (req, res) => {
    const current = readReports().find(r => String(r.id) === req.params.id);
    if (!current) return res.status(404).json({ error: "Report not found." });

    const validationError = validateReport({ ...current, ...req.body });
    if (validationError) {
        return res.status(400).json({ error: validationError });
    }
    const reports = readReports();
    const index = reports.findIndex(r => String(r.id) === req.params.id);

    if (index === -1) {
        return res.status(404).json({ error: "Report not found." });
    }

    reports[index] = { ...reports[index], ...req.body, id: reports[index].id };
    writeReports(reports);
    res.json(reports[index]);
});

// Delete a report
app.delete("/api/reports/:id", (req, res) => {
    const reports = readReports();
    const updated = reports.filter(r => String(r.id) !== req.params.id);

    if (updated.length === reports.length) {
        return res.status(404).json({ error: "Report not found." });
    }

    writeReports(updated);
    res.json({ message: "Report deleted successfully." });
});

app.listen(PORT, () => {
    console.log(`Campus Lost & Found running at http://localhost:${PORT}`);
});
function readReports() {
    try {
        const data = fs.readFileSync(dataFile, "utf8");
        const reports = JSON.parse(data);
        return Array.isArray(reports) ? reports : [];
    } catch (error) {
        console.error("Unable to read reports:", error.message);
        return [];
    }
}

function writeReports(reports) {
    fs.writeFileSync(dataFile, JSON.stringify(reports, null, 2));
}

app.get("/api/health", (req, res) => {
    res.json({
        status: "ok",
        service: "Campus Lost & Found API"
    });
});
app.get("/api/statistics", (req, res) => {
    try {
        const reports = readReports();

        const lost = reports.filter(r => r.type === "Lost").length;
        const found = reports.filter(r => r.type === "Found").length;

        res.json({
            total: reports.length,
            lost,
            found,
            categories: [...new Set(reports.map(r => r.category).filter(Boolean))]
        });
    } catch (error) {
        console.error("Statistics error:", error.message);
        res.status(500).json({ error: "Unable to calculate statistics." });
    }
});

app.use((err, req, res, next) => {
    console.error("API request error:", err.message);

    if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
        return res.status(400).json({
            error: "Invalid JSON request body."
        });
    }

    res.status(500).json({
        error: "An unexpected server error occurred."
    });
});
app.get("/api/search", (req, res) => {
    const keyword = String(req.query.q || "").trim().toLowerCase();

    if (!keyword) {
        return res.json([]);
    }

    const results = readReports().filter(report =>
        [report.name, report.category, report.location, report.description]
            .filter(Boolean)
            .join(" ")
            .toLowerCase()
            .includes(keyword)
    );

    res.json(results);
});
app.patch("/api/reports/:id/status", (req, res) => {
    const { status } = req.body || {};
    const allowed = ["Open", "Resolved"];

    if (!allowed.includes(status)) {
        return res.status(400).json({
            error: "Status must be Open or Resolved."
        });
    }

    const reports = readReports();
    const index = reports.findIndex(
        report => String(report.id) === req.params.id
    );

    if (index === -1) {
        return res.status(404).json({ error: "Report not found." });
    }

    reports[index].status = status;
    writeReports(reports);

    res.json(reports[index]);
});
app.get("/api/reports/filter", (req, res) => {
    const status = String(req.query.status || "").trim();
    const type = String(req.query.type || "").trim();

    let reports = readReports();

    if (status) {
        reports = reports.filter(r => (r.status || "Open") === status);
    }

    if (type) {
        reports = reports.filter(r => r.type === type);
    }

    res.json(reports);
});


