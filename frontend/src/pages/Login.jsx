import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Mail, Lock, GraduationCap, ArrowLeft, ShieldCheck } from 'lucide-react';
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
      setError(err.response?.data?.message || 'Invalid email or password. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-root">
      {/* Dynamic Animated Background */}
      <div className="login-bg-shapes">
        <div className="shape shape-1"></div>
        <div className="shape shape-2"></div>
        <div className="shape shape-3"></div>
      </div>

      <div className="login-content">
        <Link to="/" className="back-home-link">
          <ArrowLeft size={18} />
          <span>Back to homepage</span>
        </Link>
        
        <div className="login-card-wrapper animate-fade-in">
          <div className="login-card-inner">
            <div className="login-header">
              <div className="login-brand">
                <div className="brand-icon">
                  <GraduationCap size={32} />
                </div>
                <div className="brand-info">
                  <h2 className="brand-name">Revere Tech</h2>
                  <span className="brand-tag">School ERP</span>
                </div>
              </div>
              <h1 className="welcome-text">Welcome Back</h1>
              <p className="welcome-subtext">Secure access to your dashboard</p>
            </div>

            {error && (
              <div className="login-alert-error">
                <ShieldCheck size={18} />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="login-main-form">
              <div className="form-group-custom">
                <Input 
                  icon={Mail}
                  type="email"
                  placeholder="Email address"
                  label="Official Email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <div className="form-group-custom">
                <Input 
                  icon={Lock}
                  type="password"
                  placeholder="Your password"
                  label="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
              
              <div className="login-extra-actions">
                <label className="checkbox-container">
                  <input type="checkbox" />
                  <span className="checkmark"></span>
                  <span className="label-text">Stay logged in</span>
                </label>
                <Link to="/forgot-password" title="Coming soon">Forgot password?</Link>
              </div>

              <Button 
                type="submit" 
                fullWidth 
                size="lg" 
                isLoading={loading}
                className="login-submit-btn"
              >
                Sign In to Account
              </Button>
            </form>

            <div className="login-footer-info">
              <p>Difficulty logging in? <a href="mailto:support@revertech.edu.in">Contact support</a></p>
              <div className="footer-copyright">
                © {new Date().getFullYear()} Revere Tech School ERP. All rights reserved.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
