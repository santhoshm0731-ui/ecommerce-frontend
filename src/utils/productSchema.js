
const SITE_URL = "https://vasthraa.amplify.app";

export const createProductSchema = ({
  id,
  name,
  description,
  images,
  price,
  inStock,
}) => {
  const url = `${SITE_URL}/products/${id}`;

  const schema = {
    "@context": "https://schema.org",
    "@type": "Product",

    name,
    description,
    image: images,
    url,

    offers: {
      "@type": "Offer",
      url,
      priceCurrency: "INR",
      price: String(price),

      availability: inStock
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",

      seller: {
        "@type": "Organization",
        name: "VASTHRAA",
      },
    },
  };

  return schema;
};
