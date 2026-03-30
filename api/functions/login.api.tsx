import { MutationFunction } from "@tanstack/react-query";
import axiosInstance from "../axios/axios";
import { endpoints } from "../endpoints/endpoints";

// Login Response interface (Token ke liye)
export interface loginResponse {
    status: boolean;
    message: string;
    token?: string;
    data?: any;
}

export const LoginFunction: MutationFunction<loginResponse, any> = async (payload) => {
    const res = await axiosInstance.post<loginResponse>(endpoints.auth.login, payload);
    return res.data;
};