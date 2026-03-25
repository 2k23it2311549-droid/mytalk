import React, { useState } from 'react';
import { useAuth } from '../StoreValues/useAuth.Store';
import { Mail, Lock, Eye, EyeOff, MessageSquare } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useNavigate, Link } from 'react-router-dom';
import AuthImagePattern from '../components/AuthImagePattern';
import { motion } from 'framer-motion';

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

const ForgotPassword = () => {
    const { sendOtp, verifyOtp, forgotPassword } = useAuth();
    const navigate = useNavigate();

    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [formData, setFormData] = useState({ email: '', otp: '', newPassword: '' });

    const validateEmail = () => {
        if (!formData.email.trim()) { toast.error("Email is required"); return false; }
        if (!/\S+@\S+\.\S+/.test(formData.email)) { toast.error("Invalid email format"); return false; }
        return true;
    };
    const validateOtp = () => { if (!formData.otp.trim()) { toast.error("OTP is required"); return false; } return true; };
    const validatePassword = () => {
        if (!formData.newPassword.trim()) { toast.error("Password is required"); return false; }
        if (formData.newPassword.length < 6) { toast.error("Password must be at least 6 characters"); return false; }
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
        catch (err) { console.log(err); }
        setLoading(false);
    };

    const handleResetPassword = async (e) => {
        e.preventDefault();
        if (!validatePassword()) return;
        setLoading(true);
        try { await forgotPassword(formData.email, formData.newPassword); navigate('/login'); }
        catch (err) { console.log(err); }
        setLoading(false);
    };

    return (
        <div className="min-h-screen grid lg:grid-cols-2">
            <AuthImagePattern title="Reset your password" subtitle="Don't worry, we'll help you recover your account securely." />

            <div className="flex flex-col justify-center items-center p-6 sm:p-12 bg-dark-950">
                <motion.div
                    className="w-full max-w-md space-y-8"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                >
                    <div className="text-center mb-8">
                        <div className="flex flex-col items-center gap-2">
                            <div className="w-14 h-14 rounded-2xl flex items-center justify-center gradient-bg shadow-lg shadow-accent-purple/25">
                                <MessageSquare className="w-7 h-7 text-white" />
                            </div>
                            <h1 className="text-3xl font-bold mt-3 gradient-text">Forgot Password</h1>
                            <p className="text-text-secondary text-sm">Reset your password in 3 simple steps</p>
                        </div>
                    </div>

                    <StepIndicator step={step} />

                    {step === 1 && (
                        <motion.form key="step1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} onSubmit={handleSendOtp} className="space-y-5">
                            <div>
                                <label className="text-sm text-text-secondary font-medium mb-1.5 block">Email</label>
                                <div className="relative">
                                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted w-4 h-4" />
                                    <input type="email" className="input-field pl-10" placeholder="your@email.com"
                                           value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} />
                                </div>
                            </div>
                            <button className="btn-primary w-full py-3" type="submit">{loading ? "Sending OTP..." : "Send OTP"}</button>
                        </motion.form>
                    )}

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
                            <button className="btn-primary w-full py-3" type="submit">{loading ? "Verifying OTP..." : "Verify OTP"}</button>
                        </motion.form>
                    )}

                    {step === 3 && (
                        <motion.form key="step3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} onSubmit={handleResetPassword} className="space-y-5">
                            <div>
                                <label className="text-sm text-text-secondary font-medium mb-1.5 block">Email</label>
                                <input type="email" className="input-field opacity-60" value={formData.email} disabled />
                            </div>
                            <div>
                                <label className="text-sm text-text-secondary font-medium mb-1.5 block">New Password</label>
                                <div className="relative">
                                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted w-4 h-4" />
                                    <input type={showPassword ? "text" : "password"} className="input-field pl-10 pr-10" placeholder="New password"
                                           value={formData.newPassword} onChange={(e) => setFormData({ ...formData, newPassword: e.target.value })} />
                                    <button type="button" onClick={() => setShowPassword(!showPassword)}
                                            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-primary transition-colors">
                                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                    </button>
                                </div>
                            </div>
                            <button className="btn-primary w-full py-3" type="submit">{loading ? "Resetting Password..." : "Reset Password"}</button>
                        </motion.form>
                    )}

                    <div className="text-center mt-4">
                        <p className="text-text-muted text-sm">
                            Remember your password? <Link to="/login" className="text-accent-purple hover:text-accent-blue font-medium transition-colors">Back to login</Link>
                        </p>
                    </div>
                </motion.div>
            </div>
        </div>
    );
};

export default ForgotPassword;
