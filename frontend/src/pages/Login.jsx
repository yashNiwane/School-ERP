import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Mail, Lock, GraduationCap } from 'lucide-react';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import './Login.css';

export const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    
    try {
      await login(email, password);
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-backdrop"></div>
      
      <div className="login-card animate-fade-in">
        <div className="login-header">
          <div className="login-logo-circle">
            <GraduationCap size={32} className="login-logo-icon" />
          </div>
          <h1>Welcome Back</h1>
          <p>Sign in to the School ERP platform to continue.</p>
        </div>

        {error && <div className="login-error-alert">{error}</div>}

        <form onSubmit={handleSubmit} className="login-form">
          <Input 
            icon={Mail}
            type="email"
            placeholder="Work Email"
            label="Email Address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <Input 
            icon={Lock}
            type="password"
            placeholder="Password"
            label="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          
          <div className="login-actions">
            <label className="login-remember">
              <input type="checkbox" /> Remember me
            </label>
            <a href="#" className="login-forgot">Forgot Password?</a>
          </div>

          <Button type="submit" fullWidth size="lg" isLoading={loading}>
            Sign In
          </Button>
        </form>

        <div className="login-footer">
          <p>Don't have an account? Contact your Company Administrator.</p>
        </div>
      </div>
    </div>
  );
};
