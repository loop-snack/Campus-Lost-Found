function validateReport(data) {
    const required = ["name", "type", "category", "location", "description"];

    for (const field of required) {
        if (!String(data[field] || "").trim()) {
            return `${field} is required`;
        }
    }

    if (!["Lost", "Found"].includes(data.type)) {
        return "Type must be Lost or Found";
    }

    if (String(data.name).length > 100) {
        return "Item name is too long";
    }

    if (String(data.description).length > 1000) {
        return "Description is too long";
    }

    return null;
}

if (typeof module !== "undefined") {
    module.exports = { validateReport };
}
