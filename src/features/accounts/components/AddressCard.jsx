function AddressCard({
    address,
    onEdit,
    onDelete,
    onSetDefault,
    processing,
    disabled
}) {
    return (
        <article className="address-card">

            <div className="address-card-header">
                <span className="address-type">
                    {address.type}
                </span>

                {address.is_default && (
                    <span className="address-default">
                        Default
                    </span>
                )}
            </div>

            <div className="address-details">
                <p>
                    {address.home_no}, {address.building_name}
                </p>

                <p>{address.street}</p>

                {address.nearby_landmark && (
                    <p>Near {address.nearby_landmark}</p>
                )}

                <p>
                    {address.city}, {address.state} - {address.zip_code}
                </p>

                <p>{address.country}</p>
            </div>

            <div className="address-actions">
    <button
        type="button"
        disabled={disabled}
        onClick={() => onEdit(address)}
    >
        EDIT
    </button>

    <button
        type="button"
        className="address-delete"
        disabled={disabled}
        onClick={() => onDelete(address.id)}
    >
        DELETE
    </button>

    {!address.is_default && (
        <button
            type="button"
            className="address-set-default"
            disabled={disabled}
            onClick={() => onSetDefault(address.id)}
        >
            SET AS DEFAULT
        </button>
    )}

    {processing && <span>Processing...</span>}
</div>

        </article>
    );
}

export default AddressCard;