import { MutationFunction } from "@tanstack/react-query";
import axiosInstance from "../axios/axios";
import { endpoints } from "../endpoints/endpoints";

// Define karein aapka OTP Payload aur Response type
export interface otpPayload {
    email: string;
    otp: string;
}

export const OTPVerifyFunction: MutationFunction<any, otpPayload> = async (payload) => {
    const res = await axiosInstance.post(endpoints.auth.verify_otp, payload);
    return res.data;
};