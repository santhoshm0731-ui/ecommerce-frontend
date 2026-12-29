
import { useEffect } from "react";

const StructuredData = ({ data }) => {
  useEffect(() => {
    if (!data) return;

    const script = document.createElement("script");

    script.type = "application/ld+json";
    script.textContent = JSON.stringify(data);

    document.head.appendChild(script);

    return () => {
      script.remove();
    };
  }, [data]);

  return null;
};

export default StructuredData;
