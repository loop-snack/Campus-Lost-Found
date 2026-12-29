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
function getReportsByKeyword(reports, keyword) {
    const q = keyword.trim().toLowerCase();
    return reports.filter(report =>
        [report.name, report.description, report.location]
            .join(" ").toLowerCase().includes(q)
    );
}

function getReportsByDate(reports, date) {
    return reports.filter(report =>
        new Date(report.date).toDateString() ===
        new Date(date).toDateString()
    );
}

function getReportCountByLocation(reports) {
    return reports.reduce((result, report) => {
        result[report.location] = (result[report.location] || 0) + 1;
        return result;
    }, {});
}

function getReportSummary(reports) {
    return {
        total: reports.length,
        lost: reports.filter(r => r.type === "Lost").length,
        found: reports.filter(r => r.type === "Found").length,
        categories: getCategoryStatistics(reports)
    };
}
function validateReportUpdate(data) {
    const required = ["name", "type", "category", "location", "description"];
    return required.every(field =>
        typeof data[field] === "string" && data[field].trim().length > 0
    );
}

function getReportsNeedingAttention(reports) {
    return reports.filter(report =>
        report.type === "Lost" && report.status !== "Resolved"
    );
}

function getResolvedReports(reports) {
    return reports.filter(report => report.status === "Resolved");
}

function getReportResolutionRate(reports) {
    if (!reports.length) return 0;
    return Math.round(
        getResolvedReports(reports).length / reports.length * 100
    );
}
function getReportsSortedByName(reports) {
    return [...reports].sort((a, b) =>
        a.name.localeCompare(b.name)
    );
}

function getReportsSortedByLocation(reports) {
    return [...reports].sort((a, b) =>
        a.location.localeCompare(b.location)
    );
}

function getUniqueReportCategories(reports) {
    return [...new Set(reports.map(r => r.category))];
}
function getReportTypePercentage(reports, type) {
    if (!reports.length) return 0;

    return Math.round(
        reports.filter(r => r.type === type).length / reports.length * 100
    );
}

function getReportsWithDescription(reports) {
    return reports.filter(r =>
        r.description && r.description.trim().length > 0
    );
}

function getReportCountByType(reports) {
    return {
        lost: reports.filter(r => r.type === "Lost").length,
        found: reports.filter(r => r.type === "Found").length
    };
}
function exportReportSummary(reports) {
    return {
        generatedAt: new Date().toISOString(),
        totalReports: reports.length,
        lostReports: reports.filter(r => r.type === "Lost").length,
        foundReports: reports.filter(r => r.type === "Found").length
    };
}

function getReportsMissingDetails(reports) {
    return reports.filter(r =>
        !r.name || !r.location || !r.description
    );
}

function getReportCategoriesSummary(reports) {
    return getCategoryStatistics(reports);
}
function getReportsCreatedToday(reports) {
    const today = new Date().toDateString();

    return reports.filter(r =>
        new Date(r.date).toDateString() === today
    );
}

function getReportActivitySummary(reports) {
    return {
        today: getReportsCreatedToday(reports).length,
        total: reports.length,
        lost: reports.filter(r => r.type === "Lost").length,
        found: reports.filter(r => r.type === "Found").length
    };
}

function getReportSearchSuggestions(reports) {
    return [...new Set(reports.map(r => r.category).filter(Boolean))];
}
function getLostReports(reports) {
    return reports.filter(r => r.type === "Lost");
}

function getFoundReports(reports) {
    return reports.filter(r => r.type === "Found");
}

function getReportsByDateRange(reports, start, end) {
    return reports.filter(r => {
        const date = new Date(r.date);
        return date >= new Date(start) && date <= new Date(end);
    });
}
function getReportCategoryCounts(reports) {
    return reports.reduce((counts, report) => {
        const category = report.category || "Other";
        counts[category] = (counts[category] || 0) + 1;
        return counts;
    }, {});
}

function getReportLocationCounts(reports) {
    return reports.reduce((counts, report) => {
        const location = report.location || "Unknown";
        counts[location] = (counts[location] || 0) + 1;
        return counts;
    }, {});
}

function getReportDashboardData(reports) {
    return {
        total: reports.length,
        lost: getLostReports(reports).length,
        found: getFoundReports(reports).length,
        categories: getReportCategoryCounts(reports),
        locations: getReportLocationCounts(reports)
    };
}
function isValidReportDate(date) {
    return !Number.isNaN(new Date(date).getTime());
}

function getReportsByMonth(reports, month, year) {
    return reports.filter(report => {
        const date = new Date(report.date);
        return date.getMonth() === month &&
            date.getFullYear() === year;
    });
}

function getReportsByYear(reports, year) {
    return reports.filter(report =>
        new Date(report.date).getFullYear() === year
    );
}
function getUniqueReportLocations(reports) {
    return [...new Set(reports.map(r => r.location).filter(Boolean))];
}

function getReportsByName(reports, name) {
    const query = name.toLowerCase();

    return reports.filter(report =>
        report.name.toLowerCase().includes(query)
    );
}

function getReportCategoryPercentage(reports, category) {
    if (!reports.length) return 0;

    const count = reports.filter(r => r.category === category).length;

    return Math.round(count / reports.length * 100);
}
function validateReportFields(report) {
    const errors = [];

    if (!report || typeof report !== "object") {
        return ["Report must be an object."];
    }

    for (const field of ["name", "type", "category", "location", "description"]) {
        if (typeof report[field] !== "string" || !report[field].trim()) {
            errors.push(field + " is required.");
        }
    }

    if (report.type && !["Lost", "Found"].includes(report.type)) {
        errors.push("Type must be Lost or Found.");
    }

    return errors;
}
function getReportsSortedByDate(reports, newestFirst = true) {
    return [...reports].sort((a, b) =>
        newestFirst
            ? new Date(b.date) - new Date(a.date)
            : new Date(a.date) - new Date(b.date)
    );
}

function getReportsByTypeAndCategory(reports, type, category) {
    return reports.filter(report =>
        report.type === type && report.category === category
    );
}

function getReportLocationsSummary(reports) {
    return getUniqueReportLocations(reports).map(location => ({
        location,
        count: reports.filter(r => r.location === location).length
    }));
}
