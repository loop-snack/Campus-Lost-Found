const express = require("express");
const fs = require("fs");
const path = require("path");
const { validateReport } = require("./validation");

const app = express();
const PORT = Number(process.env.PORT || 3000);

const dataFile = process.env.DATA_FILE ||
    path.join(__dirname, "data", "reports.json");

const dataDir = path.dirname(dataFile);

if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
}

if (!fs.existsSync(dataFile)) {
    fs.writeFileSync(dataFile, "[]");
}

app.use(express.json());

// Read and save reports
function readReports() {
    try {
        return JSON.parse(fs.readFileSync(dataFile, "utf8"));
    } catch (error) {
        console.error("Could not read reports:", error.message);
        return [];
    }
}

function writeReports(reports) {
    fs.writeFileSync(dataFile, JSON.stringify(reports, null, 2));
}

// Health check
app.get("/api/health", (req, res) => {
    res.json({ status: "ok", message: "Backend is running" });
});

// Get all reports
app.get("/api/reports", (req, res) => {
    res.json(readReports());
});

// Filter reports
app.get("/api/reports/filter", (req, res) => {
    let reports = readReports();

    if (req.query.status) {
        reports = reports.filter(
            r => (r.status || "Open") === req.query.status
        );
    }

    if (req.query.type) {
        reports = reports.filter(r => r.type === req.query.type);
    }

    res.json(reports);
});

// Search reports
app.get("/api/search", (req, res) => {
    const keyword = String(req.query.q || "").toLowerCase();

    if (!keyword) return res.json([]);

    const results = readReports().filter(r =>
        [r.name, r.category, r.location, r.description]
            .some(value => String(value || "").toLowerCase().includes(keyword))
    );

    res.json(results);
});

// Statistics
app.get("/api/statistics", (req, res) => {
    const reports = readReports();

    res.json({
        total: reports.length,
        lost: reports.filter(r => r.type === "Lost").length,
        found: reports.filter(r => r.type === "Found").length,
        categories: [...new Set(reports.map(r => r.category).filter(Boolean))]
    });
});

// Create report
app.post("/api/reports", (req, res) => {
    const validationError = validateReport(req.body);

    if (validationError) {
        return res.status(400).json({ error: validationError });
    }

    const reports = readReports();

    const report = {
        id: Date.now(),
        name: req.body.name.trim(),
        type: req.body.type,
        category: req.body.category,
        location: req.body.location.trim(),
        description: req.body.description.trim(),
        status: "Open",
        date: new Date().toISOString()
    };

    reports.unshift(report);
    writeReports(reports);

    res.status(201).json(report);
});

// Update report
app.put("/api/reports/:id", (req, res) => {
    const reports = readReports();
    const index = reports.findIndex(
        r => String(r.id) === req.params.id
    );

    if (index === -1) {
        return res.status(404).json({ error: "Report not found." });
    }

    const updated = { ...reports[index], ...req.body };

    const validationError = validateReport(updated);

    if (validationError) {
        return res.status(400).json({ error: validationError });
    }

    updated.id = reports[index].id;
    reports[index] = updated;

    writeReports(reports);
    res.json(updated);
});

// Change report status
app.patch("/api/reports/:id/status", (req, res) => {
    const reports = readReports();
    const report = reports.find(
        r => String(r.id) === req.params.id
    );

    if (!report) {
        return res.status(404).json({ error: "Report not found." });
    }

    const allowed = ["Open", "Resolved"];

    if (!allowed.includes(req.body.status)) {
        return res.status(400).json({ error: "Invalid status." });
    }

    report.status = req.body.status;
    writeReports(reports);

    res.json(report);
});

// Delete report
app.delete("/api/reports/:id", (req, res) => {
    const reports = readReports();
    const updated = reports.filter(
        r => String(r.id) !== req.params.id
    );

    if (updated.length === reports.length) {
        return res.status(404).json({ error: "Report not found." });
    }

    writeReports(updated);
    res.json({ message: "Report deleted successfully." });
});

// Keep the data directory private from static file serving
app.use("/data", (req, res) => res.sendStatus(404));

// Serve frontend files
app.use(express.static(__dirname));

// Error handler
app.use((err, req, res, next) => {
    console.error(err.message);
    res.status(500).json({ error: "Internal server error." });
});

// Allow tests to import the app without starting a separate server
if (require.main === module) {
    app.listen(PORT, () => {
        console.log(`Campus Lost & Found running at http://localhost:${PORT}`);
    });
}

module.exports = app;

