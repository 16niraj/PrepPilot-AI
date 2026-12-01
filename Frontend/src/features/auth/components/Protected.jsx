import React from 'react'
import { Navigate } from 'react-router'
import { useAuth } from '../hooks/useAuth'
import LoadingScreen from '../../../components/LoadingScreen'

const Protected = ({ children }) => {
    const { loading, user } = useAuth()

    if (loading) {
        return (
            <LoadingScreen
                title="Loading your workspace..."
                subtitle="Verifying your session and fetching your interview plans."
            />
        )
    }

    if (!user) {
        return <Navigate to="/login" />
    }

    return children
}

export default Protected
