let reports = [];
const $ = id => document.getElementById(id);
let editingId = null;

async function api(url, options = {}) {
    const response = await fetch(url, {
        headers: { "Content-Type": "application/json" },
        ...options
    });

    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "Request failed");
    return result;
}

async function loadReports() {
    reports = await api("/api/reports");

    // Migrate existing browser data once, without losing old reports.
    if (!localStorage.getItem("backendMigrationDone")) {
        const oldReports = JSON.parse(localStorage.getItem("campusReports") || "[]");

        if (reports.length === 0 && oldReports.length > 0) {
            for (const report of oldReports) {
                await api("/api/reports", {
                    method: "POST",
                    body: JSON.stringify(report)
                });
            }
            reports = await api("/api/reports");
        }

        localStorage.setItem("backendMigrationDone", "yes");
    }

    render();
}

function render() {
    $("total").textContent = reports.length;
    $("lost").textContent = reports.filter(r => r.type === "Lost").length;
    $("found").textContent = reports.filter(r => r.type === "Found").length;
    $("items").innerHTML = "";

    const q = $("search").value.toLowerCase();
    const f = $("filter").value;

    const filtered = reports.filter(r =>
        (f === "All" || r.type === f) &&
        [r.name, r.location, r.description, r.category]
            .join(" ").toLowerCase().includes(q)
    );

    if (!filtered.length) {
        $("items").innerHTML = "<p>No matching reports found.</p>";
        return;
    }

    filtered.forEach(r => {
        const card = document.createElement("article");
        card.className = "item";

        const title = document.createElement("h3");
        title.textContent = r.name;

        const tag = document.createElement("p");
        tag.className = "tag";
        tag.textContent = `${r.type} • ${r.category} • ${r.location}`;

        const desc = document.createElement("p");
        desc.textContent = r.description;

        const date = document.createElement("small");
        date.textContent = "Reported: " + r.date;

        const edit = document.createElement("button");
        edit.textContent = "Edit";
        edit.onclick = () => {
            $("item-name").value = r.name;
            $("item-type").value = r.type;
            $("category").value = r.category;
            $("item-location").value = r.location;
            $("item-description").value = r.description;
            editingId = r.id;
            window.scrollTo({ top: 0, behavior: "smooth" });
        };

        const del = document.createElement("button");
        del.textContent = "Delete";
        del.onclick = async () => {
            if (!confirm("Delete this report?")) return;
            try {
                await api(`/api/reports/${r.id}`, { method: "DELETE" });
                await loadReports();
            } catch (error) {
                alert(error.message);
            }
        };

        card.append(title, tag, desc, date, edit, del);
        $("items").append(card);
    });
}

$("item-form").addEventListener("submit", async e => {
    e.preventDefault();

    const data = {
        name: $("item-name").value.trim(),
        type: $("item-type").value,
        category: $("category").value,
        location: $("item-location").value.trim(),
        description: $("item-description").value.trim()
    };

    if (!data.name || !data.location || !data.description) return;

    try {
        if (editingId !== null) {
            await api(`/api/reports/${editingId}`, {
                method: "PUT",
                body: JSON.stringify(data)
            });
            editingId = null;
        } else {
            await api("/api/reports", {
                method: "POST",
                body: JSON.stringify(data)
            });
        }

        $("item-form").reset();
        await loadReports();
    } catch (error) {
        alert(error.message);
    }
});

$("search").addEventListener("input", render);
$("filter").addEventListener("change", render);

function exportReports() {
    const blob = new Blob([JSON.stringify(reports, null, 2)], {
        type: "application/json"
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "campus-reports-backup.json";
    link.click();
    URL.revokeObjectURL(url);
}

function getReportStatistics() {
    return {
        total: reports.length,
        lost: reports.filter(r => r.type === "Lost").length,
        found: reports.filter(r => r.type === "Found").length
    };
}

loadReports().catch(error => {
    console.error(error);
    $("items").textContent = "Could not connect to the backend. Please start the server.";
});
async function checkBackendConnection() {
    try {
        const response = await fetch("/api/health");

        if (!response.ok) {
            throw new Error("Backend health check failed.");
        }

        const result = await response.json();
        console.log("Backend connected:", result.status);
        return true;
    } catch (error) {
        console.error("Backend connection error:", error.message);
        return false;
    }
}
document.addEventListener("DOMContentLoaded", async () => {
    if (typeof checkBackendConnection === "function") {
        const connected = await checkBackendConnection();

        if (!connected) {
            console.error("Campus Lost & Found backend is unavailable.");
        }
    }
});
async function loadBackendStatistics() {
    try {
        const response = await fetch("/api/statistics");

        if (!response.ok) {
            throw new Error("Could not load report statistics.");
        }

        const stats = await response.json();

        const total = document.getElementById("total");
        const lost = document.getElementById("lost");
        const found = document.getElementById("found");

        if (total) total.textContent = stats.total;
        if (lost) lost.textContent = stats.lost;
        if (found) found.textContent = stats.found;

        return stats;
    } catch (error) {
        console.error("Statistics loading failed:", error.message);
        return null;
    }
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", loadBackendStatistics);
} else {
    loadBackendStatistics();
}
function getReportSearchSuggestions(reports, keyword) {
    if (!keyword || !keyword.trim()) return [];

    const query = keyword.toLowerCase();

    return [...new Set(
        reports
            .map(report => report.name)
            .filter(name => name && name.toLowerCase().includes(query))
    )].slice(0, 5);
}

if (typeof window !== "undefined") {
    window.getReportSearchSuggestions = getReportSearchSuggestions;
}
async function searchReportsFromBackend(keyword) {
    try {
        const response = await fetch(
            "/api/search?q=" + encodeURIComponent(keyword)
        );

        if (!response.ok) {
            throw new Error("Search request failed.");
        }

        return await response.json();
    } catch (error) {
        console.error("Backend search error:", error.message);
        return [];
    }
}

if (typeof window !== "undefined") {
    window.searchReportsFromBackend = searchReportsFromBackend;
}
async function updateReportStatus(id, status) {
    try {
        const response = await fetch(`/api/reports/${id}/status`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ status })
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || "Status update failed.");
        }

        await loadReports();
        return result;
    } catch (error) {
        console.error("Unable to update report:", error.message);
        return null;
    }
}

if (typeof window !== "undefined") {
    window.updateReportStatus = updateReportStatus;
}
async function loadFilteredReports(status = "", type = "") {
    const params = new URLSearchParams();

    if (status) params.set("status", status);
    if (type) params.set("type", type);

    try {
        const response = await fetch("/api/reports/filter?" + params);

        if (!response.ok) throw new Error("Report filtering failed.");

        return await response.json();
    } catch (error) {
        console.error(error.message);
        return [];
    }
}

if (typeof window !== "undefined") {
    window.loadFilteredReports = loadFilteredReports;
}
