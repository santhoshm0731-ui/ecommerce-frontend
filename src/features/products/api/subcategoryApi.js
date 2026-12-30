import api from "../../../shared/api/axiosClient";

let request;
let expiresAt = 0;

// Share the style list between the filter bar and successive search queries.
export function getSubcategories() {
    if (!request || Date.now() >= expiresAt) {
        expiresAt = Date.now() + 60_000;
        request = api.get("/api/products/subcategories/")
            .then(({ data }) => {
                if (!Array.isArray(data)) throw new Error("Unexpected subcategory response.");
                return data;
            })
            .catch(error => {
                request = null;
                throw error;
            });
    }
    return request;
}
