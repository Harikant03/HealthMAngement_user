import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { fetchProfile, logoutUser } from "@/api/functions/user.api";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

// Profile Hook
export const useGetProfile = () => {
    return useQuery({
        queryKey: ["profile"],
        queryFn: fetchProfile,
    });
};

// Logout Hook
export const useLogout = () => {
    const router = useRouter();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: logoutUser,
        onSuccess: (data) => {
            toast.success(data.message || "Logged out successfully");
            // Purana data clear karein taaki koi aur login kare toh purana profile na dikhe
            queryClient.clear(); 
            router.push("/auth/login");
        },
        onError: (err: any) => {
            toast.error(err.response?.data?.message || "Logout failed");
        }
    });
};