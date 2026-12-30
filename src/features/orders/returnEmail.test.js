import assert from "node:assert/strict";
import { test } from "node:test";
import { supportEmail } from "../../shared/support.js";
import { buildReturnEmail } from "./returnEmail.js";

test("the return email includes selected items and safely encodes customer text", () => {
    const order = {
        order_number: "V123",
        shipping_address: "Private address",
        payment_method: "ONLINE"
    };
    const item = {
        product_details: { name: "Shirt & tie" },
        variant_details: { size: "M", color: "Sky Blue" },
        quantity: 2
    };
    const reason = "Wrong colour #2 + 50%?\nPlease advise & help.";
    const email = buildReturnEmail(order, [item], reason);
    const url = new URL(email.href);
    assert.equal(url.protocol, "mailto:");
    assert.equal(url.pathname, supportEmail);
    assert.deepEqual([...url.searchParams.keys()], ["subject", "body"]);
    assert.match(url.searchParams.get("subject"), /#V123/);
    assert.equal(url.searchParams.get("body"), email.body);
    assert.match(email.body, /Shirt & tie · M · Sky Blue \(qty 2\)/);
    assert.ok(email.body.includes(reason.replace("\n", "\r\n")));
    assert.doesNotMatch(email.body, /Private address|ONLINE/);
});

test("missing line items leave space for details in the draft", () => {
    const email = buildReturnEmail({ id: 123 }, [], "");
    assert.match(email.subject, /#123/);
    assert.match(email.body, /Item and quantity/);
    assert.doesNotMatch(email.body, /undefined|null/);
});
