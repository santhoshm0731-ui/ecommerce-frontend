function ProductGallery({
    images,
    productName,
    selectedImage,
    onImageChange
}) {
    const currentImage =
        selectedImage ||
        images.find(image => image.is_primary) ||
        images[0];

    if (!currentImage) {
        return (
            <div className="gallery-placeholder">
                No Image Available
            </div>
        );
    }

    return (
        <div className="product-gallery">
            <div className="gallery-thumbnails">
                {images.map(image => (
                    <button
                        key={image.id}
                        className={`gallery-thumbnail ${
                            currentImage.id === image.id ? "active" : ""
                        }`}
                        onClick={() => onImageChange(image)}
                        aria-label={`View ${image.alt_text || productName}`}
                        aria-pressed={currentImage.id === image.id}
                    >
                        <img
                            src={image.image}
                            alt={`${productName} - ${image.alt_text}`}
                        />
                    </button>
                ))}
            </div>

            <div className="gallery-main">
                <img
                    src={currentImage.image}
                    alt={`${productName} - ${currentImage.alt_text}`}
                />
            </div>
        </div>
    );
}

export default ProductGallery;