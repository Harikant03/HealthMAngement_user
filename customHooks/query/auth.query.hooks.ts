import { useMutation } from "@tanstack/react-query";
import axiosInstance from "@/api/axios/axios";
import { endpoints } from "@/api/endpoints/endpoints";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { useCookies } from "react-cookie";

// 1. Register Hook (Updated with Safe Redirect)
export const useRegister = () => {
    const router = useRouter();
    return useMutation({
        mutationFn: async (payload: any) => {
            const res = await axiosInstance.post(endpoints.auth.signup, payload);
            return res.data;
        },
        onSuccess: (data) => {
            if (data?.status) {
                toast.success(data.message || "Registration Successful!");
                // Safe check: Backend se id kaise aa rahi hai? (id ya _id)
                const userId = data?.data?.id || data?.data?._id || data?.id;
                
                if (userId) {
                    router.push(`/auth/verify-otp?userId=${userId}`);
                } else {
                    // Agar ID nahi mili toh fallback verify page par bhejein
                    router.push(`/auth/verify-otp`);
                }
            } else {
                toast.error(data?.message || "Registration Failed");
            }
        },
        onError: (error: any) => {
            // Check if it's a validation error from backend or a crash
            const msg = error.response?.data?.message || "Something went wrong during registration";
            toast.error(msg);
        }
    });
};

// 2. Login Hook (Updated with Cookie and Dashboard Path)
export const useLogin = () => {
    const router = useRouter();
    const [, setCookie] = useCookies(["token", "user_id"]);

    return useMutation({
        mutationFn: async (payload: any) => {
            const res = await axiosInstance.post(endpoints.auth.login, payload);
            return res.data;
        },
        onSuccess: (data) => {
            // Check if status is true OR token exists
            if (data?.status || data?.token) {
                setCookie("token", data.token, { path: "/", maxAge: 86400 }); // 24 hours
                
                const userId = data?.data?.id || data?.data?._id || data?.id;
                if (userId) setCookie("user_id", userId, { path: "/", maxAge: 86400 });

                toast.success(data.message || "Login Successful!");
                router.push("/dashboard"); 
            } else {
                toast.error(data?.message || "Invalid credentials");
            }
        },
        onError: (error: any) => {
            toast.error(error.response?.data?.message || "Login failed. Please check your credentials.");
        },
    });
};

export const useVerifyOtp = () => {
  const router = useRouter();
  return useMutation({
    mutationFn: async (payload: { userId: string; otp: string }) => {
      // DEBUG: Yahan check karein ki data sahi format mein hai
      console.log("Payload being sent to Backend:", payload);

      const res = await axiosInstance.post(endpoints.auth.otp, {
        userId: payload.userId, // Ensure this isn't undefined
        otp: String(payload.otp)
      });
      return res.data;
    },
    onSuccess: (data) => {
      if (data?.status) {
        toast.success(data.message || "Email verified! Redirecting to Login...");
        router.push("/auth/login");
      }
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || "Verification Failed");
    }
  });
};

// 4. Send Reset Link (Forgot Password)
export const useForgotPass = () => {
    return useMutation({
        mutationFn: async (email: string) => {
            const res = await axiosInstance.post(endpoints.auth.resetlink, { email });
            return res.data;
        },
        onSuccess: (data) => {
            toast.success(data.message || "Reset link sent to your email!");
        },
        onError: (error: any) => {
            toast.error(error.response?.data?.message || "Failed to send reset link");
        }
    });
};

// 5. Reset Password Final
export const useResetPassword = () => {
    const router = useRouter();
    return useMutation({
        mutationFn: async ({ id, token, data }: { id: string, token: string, data: any }) => {
            const res = await axiosInstance.post(`/reset-password/${id}/${token}`, data);
            return res.data;
        },
        onSuccess: (data) => {
            toast.success(data.message || "Password updated successfully!");
            router.push("/auth/login");
        },
        onError: (error: any) => {
            toast.error(error.response?.data?.message || "Failed to reset password");
        }
    });
};

// 6. Logout Hook
export const useLogout = () => {
    const router = useRouter();
    const [, , removeCookie] = useCookies(["token", "user_id"]);

    return useMutation({
        mutationFn: async () => {
            const res = await axiosInstance.post(endpoints.auth.logout);
            return res.data;
        },
        onSuccess: () => {
            removeCookie("token", { path: "/" });
            removeCookie("user_id", { path: "/" });
            toast.success("Logged out successfully");
            router.push("/auth/login");
        },
        onError: () => {
            // Backup logout: Cookies fir bhi saaf karein agar server fail ho jaye
            removeCookie("token", { path: "/" });
            removeCookie("user_id", { path: "/" });
            router.push("/auth/login");
        }
    });
};