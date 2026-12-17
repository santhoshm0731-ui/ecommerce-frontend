function VariantSelector({
    variants,
    selectedColor,
    selectedSize,
    onColorChange,
    onSizeChange
}) {
    const colors = [
        ...new Set(variants.map(variant => variant.color))
    ];

    const sizes = [
        ...new Set(
            variants
                .filter(variant => variant.color === selectedColor)
                .map(variant => variant.size)
        )
    ];

    return (
        <div className="variant-selector">

            <section className="variant-section">
                <h4>
                    Color: <span>{selectedColor}</span>
                </h4>

                <div className="variant-options">
                    {colors.map(color => (
                        <button
                            key={color}
                            className={
                                selectedColor === color ? "selected" : ""
                            }
                            onClick={() => onColorChange(color)}
                        >
                            {color}
                        </button>
                    ))}
                </div>
            </section>

            <section className="variant-section">
                <h4>Select Size</h4>

                <div className="variant-options">
                    {sizes.map(size => {
                        const variant = variants.find(
                            item =>
                                item.color === selectedColor &&
                                item.size === size
                        );

                        return (
                            <button
                                key={size}
                                disabled={!variant || variant.stock <= 0}
                                className={
                                    selectedSize === size ? "selected" : ""
                                }
                                onClick={() => onSizeChange(size)}
                            >
                                {size}
                            </button>
                        );
                    })}
                </div>
            </section>

        </div>
    );
}

export default VariantSelector;