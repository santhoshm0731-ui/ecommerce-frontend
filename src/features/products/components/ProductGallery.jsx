import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

function ProductGallery({ images, productName }) {
    const track = useRef(null);
    const thumbnails = useRef(null);
    const [current, setCurrent] = useState(0);
    const multiple = images.length > 1;

    useEffect(() => {
        const strip = thumbnails.current;
        if (!strip) return;
        const thumb = strip.children[current];
        strip.scrollTo({
            left: thumb.offsetLeft - (strip.clientWidth - thumb.offsetWidth) / 2,
            top: thumb.offsetTop - (strip.clientHeight - thumb.offsetHeight) / 2
        });
    }, [current]);

    function showImage(index) {
        const next = (index + images.length) % images.length;
        track.current.scrollTo({ left: next * track.current.clientWidth });
    }

    function handleScroll(event) {
        const { scrollLeft, clientWidth } = event.currentTarget;
        if (!clientWidth) return;
        const index = Math.round(scrollLeft / clientWidth);
        setCurrent(Math.max(0, Math.min(index, images.length - 1)));
    }

    function handleKeyDown(event) {
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
        event.preventDefault();
        showImage(current + (event.key === "ArrowRight" ? 1 : -1));
    }

    if (!images.length) {
        return (
            <div className="gallery-placeholder">
                No image available
            </div>
        );
    }

    return (
        <div className="product-gallery" role="group" aria-label={`${productName} photos`}
            onKeyDown={multiple ? handleKeyDown : undefined}>
            {multiple && (
                <div className="gallery-thumbnails" ref={thumbnails}>
                    {images.map((image, index) => (
                        <button
                            key={image.id}
                            type="button"
                            className={`gallery-thumbnail ${current === index ? "active" : ""}`}
                            onClick={() => showImage(index)}
                            aria-label={`View photo ${index + 1} of ${images.length}, ${image.alt_text || productName}`}
                            aria-pressed={current === index}
                        >
                            <img src={image.image} alt="" />
                        </button>
                    ))}
                </div>
            )}

            <div className="gallery-main">
                <div className="gallery-track" ref={track} onScroll={handleScroll}
                    tabIndex={multiple ? 0 : undefined}>
                    {images.map((image, index) => (
                        <img
                            key={image.id}
                            src={image.image}
                            alt={[productName, image.alt_text].filter(Boolean).join(" - ")}
                            aria-hidden={index !== current}
                            draggable={false}
                        />
                    ))}
                </div>
                {multiple && (
                    <>
                        <button type="button" className="gallery-arrow gallery-prev"
                            aria-label="Previous photo" onClick={() => showImage(current - 1)}>
                            <ChevronLeft size={22} aria-hidden="true" />
                        </button>
                        <button type="button" className="gallery-arrow gallery-next"
                            aria-label="Next photo" onClick={() => showImage(current + 1)}>
                            <ChevronRight size={22} aria-hidden="true" />
                        </button>
                        <span className="gallery-count" aria-live="polite" aria-atomic="true">
                            {current + 1} / {images.length}
                        </span>
                    </>
                )}
            </div>
        </div>
    );
}

export default ProductGallery;
