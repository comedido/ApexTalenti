import { config } from "../config.js";
function getEndpoint() {
    if (!config.nocodbToken) {
        throw new Error("NOCODB_TOKEN is not configured.");
    }
    if (!config.nocodbTablePath) {
        throw new Error("NOCODB_TABLE_PATH is not configured.");
    }
    return `${config.nocodbBaseUrl}${config.nocodbTablePath}`;
}
export async function createNocoRecord(record) {
    const endpoint = getEndpoint();
    console.log("NocoDB endpoint:", endpoint);
    console.log("NocoDB payload:", JSON.stringify(record, null, 2));
    const response = await fetch(endpoint, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "xc-token": config.nocodbToken,
        },
        body: JSON.stringify(record),
    });
    const responseText = await response.text();
    console.log("NocoDB response status:", response.status);
    console.log("NocoDB response body:", responseText);
    if (!response.ok) {
        throw new Error(`NocoDB create record failed: ${response.status} ${responseText}`);
    }
    try {
        return JSON.parse(responseText);
    }
    catch {
        return responseText;
    }
}
export async function getApplicationById(applicationId) {
    const endpoint = new URL(getEndpoint());
    endpoint.searchParams.set("where", `(applicationId,eq,${applicationId})`);
    endpoint.searchParams.set("limit", "1");
    console.log("NocoDB lookup endpoint:", endpoint.toString());
    const response = await fetch(endpoint.toString(), {
        method: "GET",
        headers: {
            "Content-Type": "application/json",
            "xc-token": config.nocodbToken,
        },
    });
    const responseText = await response.text();
    console.log("NocoDB lookup status:", response.status);
    console.log("NocoDB lookup body:", responseText);
    if (!response.ok) {
        throw new Error(`NocoDB get application failed: ${response.status} ${responseText}`);
    }
    const parsed = JSON.parse(responseText);
    if (Array.isArray(parsed)) {
        return parsed[0] ?? null;
    }
    return parsed.list?.[0] ?? null;
}
