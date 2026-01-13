import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../config/api';
import { toast } from 'react-toastify';
import LoadingSpinner from '../components/LoadingSpinner';

const Login = () => {
  const [step, setStep] = useState(1); // 1: Enter identifier, 2: Enter OTP
  const [identifier, setIdentifier] = useState('');
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [maskedEmail, setMaskedEmail] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleRequestOTP = async (e) => {
    e.preventDefault();
    
    if (!identifier) {
      toast.error('Please enter email or phone number');
      return;
    }

    setLoading(true);
    try {
      const response = await api.post('/auth/request-otp', { identifier });
      setMaskedEmail(response.data.email);
      setStep(2);
      toast.success('OTP sent successfully to your email');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    
    if (!otp || otp.length !== 6) {
      toast.error('Please enter valid 6-digit OTP');
      return;
    }

    setLoading(true);
    try {
      const response = await api.post('/auth/verify-otp', { identifier, otp });
      login(response.data.token, response.data.user);
      toast.success('Login successful');
      navigate('/dashboard');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Invalid OTP');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary via-text-link to-secondary py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div className="bg-white rounded-xl shadow-2xl p-8 border-t-4 border-primary">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="flex justify-center mb-4">
              <img 
                src="/congress-logo.png" 
                alt="Congress Logo" 
                className="h-20 w-20 object-contain"
                style={{ borderRadius: '50%' }}
              />
            </div>
            <h1 className="text-4xl font-bold text-primary">MPCC Connect</h1>
            <p className="text-xl text-text-dark mt-2 font-semibold">महाराष्ट्र प्रदेश कॉंग्रेस कमिटी</p>
            <p className="text-sm text-gray-500 mt-4">
              {step === 1 ? 'Sign in to your account' : 'Enter OTP to continue'}
            </p>
          </div>

          {/* Step 1: Enter Email/Phone */}
          {step === 1 && (
            <form onSubmit={handleRequestOTP} className="space-y-6">
              <div>
                <label htmlFor="identifier" className="form-label">
                  Email or Phone Number
                </label>
                <input
                  id="identifier"
                  type="text"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  className="form-input"
                  placeholder="Enter your email or phone number"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full btn-primary flex justify-center items-center"
              >
                {loading ? <LoadingSpinner size="sm" /> : 'Request OTP'}
              </button>
            </form>
          )}

          {/* Step 2: Enter OTP */}
          {step === 2 && (
            <form onSubmit={handleVerifyOTP} className="space-y-6">
              <div>
                <p className="text-sm text-gray-600 mb-4">
                  OTP has been sent to {maskedEmail}
                </p>
                <label htmlFor="otp" className="form-label">
                  Enter OTP
                </label>
                <input
                  id="otp"
                  type="text"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  className="form-input text-center text-2xl tracking-widest"
                  placeholder="000000"
                  maxLength="6"
                  required
                />
              </div>

              <div className="flex space-x-4">
                <button
                  type="button"
                  onClick={() => {
                    setStep(1);
                    setOtp('');
                  }}
                  className="flex-1 btn-secondary"
                >
                  Back
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 btn-primary flex justify-center items-center"
                >
                  {loading ? <LoadingSpinner size="sm" /> : 'Verify & Login'}
                </button>
              </div>

              <div className="text-center">
                <button
                  type="button"
                  onClick={handleRequestOTP}
                  className="text-sm text-text-link hover:text-primary font-medium hover:underline transition-colors"
                  disabled={loading}
                >
                  Resend OTP
                </button>
              </div>
            </form>
          )}

          {/* Sign up link */}
          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600">
              Don't have an account?{' '}
              <Link to="/signup" className="text-text-link hover:text-primary font-semibold hover:underline transition-colors">
                Sign up here
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;

