"use client"
import React, { useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useVerifyOtp } from '@/customHooks/query/auth.query.hooks';
import styles from './otp.module.css';
import { ShieldCheck, ArrowRight, Loader2 } from 'lucide-react';
import SweetAlert from '@/components/SweetAlert'; // ✅ SweetAlert Import

function VerifyOtpContent() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const userId = searchParams.get('userId'); 
    const [otp, setOtp] = useState('');
    const { mutate, isPending } = useVerifyOtp();

    // ✅ Alert State Management
    const [alert, setAlert] = useState({
        isOpen: false,
        type: 'info' as 'success' | 'error' | 'warning' | 'info',
        title: '',
        message: ''
    });

    const handleVerify = (e: React.FormEvent) => {
        e.preventDefault();
        
        if (!userId) {
            setAlert({
                isOpen: true,
                type: 'error',
                title: 'Invalid Request',
                message: 'User ID missing. Please register again.'
            });
            return;
        }

        // ✅ Mutation with Success/Error handling
        mutate({ userId, otp }, {
            onSuccess: () => {
                setAlert({
                    isOpen: true,
                    type: 'success',
                    title: 'Account Verified!',
                    message: 'Bhai, aapka account verify ho gaya hai. Ab login karein.'
                });
                // 2 second baad login par bhej dega
                setTimeout(() => router.push('/auth/login'), 2500);
            },
            onError: (err: any) => {
                setAlert({
                    isOpen: true,
                    type: 'error',
                    title: 'Verification Failed',
                    message: err?.response?.data?.message || 'Invalid OTP. Please check and try again.'
                });
            }
        });
    };

    return (
        <div className={styles.wrapper}>
            {/* ✅ SweetAlert Implementation */}
            <SweetAlert 
                isOpen={alert.isOpen}
                type={alert.type}
                title={alert.title}
                message={alert.message}
                onClose={() => setAlert({ ...alert, isOpen: false })}
            />

            <div className={styles.container}>
                <form className={styles.card} onSubmit={handleVerify}>
                    <div className={styles.header}>
                        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '10px' }}>
                            <ShieldCheck size={48} color="#3b82f6" />
                        </div>
                        <h2>Verify OTP</h2>
                        <p>Enter the 6-digit code sent to your email.</p>
                        {userId && <span className={styles.userIdTag}>ID: {userId.slice(-6)}</span>}
                    </div>

                    <div className={styles.inputWrapper}>
                        <input 
                            type="text" 
                            placeholder="0 0 0 0 0 0" 
                            maxLength={6}
                            required 
                            className={styles.otpInput}
                            onChange={(e) => setOtp(e.target.value)} 
                        />
                    </div>
                    
                    <button type="submit" className={styles.submitBtn} disabled={isPending}>
                        {isPending ? (
                            <Loader2 className={styles.spin} size={20} />
                        ) : (
                            <>Verify Account <ArrowRight size={18} /></>
                        )}
                    </button>
                </form>
            </div>
        </div>
    );
}

export default function VerifyOtp() {
    return (
        <Suspense fallback={
            <div className={styles.loaderContainer}>
                <Loader2 className={styles.spin} size={40} />
                <p>Loading Verification...</p>
            </div>
        }>
            <VerifyOtpContent />
        </Suspense>
    );
}