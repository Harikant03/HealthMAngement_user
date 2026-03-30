import axiosInstance from "../axios/axios";
import { endpoints } from "../endpoints/endpoints";

// Profile Fetch karne ke liye
export const fetchProfile = async () => {
    const res = await axiosInstance.get(endpoints.auth.profile);
    return res.data;
};

// Logout karne ke liye
export const logoutUser = async () => {
    const res = await axiosInstance.post(endpoints.auth.logout);
    return res.data;
};