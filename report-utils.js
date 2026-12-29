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
