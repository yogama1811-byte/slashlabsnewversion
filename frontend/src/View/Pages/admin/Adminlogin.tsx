import React, { useState } from 'react';
import type { FormEvent, ChangeEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaEnvelope, FaLock, FaCrown, FaArrowLeft } from 'react-icons/fa';
import api from '../../../services/api';
import '../../Style/Adminlogin.css';

const AdminLogin: React.FC = () => {
    const [email, setEmail] = useState<string>('');
    const [password, setPassword] = useState<string>('');
    const [error, setError] = useState<string>('');
    const [loading, setLoading] = useState<boolean>(false);
    const navigate = useNavigate();

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        
        try {
            // Check if your api.adminLogin returns a specific type
            const result: any = await (api as any).adminLogin(email, password);
            
            if (result.success) {
                navigate('/admin/dashboard');
            } else {
                setError('Login failed. Please check your credentials.');
            }
        } catch (err: any) {
            console.error('Login error details:', err.response?.data);
            setError(err.response?.data?.error || 'Invalid email or password');
        } finally {
            setLoading(false);
        }
    };

    const goToHome = (): void => {
        navigate('/');
    };

    return (
        <div className="admin-login">
            <div className="login-card">
                <button type="button" className="back-home-btn" onClick={goToHome}>
                    <FaArrowLeft /> Back to Home
                </button>
                <div className="login-header">
                    <FaCrown className="login-icon" />
                    <h1>Login</h1>
                    <p>Enter your credentials to continue</p>
                </div>
                <form onSubmit={handleSubmit}>
                    <div className="input-group">
                        <FaEnvelope />
                        <input
                            type="email"
                            placeholder="admin@slashlabs.com"
                            value={email}
                            onChange={(e: ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
                            required
                        />
                    </div>
                    <div className="input-group">
                        <FaLock />
                        <input
                            type="password"
                            placeholder="Password"
                            value={password}
                            onChange={(e: ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)}
                            required
                        />
                    </div>
                    {error && <div className="error-msg">{error}</div>}
                    <button type="submit" disabled={loading}>
                        {loading ? 'Logging in...' : 'Login'}
                    </button>
                </form>
                <div className="login-footer">
                    <small>Demo Credentials: admin@slashlabs.com / admin123</small>
                </div>
            </div>
        </div>
    );
};

export default AdminLogin;