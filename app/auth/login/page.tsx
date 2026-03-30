"use client";
import React, { useState } from "react";
import { useLogin } from "@/customHooks/query/auth.query.hooks";
import styles from "./login.module.css";
import { Mail, Lock, Eye, EyeOff, LogIn, Building2 } from "lucide-react";
import Link from "next/link";
import SweetAlert from "@/components/SweetAlert"; // ✅ Alert import kiya

export default function LoginPage() {
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [showPass, setShowPass] = useState(false);
  
  // ✅ Alert state management
  const [alert, setAlert] = useState({
    isOpen: false,
    type: 'info' as 'success' | 'error' | 'warning' | 'info',
    title: '',
    message: ''
  });

  const { mutate, isPending } = useLogin();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // ✅ Mutation with Success/Error handling
    mutate(formData, {
      onSuccess: () => {
        setAlert({
          isOpen: true,
          type: 'success',
          title: 'Login Successful',
          message: 'Welcome back! Redirecting you to your dashboard...'
        });
      },
      onError: (err: any) => {
        setAlert({
          isOpen: true,
          type: 'error',
          title: 'Login Failed',
          message: err?.response?.data?.message || 'Invalid email or password. Please try again.'
        });
      }
    });
  };

  return (
    <div className={styles.authWrapper}>
      {/* ✅ SweetAlert Implementation */}
      <SweetAlert 
        isOpen={alert.isOpen}
        type={alert.type}
        title={alert.title}
        message={alert.message}
        onClose={() => setAlert({ ...alert, isOpen: false })}
      />

      <div className={styles.loginCard}>
        <div className={styles.header}>
          <div className={styles.logo}>
            <Building2 size={32} color="#2563eb" />
            <span>CarePlus</span>
          </div>
          <h1>Welcome Back</h1>
          <p>Please enter your details to sign in</p>
        </div>

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.inputGroup}>
            <label>Email Address</label>
            <div className={styles.inputField}>
              <Mail className={styles.icon} size={18} />
              <input
                type="email"
                placeholder="user@gmail.com"
                required
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
            </div>
          </div>

          <div className={styles.inputGroup}>
            <div className={styles.labelRow}>
              <label>Password</label>
              <Link href="/auth/forgot" className={styles.forgot}>Forgot?</Link>
            </div>
            <div className={styles.inputField}>
              <Lock className={styles.icon} size={18} />
              <input
                type={showPass ? "text" : "password"}
                placeholder="••••••••"
                required
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              />
              <button
                type="button"
                className={styles.eyeBtn}
                onClick={() => setShowPass(!showPass)}
              >
                {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <button type="submit" className={styles.loginBtn} disabled={isPending}>
            {isPending ? "Authenticating..." : (
              <>
                <LogIn size={18} /> Sign In
              </>
            )}
          </button>
        </form>

        <p className={styles.footer}>
          New here? <Link href="/auth/signup">Create an account</Link>
        </p>
      </div>
    </div>
  );
}