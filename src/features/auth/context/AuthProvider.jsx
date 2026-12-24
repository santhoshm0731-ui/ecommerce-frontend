import { useState, useEffect } from "react";
import AuthContext from "./AuthContext";

import {
    loginUser,
    getCurrentUser,
    logoutUser
} from "../api/authApi";

function AuthProvider({ children }) {

    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [sessionError, setSessionError] = useState(null);

    const isAuthenticated = Boolean(user);
    useEffect(() => {
    let ignore = false;

    async function restoreSession() {
        try {
            const userData = await getCurrentUser();

            if (!ignore) {
                setUser(userData);
            }
        } catch (error) {
            if (!ignore) {
                setUser(null);

                if (error.response?.status !== 401) {
                    setSessionError(error);
                }
            }
        } finally {
            if (!ignore) {
                setLoading(false);
            }
        }
    }

    restoreSession();

    return () => {
        ignore = true;
    };
}, []);

    async function login(credentials) {
        await loginUser(credentials);

        const userData = await getCurrentUser();

        setUser(userData);

        return userData;
    }

    async function logout() {
        await logoutUser();

        setUser(null);
    }
    async function refreshUser() {
    const userData = await getCurrentUser();
    setUser(userData);

    return userData;
}

    return (
       <AuthContext.Provider
    value={{
    user,
    loading,
    sessionError,
    isAuthenticated,
    login,
    logout,
    refreshUser
}}
>
    {children}
</AuthContext.Provider>
    );
}

export default AuthProvider;