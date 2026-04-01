"use client";
import React from 'react';
import { useQuery } from '@tanstack/react-query';
import axiosInstance from '@/api/axios/axios';
import { useCookies } from 'react-cookie';
import { Calendar, Clock, Stethoscope, IndianRupee, FileText, Loader2 } from 'lucide-react';
import styles from './History.module.css';

const AppointmentHistory = () => {
    const [cookies] = useCookies(['user_id']);
    const userId = cookies.user_id;

    const { data, isLoading, isError } = useQuery({
        queryKey: ['appointmentHistory', userId],
        queryFn: async () => {
            if (!userId) return null;
            // Backend call with userId to get ALL statuses
            const res = await axiosInstance.get(`/user/history?userId=${userId}`); 
            return res.data;
        },
        enabled: !!userId,
    });

    if (isLoading) return (
        <div className={styles.loader}>
            <Loader2 className={styles.spinner} size={40} />
            <p>Bhai, history load ho rahi hai...</p>
        </div>
    );

    if (isError || !userId) return (
        <div className={styles.error}>
            {!userId ? "Session expired. Please login." : "Data fetch karne mein error hai."}
        </div>
    );

    const appointments = data?.data || [];

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <div>
                    <h1>My Appointment History</h1>
                    <p>Total: {data?.totalAppointments || 0}</p>
                </div>
                <Calendar className={styles.headerIcon} size={32} />
            </div>

            <div className={styles.tableWrapper}>
                <table className={styles.table}>
                    <thead>
                        <tr>
                            <th>Doctor Details</th>
                            <th>Date & Time</th>
                            <th>Fees</th>
                            <th>Status</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {appointments.length > 0 ? appointments.map((appt: any) => (
                            <tr key={appt._id}>
                                <td>
                                    <div className={styles.doctorInfo}>
                                        <div className={styles.docAvatar}>
                                            {appt.doctorId?.name?.charAt(0).toUpperCase() || 'D'}
                                        </div>
                                        <div>
                                            <p className={styles.docName}>Dr. {appt.doctorId?.name || 'Unknown'}</p>
                                            <span className={styles.dept}>
                                                {appt.doctorId?.departmentId?.name || 'General'}
                                            </span>
                                        </div>
                                    </div>
                                </td>
                                <td>
                                    <div className={styles.dateTime}>
                                        <p><Calendar size={14} /> {new Date(appt.date).toLocaleDateString()}</p>
                                        <span><Clock size={14} /> {appt.timeSlot || appt.time}</span>
                                    </div>
                                </td>
                                <td>
                                    <p className={styles.fees}>
                                        <IndianRupee size={14} /> {appt.doctorId?.fees || appt.amount || 0}
                                    </p>
                                </td>
                                <td>
                                    {/* ✅ Ye line sabse important hai: ye status ke hisab se CSS class uthayegi */}
                                    <span className={`${styles.statusBadge} ${styles[appt.status?.toLowerCase()] || styles.pending}`}>
                                        {appt.status || 'Pending'}
                                    </span>
                                </td>
                                <td>
                                    <button className={styles.viewBtn}>
                                        <FileText size={16} /> Details
                                    </button>
                                </td>
                            </tr>
                        )) : (
                            <tr>
                                <td colSpan={5} className={styles.noData}>Bhai, koi record nahi mila.</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default AppointmentHistory;