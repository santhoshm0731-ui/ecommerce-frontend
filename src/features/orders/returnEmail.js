import { supportEmail } from "../../shared/support.js";

export function returnItemLabel(item) {
    const { size, color } = item.variant_details ?? {};
    const name = item.product_details?.name || `Item #${item.id}`;
    return [name, size, color].filter(Boolean).join(" · ");
}

export function buildReturnEmail(order, items, reason) {
    const number = String(order.order_number || order.id).replace(/[\r\n]/g, "");
    const subject = `Vasthraa return request for order #${number}`;
    const body = [
        "Hello Vasthraa,",
        "",
        `I would like to request a return for order #${number}.`,
        "",
        ...items.map(item => `- ${returnItemLabel(item)} (qty ${item.quantity})`),
        ...(!items.length ? ["Item and quantity: "] : []),
        "",
        `Reason for return: ${reason.trim()}`,
        "",
        "Please let me know how to proceed.",
        "Thank you."
    ].join("\n").replace(/\r?\n/g, "\r\n");

    return {
        subject,
        body,
        href: `mailto:${supportEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
    };
}
