import api from "../../../shared/api/axiosClient";
export async function getAddresses() {
    const response = await api.get("/api/auth/addresses/");
    const data = response.data;

    if (Array.isArray(data)) {
        return data;
    }

    if (Array.isArray(data?.address)) {
        return data.address;
    }

    if (Array.isArray(data?.results)) {
        return data.results;
    }

    return [];
}

export async function createAddress(addressData) {
    const response = await api.post(
        "/api/auth/addresses/",
        addressData
    );

    return response.data;
}

export async function updateAddress(addressId, addressData) {
    const response = await api.patch(
        `/api/auth/addresses/${addressId}/`,
        addressData
    );

    return response.data;
}

export async function deleteAddress(addressId) {
    const response = await api.delete(
        `/api/auth/addresses/${addressId}/`
    );

    return response.data;
}

export async function setDefaultAddress(addressId) {
    return updateAddress(addressId, {
        is_default: true
    });
}