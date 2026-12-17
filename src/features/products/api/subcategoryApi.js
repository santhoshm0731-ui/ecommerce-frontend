import api from "../../../shared/api/axiosClient";

export async function getSubcategories(params) {
    const response=await api.get("api/products/subcategories/");
    return response;
    
}