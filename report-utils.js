function validateReport(report) {
    const errors = [];

    if (!report.name || !report.name.trim()) {
        errors.push("Item name is required.");
    }

    if (!report.location || !report.location.trim()) {
        errors.push("Location is required.");
    }

    if (!report.description || !report.description.trim()) {
        errors.push("Description is required.");
    }

    if (!["Lost", "Found"].includes(report.type)) {
        errors.push("Invalid report type.");
    }

    return {
        valid: errors.length === 0,
        errors
    };
}

function searchReports(reports, keyword) {
    const query = keyword.toLowerCase();

    return reports.filter(report =>
        [report.name, report.location, report.description, report.category]
            .join(" ")
            .toLowerCase()
            .includes(query)
    );
}

function filterReportsByType(reports, type) {
    if (type === "All") return reports;
    return reports.filter(report => report.type === type);
}

function sortReportsByDate(reports) {
    return [...reports].sort((a, b) =>
        new Date(b.date) - new Date(a.date)
    );
}
function getReportsByCategory(reports, category) {
    if (category === "All") return reports;
    return reports.filter(report => report.category === category);
}

function getReportsByLocation(reports, location) {
    return reports.filter(report =>
        report.location.toLowerCase().includes(location.toLowerCase())
    );
}

function getRecentReports(reports, limit = 5) {
    return [...reports]
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .slice(0, limit);
}

function getCategoryStatistics(reports) {
    return reports.reduce((stats, report) => {
        stats[report.category] = (stats[report.category] || 0) + 1;
        return stats;
    }, {});
}

function getLostFoundRatio(reports) {
    const lost = reports.filter(r => r.type === "Lost").length;
    const found = reports.filter(r => r.type === "Found").length;

    return { lost, found };
}
