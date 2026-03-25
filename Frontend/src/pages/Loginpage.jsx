import React, { useState } from 'react';
import { useAuth } from '../StoreValues/useAuth.Store';
import { MessageSquare, Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useNavigate, Link } from 'react-router-dom';
import AuthImagePattern from '../components/AuthImagePattern';
import { motion } from 'framer-motion';
import { GoogleLogin } from '@react-oauth/google';

const StepIndicator = ({ step }) => (
  <div className="flex items-center justify-center gap-2 mb-6">
    {[1, 2, 3].map((s, i) => (
      <React.Fragment key={s}>
        <div className={`step-dot ${step > s ? 'completed' : step === s ? 'active' : 'inactive'}`}>
          {step > s ? '✓' : s}
        </div>
        {i < 2 && <div className={`step-line ${step > s ? 'active' : ''}`} />}
      </React.Fragment>
    ))}
  </div>
);

const Loginpage = () => {
  const { sendOtp, verifyOtp, login, googleAuth } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({ email: "", password: "", otp: "" });

  const validateEmail = () => {
    if (!formData.email.trim()) { toast.error("Email is required"); return false; }
    if (!/\S+@\S+\.\S+/.test(formData.email)) { toast.error("Invalid email format"); return false; }
    return true;
  };
  const validateOtp = () => {
    if (!formData.otp.trim()) { toast.error("OTP is required"); return false; }
    return true;
  };
  const validatePassword = () => {
    if (!formData.password.trim()) { toast.error("Password is required"); return false; }
    if (formData.password.length < 6) { toast.error("Password must be at least 6 characters"); return false; }
    return true;
  };

  const handleSendOtp = async (e) => {
    e.preventDefault();
    if (!validateEmail()) return;
    setLoading(true);
    try { const success = await sendOtp(formData.email); if (success) setStep(2); }
    catch (error) { console.log(error); }
    setLoading(false);
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (!validateOtp()) return;
    setLoading(true);
    try { const isValid = await verifyOtp(formData.email, formData.otp); if (isValid) setStep(3); else toast.error("Invalid OTP"); }
    catch (error) { console.log(error); }
    setLoading(false);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!validatePassword()) return;
    setLoading(true);
    try { await login(formData.email, formData.password); navigate('/'); }
    catch (error) { console.log(error); }
    setLoading(false);
  };

  return (
    <div className='min-h-screen grid lg:grid-cols-2'>
      <AuthImagePattern title="Welcome back" subtitle="Securely login to your account with OTP verification" />

      <div className="flex flex-col justify-center items-center p-6 sm:p-12 bg-dark-950">
        <motion.div
          className="w-full max-w-md space-y-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          {/* Header */}
          <div className="text-center mb-8">
            <div className="flex flex-col items-center gap-2">
              <div className="w-14 h-14 rounded-2xl flex items-center justify-center gradient-bg shadow-lg shadow-accent-purple/25">
                <MessageSquare className="w-7 h-7 text-white" />
              </div>
              <h1 className="text-3xl font-bold mt-3 gradient-text">Login</h1>
              <p className="text-text-secondary text-sm">Secure access to your account</p>
            </div>
          </div>

          <StepIndicator step={step} />

          {/* Step 1 */}
          {step === 1 && (
            <motion.form key="step1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} onSubmit={handleSendOtp} className="space-y-5">
              <div>
                <label className="text-sm text-text-secondary font-medium mb-1.5 block">Email</label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted w-4 h-4" />
                  <input type="email" className="input-field pl-10" placeholder="johndoe@gmail.com"
                         value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} />
                </div>
              </div>
              <button type="submit" className="btn-primary w-full py-3">{loading ? "Sending OTP..." : "Send OTP"}</button>

              <div className="relative my-6">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-border-subtle"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-2 bg-dark-950 text-text-muted">Or continue with</span>
                </div>
              </div>

              <div className="flex justify-center w-full overflow-hidden rounded-xl border border-border-subtle hover:border-accent-purple transition-colors">
                <GoogleLogin
                  onSuccess={async (credentialResponse) => {
                    setLoading(true);
                    const success = await googleAuth(credentialResponse.credential);
                    if (success) navigate('/');
                    setLoading(false);
                  }}
                  onError={() => {
                    toast.error('Google Sign In Failed');
                  }}
                  theme="filled_black"
                  shape="rectangular"
                  size="large"
                  text="continue_with"
                  width="100%"
                />
              </div>
            </motion.form>
          )}

          {/* Step 2 */}
          {step === 2 && (
            <motion.form key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} onSubmit={handleVerifyOtp} className="space-y-5">
              <div>
                <label className="text-sm text-text-secondary font-medium mb-1.5 block">OTP</label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted w-4 h-4" />
                  <input type="text" className="input-field pl-10" placeholder="Enter OTP"
                         value={formData.otp} onChange={(e) => setFormData({ ...formData, otp: e.target.value })} />
                </div>
              </div>
              <button type="submit" className="btn-primary w-full py-3">{loading ? "Verifying OTP..." : "Verify OTP"}</button>
            </motion.form>
          )}

          {/* Step 3 */}
          {step === 3 && (
            <motion.form key="step3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} onSubmit={handleLogin} className="space-y-5">
              <div>
                <label className="text-sm text-text-secondary font-medium mb-1.5 block">Email</label>
                <input type="email" className="input-field opacity-60" value={formData.email} disabled />
              </div>
              <div>
                <label className="text-sm text-text-secondary font-medium mb-1.5 block">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted w-4 h-4" />
                  <input type={showPassword ? "text" : "password"} className="input-field pl-10 pr-10" placeholder="*******"
                         value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })} />
                  <button type="button" className="absolute right-3.5 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-primary transition-colors"
                          onClick={() => setShowPassword(!showPassword)}>
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <button type="submit" className="btn-primary w-full py-3">{loading ? "Logging in..." : "Login"}</button>
            </motion.form>
          )}

          {/* Footer */}
          <div className="text-center flex flex-row justify-between gap-2 items-center mt-4">
            <Link to="/signup" className="text-accent-purple hover:text-accent-blue text-sm font-medium transition-colors">Create a new account?</Link>
            <Link to="/forgot-password" className="text-accent-purple hover:text-accent-blue text-sm font-medium transition-colors">Forgot Password?</Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Loginpage;
