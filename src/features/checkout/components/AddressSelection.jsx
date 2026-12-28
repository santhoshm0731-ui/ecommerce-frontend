const AddressSelection = ({
    addresses,
    selectedAddressId,
    onSelectAddress,
    onAddAddress,
    disabled = false
}) => {
    return (
        <section className="checkout-section" aria-busy={disabled}>
            <div className="checkout-section-header">
                <h2>Delivery address</h2>

                <button
                    type="button"
                    className="text-action checkout-text-btn"
                    onClick={onAddAddress}
                >
                    + Add new address
                </button>
            </div>

            {addresses.length === 0 ? (
                <div className="checkout-empty-address">
                    <p>No saved addresses found.</p>
                    <p>
                        Add a delivery address to continue
                        with your order.
                    </p>

                    <button
                        type="button"
                        className="button checkout-primary-btn"
                        onClick={onAddAddress}
                    >
                        Add address
                    </button>
                </div>
            ) : (
                <div className="checkout-address-list">
                    {addresses.map((address) => (
                        <label
                            key={address.id}
                            className={`checkout-address-card ${
                                selectedAddressId === address.id
                                    ? "selected"
                                    : ""
                            }`}
                        >
                            <input
                                type="radio"
                                name="deliveryAddress"
                                checked={
                                    selectedAddressId === address.id
                                }
                                onChange={() =>
                                    onSelectAddress(address.id)
                                }
                            />

                            <div className="checkout-address-details">
                                <h3>
                                    {address.address_type || "Address"}
                                </h3>

                                <p>
                                    {[
                                        address.home_no,
                                        address.building_name,
                                        address.street,
                                        address.nearby_landmark
                                    ]
                                        .filter(Boolean)
                                        .join(", ")}
                                </p>

                                <p>
                                    {address.city}, {address.state}
                                    {" - "}
                                    {address.zip_code}
                                </p>

                                <p>{address.country}</p>

                                {address.is_default && (
                                    <span className="checkout-default-address">
                                        Default address
                                    </span>
                                )}
                            </div>
                        </label>
                    ))}
                </div>
            )}
        </section>
    );
};

export default AddressSelection;