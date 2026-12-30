import api from "../../../shared/api/axiosClient";
import { getSubcategories } from "./subcategoryApi";
import { matchesVariant, parseSearch } from "../productSearch";

async function fetchPage(params, signal) {
    const response = await api.get("/api/products/", { params, signal });
    return response.data;
}

export async function getProducts({ page = 1, search, page_size = 10, ...filters }, signal) {
    if (!search) return fetchPage({ page, page_size, ...filters }, signal);

    const styles = await getSubcategories().catch(() => []);
    const { filters: inferred, shades } = parseSearch(search, styles);
    for (const key of ["category", "subcategory_name"]) {
        if (filters[key] && inferred[key] && filters[key] !== inferred[key]) {
            return { results: [], previous: false, next: false };
        }
    }
    const params = { ...filters, ...inferred };
    if (!shades.length) return fetchPage({ page, page_size, ...params }, signal);

    // The server's color filter is exact. Search "blue" across shades such
    // as "Sky Blue" and "Navy Blue" before paginating the matching products.
    const start = (page - 1) * page_size;
    const end = start + page_size;
    const matches = [];
    for (let batch = 1; matches.length <= end; batch++) {
        const data = await fetchPage({ ...params, page: batch, page_size: 50 }, signal);
        for (const product of data.results) {
            if (!product.is_active) continue;
            const variants = product.variants.filter(v => matchesVariant(v, params, shades));
            if (!variants.length) continue;
            const match = variants.find(v => v.stock > 0) ?? variants[0];
            matches.push({ ...product, variants, matchingColor: match.color });
        }
        if (!data.next || !data.results.length) break;
    }
    return { results: matches.slice(start, end), previous: start > 0, next: matches.length > end };
}

export async function getProductById(id) {
    const response = await api.get(`/api/products/${id}/`);
    return response.data;
}
