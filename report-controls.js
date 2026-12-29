document.addEventListener("DOMContentLoaded", () => {
    const statusFilter = document.getElementById("reportStatusFilter");
    const searchInput = document.getElementById("backendReportSearch");
    const results = document.getElementById("backendSearchResults");

    if (searchInput) {
        searchInput.addEventListener("input", async () => {
            const keyword = searchInput.value.trim();
            if (!keyword) {
                if (results) results.textContent = "";
                return;
            }

            const reports = await window.searchReportsFromBackend?.(keyword) || [];

            if (results) {
                results.replaceChildren();

                reports.forEach(report => {
                    const item = document.createElement("p");
                    item.textContent =
                        `${report.name} — ${report.location} — ${report.type}`;
                    results.appendChild(item);
                });
            }
        });
    }

    if (statusFilter) {
        statusFilter.addEventListener("change", async () => {
            const reports = await window.searchReportsFromBackend?.("") || [];
            const filtered = statusFilter.value
                ? reports.filter(r => (r.status || "Open") === statusFilter.value)
                : reports;

            if (results) {
                results.textContent = `${filtered.length} matching reports`;
            }
        });
    }
});
