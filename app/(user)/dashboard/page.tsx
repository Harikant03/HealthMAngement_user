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
import styles from './dashboard.module.css';

const UserDashboard = () => {
  const router = useRouter();
  const { data: profileData } = useGetProfile();
  const user = profileData?.data;

  // ✅ Fetching history for stats and recent activity
  const { data: historyRes, isLoading: historyLoading } = useQuery({
    queryKey: ['recentAppointments'],
    queryFn: async () => {
      const res = await axiosInstance.get('/user/history');
      return res.data;
    }
  });

  const recentAppointments = historyRes?.data?.slice(0, 3) || [];
  const completedCount = historyRes?.data?.filter((a: any) => a.status?.toLowerCase() === 'completed').length || 0;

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
            <h3>{historyRes?.totalAppointments || 0}</h3>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={`${styles.iconBox} ${styles.green}`}>
            <CheckCircle size={24} />
          </div>
          <div className={styles.statInfo}>
            <span>Completed</span>
            <h3>{completedCount}</h3>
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
        {/* Left Column: Appointments */}
        <div className={styles.leftCol}>
          <div className={styles.sectionHeader}>
            <h2>Recent Appointments</h2>
            <button className={styles.viewAll} onClick={() => router.push('/appointments/list')}>
              View All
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
                      <p>{appt.doctorId?.departmentId?.name || 'Specialist'} • {new Date(appt.date).toLocaleDateString('en-GB')}</p>
                    </div>
                  </div>
                  <span className={`${styles.statusBadge} ${styles[appt.status?.toLowerCase() || 'pending']}`}>
                    {appt.status}
                  </span>
                </div>
              ))
            ) : (
              <div className={styles.noDataBox}>
                 <p>Bhai, abhi tak koi appointment nahi hai.</p>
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