document.addEventListener("DOMContentLoaded", () => {
    const statusFilter = document.getElementById("reportStatusFilter");
    const results = document.getElementById("backendSearchResults");

    if (!statusFilter) return;

    statusFilter.addEventListener("change", async () => {
        const reports = await window.loadFilteredReports?.(
            statusFilter.value
        ) || [];

        if (results) {
            results.replaceChildren();

            reports.forEach(report => {
                const item = document.createElement("p");
                item.textContent =
                    `${report.name} — ${report.type} — ${report.status || "Open"}`;
                results.appendChild(item);
            });
        }
    });
});
