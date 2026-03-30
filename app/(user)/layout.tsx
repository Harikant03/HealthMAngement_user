"use client";
import React, { useState } from 'react';
import { 
  LayoutDashboard, Building2, CalendarCheck, LogOut, 
  Bell, Menu, Hospital, User, ChevronUp, MapPin // ✅ MapPin add kiya
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import styles from './layout.module.css';
import { useLogout } from '@/customHooks/query/auth.query.hooks';
import { useGetProfile } from '@/customHooks/query/user.hooks';
import SweetAlert from '@/components/SweetAlert'; 

const DashboardLayout = ({ children }: { children: React.ReactNode }) => {
  const pathname = usePathname();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isAlertOpen, setIsAlertOpen] = useState(false);

  const { mutate: logoutApi } = useLogout();
  
  const { data: profileData } = useGetProfile();
  const user = profileData?.data;

  const fullName = user?.name || `${user?.first_name || ''} ${user?.last_name || ''}`.trim() || "User";
  const firstLetter = (user?.first_name || fullName).charAt(0).toUpperCase();

  const confirmLogout = () => {
    logoutApi(); 
    sessionStorage.clear();
    localStorage.clear();
    setIsAlertOpen(false);
  };

  return (
    <div className={styles.wrapper}>
      <SweetAlert 
        isOpen={isAlertOpen}
        type="warning"
        title="Logout Confirmation"
        message="Bhai, kya aap sach mein logout karna chahte ho?"
        onClose={() => setIsAlertOpen(false)}
        onConfirm={confirmLogout}
      />

      <aside className={`${styles.sidebar} ${!isSidebarOpen ? styles.collapsed : ''}`}>
        <div className={styles.sidebarContent}>
          <div className={styles.logoSection}>
            <Building2 size={30} color="#3b82f6" />
            {isSidebarOpen && <span className={styles.companyName}>CarePlus</span>}
          </div>

          <nav className={styles.navLinks}>
            <Link href="/dashboard" className={`${styles.navItem} ${pathname === '/dashboard' ? styles.active : ''}`}>
               <LayoutDashboard size={20} /> {isSidebarOpen && <span>Dashboard</span>}
            </Link>
            
            <Link href="/appointments/book" className={`${styles.navItem} ${pathname === '/appointments/book' ? styles.active : ''}`}>
               <CalendarCheck size={20} /> {isSidebarOpen && <span>Book Appointment</span>}
            </Link>

            {/* ✅ Naya Link: Nearby Diagnostic Centers */}
            <Link href="/diagnostic/nearby" className={`${styles.navItem} ${pathname === '/diagnostic/nearby' ? styles.active : ''}`}>
               <MapPin size={20} /> {isSidebarOpen && <span>Nearby Centers</span>}
            </Link>

            <Link href="/appointments/list" className={`${styles.navItem} ${pathname === '/appointments/list' ? styles.active : ''}`}>
               <Hospital size={20} /> {isSidebarOpen && <span>My History</span>}
            </Link>
          </nav>
        </div>

        {/* --- SIDEBAR BOTTOM PROFILE --- */}
        <div className={styles.sidebarBottom}>
          {isProfileOpen && isSidebarOpen && (
            <div className={styles.profilePopUp}>
               <Link href="/auth/profile" className={styles.popItem} onClick={() => setIsProfileOpen(false)}>
                  <User size={16} /> My Profile
               </Link>
               <button onClick={() => {setIsAlertOpen(true); setIsProfileOpen(false);}} className={styles.popLogout}>
                  <LogOut size={16} /> Logout
               </button>
            </div>
          )}
          
          <div className={styles.sidebarProfile} onClick={() => setIsProfileOpen(!isProfileOpen)}>
            <div className={styles.sideAvatar}>
               {firstLetter}
            </div>

            {isSidebarOpen && (
              <div className={styles.sideProfileInfo}>
                <p className={styles.sideName}>{fullName}</p>
                <p className={styles.sideEmail}>{user?.email || "No Email"}</p>
              </div>
            )}
            
            {isSidebarOpen && <ChevronUp size={14} className={`${isProfileOpen ? styles.rotate : ''}`} />}
          </div>
        </div>
      </aside>

      <main className={styles.mainArea}>
        {/* <header className={styles.header}>
          <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className={styles.menuBtn}>
            <Menu size={22} />
          </button>
          <div className={styles.headerRight}>
            <Bell size={20} className={styles.iconBtn} />
          </div>
        </header> */}

        <section className={styles.content}>
          {children}
        </section>
      </main>
    </div>
  );
};

export default DashboardLayout;