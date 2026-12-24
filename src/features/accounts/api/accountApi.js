import api from "../../../shared/api/axiosClient";

export async function updateProfile(profileData) {
    const response = await api.patch(
        "/api/auth/me/",
        profileData
    );

    return response.data;
}