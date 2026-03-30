import { MutationFunction } from "@tanstack/react-query";
import axiosInstance from "../axios/axios";
import { endpoints } from "../endpoints/endpoints";

// 1. Reset Link (Email bhejne ke liye)
export const ResetLinkFunction: MutationFunction<any, { email: string }> = async (payload) => {
    const res = await axiosInstance.post(endpoints.auth.reset_link, payload);
    return res.data;
};

// 2. Reset Password (Naya password set karne ke liye)
// Isme id aur token URL params mein jayenge
export const ResetPasswordFunction = async ({ id, token, data }: { id: string, token: string, data: any }) => {
    const res = await axiosInstance.post(`/reset-password/${id}/${token}`, data);
    return res.data;
};