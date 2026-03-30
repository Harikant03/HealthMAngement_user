import { useMutation } from "@tanstack/react-query";
import axiosInstance from "@/api/axios/axios";
import { endpoints } from "@/api/endpoints/endpoints";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { useCookies } from "react-cookie";

// 1. Register Hook
export const useRegister = () => {
    const router = useRouter();
    return useMutation({
        mutationFn: async (payload: any) => {
            const res = await axiosInstance.post(endpoints.auth.signUp, payload);
            return res.data;
        },
        onSuccess: (data) => {
            toast.success(data.message);
            // OTP page pe bhejein aur UserId pass karein
            router.push(`/auth/verify-otp?userId=${data.data.id}`);
        },
        onError: (error: any) => {
            toast.error(error.response?.data?.message || "Registration Failed");
        }
    });
};

// 2. Login Hook
export const useLogin = () => {
  const router = useRouter();
  const [, setCookie] = useCookies(["token", "user_id"]);

  return useMutation({
    mutationFn: async (payload: any) => {
      const res = await axiosInstance.post(endpoints.auth.login, payload);
      return res.data;
    },
    onSuccess: (data) => {
      if (data.status) {
        // Cookies set karein
        setCookie("token", data.token, { path: "/", maxAge: 3600 });
        setCookie("user_id", data.data.id, { path: "/", maxAge: 3600 });

        toast.success(data.message || "Login Successful!");

        // ✅ Dashboard par bhejien (Route group URL mein nahi aata)
        router.push("/dashboard"); 
      }
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || "Invalid Credentials");
    },
  });
};
export const useVerifyOtp = () => {
    const router = useRouter();
    return useMutation({
        mutationFn: async (payload: { userId: string; otp: string }) => {
            const res = await axiosInstance.post(endpoints.auth.otp, {
                userId: payload.userId,
                otp: String(payload.otp) // <--- Ise String hi rehne dein
            });
            return res.data;
        },
        onSuccess: (data) => {
            toast.success("Email verified successfully!");
            router.push("/auth/login");
        },
        onError: (error: any) => {
            // Agar Joi error dega toh message yahan dikhega
            toast.error(error.response?.data?.message || "Invalid or Expired OTP");
        }
    });
};
// 4. Send Reset Link Hook (Forgot Password)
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
            toast.error(error.response?.data?.message || "Email not found");
        }
    });
};

// 5. Reset Password Hook (Final step with ID & Token)
export const useResetPassword = () => {
    const router = useRouter();
    return useMutation({
        mutationFn: async ({ id, token, data }: { id: string, token: string, data: any }) => {
            // URL params: /reset-password/:id/:token
            const res = await axiosInstance.post(`/reset-password/${id}/${token}`, data);
            return res.data;
        },
        onSuccess: (data) => {
            toast.success("Password updated successfully!");
            router.push("/auth/login"); // Seedha login page pe bhejein
        },
        onError: (error: any) => {
            toast.error(error.response?.data?.message || "Link expired or invalid");
        }
    });
};

// 6. User Logout Hook
export const useLogout = () => {
    const router = useRouter();
    const [, , removeCookie] = useCookies(["token", "user_id"]);

    return useMutation({
        mutationFn: async () => {
            const res = await axiosInstance.post(endpoints.auth.userLogout);
            return res.data;
        },
        onSuccess: () => {
            // Cookies saaf karein
            removeCookie("token", { path: "/" });
            removeCookie("user_id", { path: "/" });
            
            toast.success("Logged out successfully");
            router.push("/auth/login");
        }
    });
};