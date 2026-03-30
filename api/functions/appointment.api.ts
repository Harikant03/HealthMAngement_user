import axiosInstance from "../axios/axios";

// Doctors ki list (Search & Pagination)
export const fetchDoctors = async (params: { search: string; page: number }) => {
    const res = await axiosInstance.post(`/user/doctor/list`, params);
    return res.data;
};

// Available Slots fetch karna
export const fetchSlots = async (payload: { doctorId: string; date: string }) => {
    const res = await axiosInstance.post(`/user/slot/list`, payload);
    return res.data;
};

// Appointment Create karna
export const createAppointment = async (payload: any) => {
    const res = await axiosInstance.post(`/doctor/appointment`, payload);
    return res.data;
};