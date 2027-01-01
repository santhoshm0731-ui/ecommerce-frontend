import { useState, useEffect } from "react";
import { Plus } from "lucide-react";
import {
    getAddresses,
    deleteAddress,
    setDefaultAddress
} from "../api/addressApi";
import AddressCard from "./AddressCard";
import AddressForm from "./AddressForm";
import LoadError from "../../../components/LoadError";

function AddressList() {
    const [addresses, setAddresses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [showForm, setShowForm] = useState(false);
    const [editingAddress, setEditingAddress] = useState(null);
    const [processingId, setProcessingId] = useState(null);

    const [loadError, setLoadError] = useState(null);
    const [attempt, setAttempt] = useState(0);

    async function reloadAddresses() {
    const data = await getAddresses();
    setAddresses(data);
}

async function handleDeleteAddress(addressId) {
    const confirmed = window.confirm(
        "Are you sure you want to delete this address?"
    );

    if (!confirmed) return;

    setProcessingId(addressId);
    setError("");

    try {
        await deleteAddress(addressId);
        await reloadAddresses();
    } catch {
        setError("Unable to delete or reload addresses.");
    } finally {
        setProcessingId(null);
    }
}

async function handleSetDefault(addressId) {
    setProcessingId(addressId);
    setError("");

    try {
        await setDefaultAddress(addressId);
        await reloadAddresses();
    } catch {
        setError("Unable to update or reload addresses.");
    } finally {
        setProcessingId(null);
    }
}

    useEffect(() => {
        let ignore = false;

        async function fetchAddresses() {
            try {
                setLoading(true);
                setError("");
                setLoadError(null);
                const data = await getAddresses();
                if (!ignore) {
                    setAddresses(data);
                }
            } catch (err) {
                if (!ignore) {
                    setLoadError(err);
                }
            } finally {
                if (!ignore) {
                    setLoading(false);
                }
            }
        }

        fetchAddresses();

        return () => {
            ignore = true;
        };
    }, [attempt]);

    function handleSaved() {
        setShowForm(false);
        setEditingAddress(null);
        setAttempt(value => value + 1);
    }

   

    function handleCancel() {
        setEditingAddress(null);
        setShowForm(false);
    }

    function handleAddAddress() {
        if (editingAddress) {
            setEditingAddress(null);
            setShowForm(true);
            return;
        }

        setEditingAddress(null);
        setShowForm(current => !current);
    }
     function handleEditAddress(address) {
        setEditingAddress(address);
        setShowForm(true);
    }

    return (
        <section>
            <div className="address-list-header">
                <h2>My addresses</h2>

                <button
                    className="button profile-edit"
                    type="button"
                    onClick={handleAddAddress}
                >
                    <Plus size={16} />
                    {showForm && !editingAddress ? "Cancel" : "Add address"}
                </button>
            </div>

            {showForm && (
                <AddressForm
                    key={editingAddress?.id ?? "new-address"}
                    address={editingAddress}
                    onCancel={handleCancel}
                    onSaved={handleSaved}
                />
            )}

            {loading ? (
                <p>Loading addresses...</p>
            ) : loadError ? (
                <LoadError compact error={loadError} title="We couldn’t load your addresses"
                    onRetry={() => setAttempt(value => value + 1)} />
            ) : error ? (
                <p className="profile-error">{error}</p>
            ) : addresses.length === 0 ? (
                <div className="address-empty">
                    <h3>No saved addresses</h3>
                    <p>Add an address for faster checkout.</p>
                </div>
            ) : (
                <div className="address-grid">
                    {addresses.map(address => (
                        <AddressCard
    key={address.id}
    address={address}
    onEdit={handleEditAddress}
    onDelete={handleDeleteAddress}
    onSetDefault={handleSetDefault}
    processing={processingId === address.id}
    disabled={processingId !== null || showForm}
/>
                    ))}
                </div>
            )}
        </section>
    );
}

export default AddressList;
