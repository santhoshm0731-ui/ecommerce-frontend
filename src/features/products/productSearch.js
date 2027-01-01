const categories = new Map([
    ["men", "2"], ["mens", "2"], ["man", "2"],
    ["women", "4"], ["womens", "4"], ["woman", "4"], ["ladies", "4"],
    ["kids", "3"], ["kid", "3"], ["children", "3"]
]);

const colors = new Set([
    "black", "white", "grey", "blue", "navy", "pink", "beige", "cream", "brown",
    "maroon", "lavender", "green", "yellow", "teal", "mustard", "indigo", "ivory",
    "burgundy", "champagne", "red", "olive", "charcoal", "emerald", "orange", "purple"
]);
const shadePrefixes = new Set(["light", "dark", "sky", "sage", "mid", "blush", "ice", "sand", "washed"]);

function words(text) {
    return text.toLowerCase()
        .replace(/[’']/g, "")
        .replace(/\bt[\s-]*shirts?\b/g, "tshirt")
        .replace(/\bgray\b/g, "grey")
        .split(/\s+/)
        .filter(Boolean);
}

function singular(word) {
    if (word.endsWith("sses")) return word.slice(0, -2);
    return word.endsWith("s") && !word.endsWith("ss") ? word.slice(0, -1) : word;
}

// The API's free-text search only covers names and descriptions. Match whole
// category and style words separately so "men" can't match "women".
export function parseSearch(text, styles) {
    const filters = {};
    const terms = [];
    const shades = [];
    const styleNames = new Map(styles.filter(style => style.is_active)
        .map(style => [singular(words(style.name).join(" ")), style.name]));

    for (const word of words(text)) {
        const style = styleNames.get(singular(word));
        if (categories.has(word) && !filters.category) {
            if (terms.at(-1) === "for") terms.pop();
            filters.category = categories.get(word);
        } else if (style && !filters.subcategory_name) {
            filters.subcategory_name = style;
        } else if (colors.has(word)) {
            if (shadePrefixes.has(terms.at(-1))) {
                shades.push(terms.pop());
            }
            shades.push(word);
        } else {
            terms.push(word);
        }
    }

    if (terms.length) filters.search = terms.join(" ");
    return { filters, shades };
}

export function matchesVariant(variant, filters, shades = []) {
    if (!variant.is_active) return false;
    const color = variant.color.toLowerCase();
    const price = Number(variant.price);
    return (!filters.min_price || price >= Number(filters.min_price))
        && (!filters.max_price || price <= Number(filters.max_price))
        && (!filters.size || variant.size.toLowerCase() === filters.size.toLowerCase())
        && (!filters.color || color === filters.color.toLowerCase())
        && (filters.in_stock !== "true" || variant.stock > 0)
        && shades.every(shade => words(color).includes(shade));
}

export function productPath(product) {
    const path = `/products/${product.id}`;
    return product.matchingColor ? `${path}?color=${encodeURIComponent(product.matchingColor)}` : path;
}

function colorKey(value) {
    return (value ?? "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}

export function galleryImages(product, color) {
    const selected = colorKey(color);
    let images = product.images;
    if (selected) {
        // Image descriptions start with the shade, e.g. "Sky Blue - back view".
        // Prefer the longest name so "Blue Grey" doesn't end up under "Blue".
        const colors = [...new Set([selected, ...(product.variants ?? []).map(v => colorKey(v.color))])]
            .filter(Boolean)
            .sort((a, b) => b.length - a.length);
        const matches = [];
        const untagged = [];
        for (const image of images) {
            const label = colorKey(image.alt_text);
            const shade = colors.find(name => label === name || label.startsWith(name + " "));
            if (shade === selected) matches.push(image);
            else if (!shade) untagged.push(image);
        }
        images = matches.length ? matches : untagged;
    }

    const primary = images.find(image => image.is_primary);
    return primary ? [primary, ...images.filter(image => image !== primary)] : images;
}

export function productImage(product, color = product.matchingColor) {
    return galleryImages(product, color)[0];
}
