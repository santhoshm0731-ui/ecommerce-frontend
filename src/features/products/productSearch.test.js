import { test } from "node:test";
import assert from "node:assert/strict";
import { matchesVariant, parseSearch, productImage, productPath } from "./productSearch.js";

const styles = ["Shirts", "T-Shirts", "Dresses", "Jeans"].map(name => ({
    name, is_active: true
}));

test("category words match the intended collection and preserve other keywords", () => {
    assert.deepEqual(parseSearch("men", styles).filters, { category: "2" });
    assert.deepEqual(parseSearch(" Women's satin dress ", styles).filters, {
        category: "4", subcategory_name: "Dresses", search: "satin"
    });
    assert.deepEqual(parseSearch("linen shirts for men", styles).filters, {
        category: "2", subcategory_name: "Shirts", search: "linen"
    });
    assert.deepEqual(parseSearch("garment", styles).filters, { search: "garment" });
});

test("style names accept singular, plural and spaced T-shirt spellings", () => {
    for (const term of ["kids T-SHIRTS", "kid’s t shirt", "kids tshirt"]) {
        assert.deepEqual(parseSearch(term, styles).filters, {
            category: "3", subcategory_name: "T-Shirts"
        });
    }
    assert.equal(parseSearch("jean", styles).filters.subcategory_name, "Jeans");
    assert.equal(parseSearch("shirt", []).filters.search, "shirt");
});

test("a color and the selected filters must match the same active variant", () => {
    const { filters, shades } = parseSearch("blue shirt", styles);
    assert.deepEqual(filters, { subcategory_name: "Shirts" });
    const blue = { is_active: true, color: "Sky Blue", size: "S", price: "799", stock: 1 };
    assert.ok(matchesVariant(blue, { size: "s", in_stock: "true" }, shades));
    assert.ok(matchesVariant({ ...blue, color: "Navy Blue" }, {}, shades));
    assert.ok(!matchesVariant({ ...blue, color: "Black" }, {}, shades));
    assert.ok(!matchesVariant({ ...blue, is_active: false }, {}, shades));
    assert.ok(!matchesVariant(blue, { size: "M" }, shades));
    assert.ok(!matchesVariant(blue, { max_price: "699" }, shades));
    assert.ok(!matchesVariant(blue, {}, parseSearch("light blue", styles).shades));
});

test("thumbnails and detail links keep the matching shade", () => {
    const primary = { alt_text: "Black", is_primary: true };
    const blue = { alt_text: "sky blue" };
    const product = { id: 15, images: [primary, blue] };
    assert.equal(productImage(product), primary);
    assert.equal(productPath(product), "/products/15");
    const match = { ...product, matchingColor: "Sky Blue" };
    assert.equal(productImage(match), blue);
    assert.equal(productPath(match), "/products/15?color=Sky%20Blue");
});
