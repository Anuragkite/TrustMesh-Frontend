import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../../store/useAuthStore';

export default function FreelancerRoute({ children }) {
    const token = useAuthStore((s) => s.token);
    const role = useAuthStore((s) => s.role);

    const location = useLocation();

    // Prevent unauthenticated access
    if (!token) {
        return (
            <Navigate
                to="/auth"
                replace
                state={{
                    from: location.pathname + location.search,
                    mode: 'REGISTER_FREELANCER',
                    role: 'FREELANCER',
                }}
            />
        );
    }

    // Prevent client access
    if (role !== 'FREELANCER') {
        return <Navigate to="/dashboard" replace />;
    }

    // Allow authenticated freelancers
    return children;
}