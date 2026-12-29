
import { useEffect } from "react";

const SITE_URL = "https://vasthraa.amplify.app";

const SEO = ({
  title,
  description,
  path = "/",
  image,
  noIndex = false,
}) => {
  useEffect(() => {
    const previousTitle = document.title;
    const pageTitle = title
      ? `${title} | VASTHRAA`
      : "VASTHRAA | Shop Fashion & Clothing Online";

    document.title = pageTitle;

    const changes = [];

    const updateTag = (tag, attribute, key, value) => {
      let element = document.head.querySelector(
        `${tag}[${attribute}="${key}"]`
      );

      const created = !element;

      if (created) {
        element = document.createElement(tag);
        element.setAttribute(attribute, key);
        document.head.appendChild(element);
      }

      const valueAttribute =
        tag === "link" ? "href" : "content";

      const previousValue =
        element.getAttribute(valueAttribute);

      element.setAttribute(valueAttribute, value);

      changes.push(() => {
        if (created) {
          element.remove();
        } else if (previousValue === null) {
          element.removeAttribute(valueAttribute);
        } else {
          element.setAttribute(
            valueAttribute,
            previousValue
          );
        }
      });
    };

    const canonicalUrl = new URL(path, SITE_URL).href;

    updateTag(
      "meta", "name", "description", description
    );

    updateTag(
      "meta", "name", "robots",
      noIndex ? "noindex, follow" : "index, follow"
    );

    updateTag(
      "link", "rel", "canonical", canonicalUrl
    );

    updateTag(
      "meta", "property", "og:title", pageTitle
    );

    updateTag(
      "meta", "property", "og:description", description
    );

    updateTag(
      "meta", "property", "og:url", canonicalUrl
    );

    if (image) {
      updateTag(
        "meta", "property", "og:image", image
      );
    }

    return () => {
      document.title = previousTitle;
      changes.reverse().forEach((restore) => restore());
    };
  }, [title, description, path, image, noIndex]);

  return null;
};

export default SEO;
