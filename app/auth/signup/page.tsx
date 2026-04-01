"use client"
import React, { useState } from 'react';
import { useRegister } from '@/customHooks/query/auth.query.hooks';
import styles from './Auth.module.css';
import { User, Mail, MapPin, Lock, ArrowRight } from 'lucide-react';
import SweetAlert from '@/components/SweetAlert'; // ✅ SweetAlert Import
import { useRouter } from 'next/navigation';

export default function RegisterForm() {
    const router = useRouter();
    const { mutate, isPending } = useRegister();
    
    // ✅ Alert State
    const [alert, setAlert] = useState({
        isOpen: false,
        type: 'info' as 'success' | 'error' | 'warning' | 'info',
        title: '',
        message: ''
    });

    const [formData, setFormData] = useState({
        first_name: '', 
        last_name: '', 
        email: '', 
        address: '', 
        password: '',
        confirm_password: '' 
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        // ✅ Client-side validation
        if (formData.password !== formData.confirm_password) {
            setAlert({
                isOpen: true,
                type: 'warning',
                title: 'Password Mismatch',
                message: 'Bhai, dono password match nahi ho rahe hain!'
            });
            return;
        }

       // ✅ Mutate block inside RegisterForm.tsx handle submit
mutate(formData, {
    onSuccess: (response: any) => {
        setAlert({
            isOpen: true,
            type: 'success',
            title: 'Registration Successful!',
            message: 'An OTP has been sent to your email. Please verify it to complete your registration.'
        });

        // ❌ Isko replace karein: router.push('/auth/login')
        // ✅ Isse replace karein:
        // setTimeout(() => {
        //     // Aapka route name jo endpoints mein hai: "/auth/verify_otp"
        //     router.push(`/auth/verify_otp?email=${formData.email}`);
        // }, 2500);
    },
    onError: (err: any) => {
        setAlert({
            isOpen: true,
            type: 'error',
            title: 'Registration Failed',
            message: err?.response?.data?.message || 'Something went wrong. Please try again.'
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
                <form className={styles.card} onSubmit={handleSubmit}>
                    <div className={styles.header}>
                        <h2>Create Account</h2>
                        <p>Join our healthcare community today</p>
                    </div>

                    <div className={styles.inputGroupRow}>
                        <div className={styles.inputWrapper}>
                            <User className={styles.icon} size={18} />
                            <input type="text" placeholder="First Name" required 
                                onChange={(e) => setFormData({...formData, first_name: e.target.value})} />
                        </div>
                        <div className={styles.inputWrapper}>
                            <input type="text" placeholder="Last Name" required 
                                onChange={(e) => setFormData({...formData, last_name: e.target.value})} />
                        </div>
                    </div>

                    <div className={styles.inputWrapper}>
                        <Mail className={styles.icon} size={18} />
                        <input type="email" placeholder="Email Address" required 
                            onChange={(e) => setFormData({...formData, email: e.target.value})} />
                    </div>

                    <div className={styles.inputWrapper}>
                        <MapPin className={styles.icon} size={18} />
                        <input type="text" placeholder="Your Address" required 
                            onChange={(e) => setFormData({...formData, address: e.target.value})} />
                    </div>

                    <div className={styles.inputWrapper}>
                        <Lock className={styles.icon} size={18} />
                        <input type="password" placeholder="Password" required 
                            onChange={(e) => setFormData({...formData, password: e.target.value})} />
                    </div>

                    <div className={styles.inputWrapper}>
                        <Lock className={styles.icon} size={18} />
                        <input type="password" placeholder="Confirm Password" required 
                            onChange={(e) => setFormData({...formData, confirm_password: e.target.value})} />
                    </div>
                    
                    <button type="submit" className={styles.submitBtn} disabled={isPending}>
                        {isPending ? <span className={styles.loader}></span> : <>Register Now <ArrowRight size={18} /></>}
                    </button>

                    <p className={styles.footerText}>
                        Already have an account? <a href="/auth/login">Login here</a>
                    </p>
                </form>
            </div>
        </div>
    );
}