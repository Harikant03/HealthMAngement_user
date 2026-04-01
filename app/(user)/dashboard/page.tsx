"use client";
import React from 'react';
import { 
  Users, Calendar, Activity, ArrowUpRight, 
  Clock, CheckCircle, MapPin, ChevronRight, Plus, Loader2 
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import axiosInstance from '@/api/axios/axios';
import { useGetProfile } from '@/customHooks/query/user.hooks';
import { useCookies } from 'react-cookie'; // ✅ Cookies import kiya
import styles from './dashboard.module.css';

const UserDashboard = () => {
  const router = useRouter();
  const [cookies] = useCookies(['user_id']);
  const userId = cookies.user_id;

  const { data: profileData } = useGetProfile();
  const user = profileData?.data;

  // ✅ Updated Fetching: Backend ko userId pass kar rahe hain
  const { data: historyRes, isLoading: historyLoading } = useQuery({
    queryKey: ['recentAppointments', userId],
    queryFn: async () => {
      if (!userId) return null;
      const res = await axiosInstance.get(`/user/history?userId=${userId}`);
      return res.data;
    },
    enabled: !!userId
  });

  const allAppointments = historyRes?.data || [];

  // ✅ 1. Total Bookings: User ke through book ki gayi saari appointments
  const totalBookings = historyRes?.totalAppointments || 0;

  // ✅ 2. Completed/Confirmed: Jinka status 'confirmed' ya 'completed' hai
  const completedOrConfirmedCount = allAppointments.filter((a: any) => 
    a.status?.toLowerCase() === 'completed' || a.status?.toLowerCase() === 'confirmed'
  ).length;

  // ✅ 3. Recent Activity: Latest 3 appointments (Sorted by date from backend)
  const recentAppointments = allAppointments.slice(0, 3);

  return (
    <div className={styles.dashboardWrapper}>
      {/* --- Welcome Hero --- */}
      <section className={styles.welcomeHero}>
        <div className={styles.heroContent}>
          <h1>Welcome back, {user?.first_name || user?.name?.split(' ')[0] || 'User'}! 👋</h1>
          <p>Your health is our priority. How are you feeling today?</p>
        </div>
        <button className={styles.quickBookBtn} onClick={() => router.push('/appointments/book')}>
          <Plus size={18} /> New Appointment
        </button>
      </section>

      {/* --- Stats Cards --- */}
      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <div className={`${styles.iconBox} ${styles.blue}`}>
            <Calendar size={24} />
          </div>
          <div className={styles.statInfo}>
            <span>Total Bookings</span>
            {/* ✅ Saari appointments ka count */}
            <h3>{totalBookings}</h3>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={`${styles.iconBox} ${styles.green}`}>
            <CheckCircle size={24} />
          </div>
          <div className={styles.statInfo}>
            <span>Confirmed/Done</span>
            {/* ✅ Confirmed aur Completed ka total count */}
            <h3>{completedOrConfirmedCount}</h3>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={`${styles.iconBox} ${styles.orange}`}>
            <Activity size={24} />
          </div>
          <div className={styles.statInfo}>
            <span>Health Score</span>
            <h3>92%</h3>
          </div>
        </div>
      </div>

      {/* --- Main Content Layout --- */}
      <div className={styles.mainGrid}>
        {/* Left Column: Recent Activity */}
        <div className={styles.leftCol}>
          <div className={styles.sectionHeader}>
            <h2>Recent Activity</h2>
            <button className={styles.viewAll} onClick={() => router.push('/appointments/list')}>
              View History
            </button>
          </div>
          
          <div className={styles.appointmentList}>
            {historyLoading ? (
              <div className={styles.loadingState}>
                 <Loader2 className={styles.spinner} />
                 <p>Fetching your visits...</p>
              </div>
            ) : recentAppointments.length > 0 ? (
              recentAppointments.map((appt: any) => (
                <div key={appt._id} className={styles.itemCard}>
                  <div className={styles.itemInfo}>
                    <div className={styles.docAvatar}>
                      {appt.doctorId?.name?.charAt(0).toUpperCase() || 'D'}
                    </div>
                    <div className={styles.textData}>
                      <h4>Dr. {appt.doctorId?.name || 'Doctor'}</h4>
                      <p>
                        {appt.doctorId?.departmentId?.name || 'Specialist'} • 
                        {new Date(appt.date).toLocaleDateString('en-GB')}
                      </p>
                    </div>
                  </div>
                  {/* ✅ Status badge cancelled/pending/confirmed ke hisab se style change karega */}
                  <span className={`${styles.statusBadge} ${styles[appt.status?.toLowerCase() || 'pending']}`}>
                    {appt.status}
                  </span>
                </div>
              ))
            ) : (
              <div className={styles.noDataBox}>
                 <p>Bhai, abhi tak koi activity nahi hai.</p>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Labs & Tips */}
        <div className={styles.rightCol}>
          <div className={styles.sectionHeader}>
            <h2>Nearby Labs</h2>
          </div>
          <div className={styles.labCard} onClick={() => router.push('/diagnostic/nearby')}>
            <div className={styles.labIcon}><MapPin size={20} color="#2563eb" /></div>
            <div className={styles.labInfo}>
              <h4>Pathology Lab Plus</h4>
              <p>2.5 KM away • <span className={styles.openTxt}>Open Now</span></p>
            </div>
            <ChevronRight size={18} color="#94a3b8" />
          </div>

          <div className={styles.healthTipCard}>
            <div className={styles.tipHeader}>
               <Clock size={18} color="#f97316" />
               <h4>Daily Health Tip</h4>
            </div>
            <p>Drink at least 8 glasses of water daily to stay hydrated and keep your skin healthy.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserDashboard;