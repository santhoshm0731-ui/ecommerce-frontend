
const SITE_URL = "https://vasthraa.amplify.app";

export const createProductSchema = ({
    id,
    name,
    description,
    images = [],
    variants = [],
}) => {
    const url = `${SITE_URL}/products/${id}`;

    const activeVariants = variants.filter(
        variant =>
            variant.is_active &&
            variant.price != null &&
            String(variant.price).trim() !== "" &&
            Number.isFinite(Number(variant.price)) &&
            Number(variant.price) >= 0
    );

    if (!activeVariants.length) {
        return null;
    }

    const availableVariants = activeVariants.filter(
        variant => Number(variant.stock) > 0
    );

    const offerVariants = availableVariants.length
        ? availableVariants
        : activeVariants;

    const prices = offerVariants.map(
        variant => Number(variant.price)
    );

    const lowPrice = Math.min(...prices);
    const highPrice = Math.max(...prices);

    return {
        "@context": "https://schema.org",
        "@type": "Product",

        "@id": `${url}#product`,

        name,

        description:
            description ||
            `Shop ${name} online at VASTHRAA.`,

        image: images.filter(Boolean),

        url,

        offers: {
            "@type": "AggregateOffer",

            url,

            priceCurrency: "INR",

            lowPrice: lowPrice.toFixed(2),

            highPrice: highPrice.toFixed(2),

            offerCount: offerVariants.length,

            availability: availableVariants.length
                ? "https://schema.org/InStock"
                : "https://schema.org/OutOfStock",

            seller: {
                "@type": "Organization",
                name: "VASTHRAA",
            },
        },
    };
};
