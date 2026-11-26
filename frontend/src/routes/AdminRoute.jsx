
import React, { useContext, useEffect, useState } from "react";
import { Navigate } from "react-router";
import { AuthContext } from "../context/AuthProvider";
import api from "../services/api";

const AdminRoute = ({ children }) => {
    const { user, loading } = useContext(AuthContext);

    const [isAdmin, setIsAdmin] = useState(null);
    const [checkingRole, setCheckingRole] = useState(true);

    useEffect(() => {
        const checkAdmin = async () => {
            if (!user) {
                setIsAdmin(false);
                setCheckingRole(false);
                return;
            }

            try {
                const token = await user.getIdToken();

                const response = await api.get("/protected", {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });

                const role = response.data.user?.role;

                console.log("AdminRoute role:", role);

                setIsAdmin(role === "admin");

            } catch (error) {
                console.error("Role verification failed:", error);
                setIsAdmin(false);
            } finally {
                setCheckingRole(false);
            }
        };

        if (!loading) {
            checkAdmin();
        }
    }, [user, loading]);

    if (loading || checkingRole) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <span className="loading loading-spinner loading-lg text-[#028090]"></span>
            </div>
        );
    }

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    if (!isAdmin) {
        return <Navigate to="/" replace />;
    }

    return children;
};

export default AdminRoute;
