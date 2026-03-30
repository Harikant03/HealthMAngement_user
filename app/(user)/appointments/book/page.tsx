"use client"
import React, { useState } from 'react';
import { useGetDoctors, useGetSlots, useBookAppointment } from '@/customHooks/query/appointment.query.hooks';
import { useGetProfile } from '@/customHooks/query/user.hooks'; // ✅ Profile hook import kiya
import { useCookies } from 'react-cookie';
import { Search, Calendar, Clock, CheckCircle, Loader2, Stethoscope, ChevronLeft, ChevronRight } from 'lucide-react';
import styles from './Booking.module.css';
import SweetAlert from '@/components/SweetAlert';

export default function BookAppointment() {
    const [cookies] = useCookies(['user_id']);
    const [search, setSearch] = useState("");
    const [selectedDoc, setSelectedDoc] = useState("");
    const [selectedDate, setSelectedDate] = useState("");
    const [selectedSlot, setSelectedSlot] = useState("");
    
    const [currentPage, setCurrentPage] = useState(1);
    const doctorsPerPage = 9; 

    const [alert, setAlert] = useState({
        isOpen: false,
        type: 'info' as 'success' | 'error' | 'warning' | 'info',
        title: '',
        message: ''
    });

    // ✅ Login user ka profile data nikalne ke liye
    const { data: profileData } = useGetProfile();
    const loginUser = profileData?.data;

    // Full name logic jo aapne layout me use ki thi
    const patientName = loginUser?.name || `${loginUser?.first_name || ''} ${loginUser?.last_name || ''}`.trim() || "Patient";

    const { data: docRes, isLoading: docLoading } = useGetDoctors(search, currentPage, doctorsPerPage); 
    const { data: slotRes, isFetching: slotLoading } = useGetSlots(selectedDoc, selectedDate);
    const { mutate: book, isPending: isBooking } = useBookAppointment();

    const totalItems = docRes?.totalItems || 0; 
    const totalPages = docRes?.totalPages || 1;

    const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setSearch(e.target.value);
        setCurrentPage(1);
    };

    const handleBooking = () => {
        if (!selectedSlot) return;
        
        book({
            doctorId: selectedDoc,
            userId: cookies.user_id,
            date: selectedDate,
            time: selectedSlot,
            name: patientName // ✅ Yahan hardcoded "Patient Name" ki jagah dynamic name pass kar diya
        }, {
            onSuccess: () => {
                setAlert({
                    isOpen: true,
                    type: 'success',
                    title: 'Request Sent!',
                    message: `Bhai, ${patientName} ke liye appointment request bhej diya gaya hai.`
                });
                setSelectedDoc(""); setSelectedDate(""); setSelectedSlot("");
            },
            onError: (err: any) => {
                setAlert({
                    isOpen: true, type: 'error', title: 'Booking Failed',
                    message: err?.response?.data?.message || 'Kuch error aaya hai.'
                });
            }
        });
    };

    return (
        <div className={styles.container}>
            <SweetAlert 
                isOpen={alert.isOpen} type={alert.type} title={alert.title}
                message={alert.message} onClose={() => setAlert({ ...alert, isOpen: false })}
            />

            <div className={styles.headerSection}>
                <h2 className={styles.title}>Book an Appointment</h2>
                {/* ✅ UI me bhi dikha sakte ho ki kiske liye book ho raha hai */}
                <p>Booking for: <strong>{patientName}</strong></p>
            </div>

            {/* ... baki ka UI code same rahega ... */}
            
            <div className={styles.section}>
                <div className={styles.sectionTitle}>
                    <Stethoscope size={20} /> <span>Step 1: Choose a Specialist</span>
                </div>
                <div className={styles.searchBox}>
                    <Search size={18} color="#94a3b8" />
                    <input 
                        type="text" 
                        placeholder="Search doctor or department..." 
                        value={search}
                        onChange={handleSearchChange} 
                    />
                </div>
                
                <div className={styles.docGrid}>
                    {docLoading ? (
                        <div className={styles.loaderBox}><Loader2 className={styles.spin} /> Loading Doctors...</div>
                    ) : (
                        docRes?.data?.map((doc: any) => (
                            <div 
                                key={doc._id} 
                                className={`${styles.docCard} ${selectedDoc === doc._id ? styles.selected : ''}`}
                                onClick={() => { setSelectedDoc(doc._id); setSelectedSlot(""); }}
                            >
                                <div className={styles.avatar}>{doc.name?.charAt(0)}</div>
                                <div className={styles.docInfo}>
                                    <h4>{doc.name}</h4>
                                    <p>{doc.department?.name || 'General Physician'}</p>
                                </div>
                                {selectedDoc === doc._id && <CheckCircle className={styles.checkIcon} size={18} />}
                            </div>
                        ))
                    )}
                </div>

                {totalPages > 1 && (
                    <div className={styles.pagination}>
                        <button disabled={currentPage === 1} onClick={() => setCurrentPage(prev => prev - 1)} className={styles.pageBtn}>
                            <ChevronLeft size={18} /> Prev
                        </button>
                        <div className={styles.pageInfo}>Page <span>{currentPage}</span> of {totalPages}</div>
                        <button disabled={currentPage === totalPages} onClick={() => setCurrentPage(prev => prev + 1)} className={styles.pageBtn}>
                            Next <ChevronRight size={18} />
                        </button>
                    </div>
                )}
            </div>

            {selectedDoc && (
                <div className={`${styles.section} ${styles.fadeIn}`}>
                    <div className={styles.sectionTitle}><Calendar size={20} /> <span>Step 2: Pick Date & Time</span></div>
                    <div className={styles.dateTimeGrid}>
                        <div className={styles.datePickerCol}>
                            <label className={styles.label}>Select Date</label>
                            <input type="date" className={styles.dateInput} min={new Date().toISOString().split("T")[0]} onChange={(e) => { setSelectedDate(e.target.value); setSelectedSlot(""); }} />
                        </div>
                        {selectedDate && (
                            <div className={styles.slotCol}>
                                <label className={styles.label}>Available Slots</label>
                                {slotLoading ? ( <div className={styles.slotLoading}><Loader2 className={styles.spin} size={16} /> Checking slots...</div> ) : (
                                    <div className={styles.slotGrid}>
                                        {slotRes?.data?.length > 0 ? slotRes.data.map((slot: any) => (
                                            <button key={slot._id} className={`${styles.slotBtn} ${selectedSlot === slot.time ? styles.slotSelected : ''}`} onClick={() => setSelectedSlot(slot.time)}>{slot.time}</button>
                                        )) : <p className={styles.noSlots}>No slots found for this date.</p>}
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            )}

            {selectedSlot && (
                <div className={styles.footerAction}>
                    <button className={styles.confirmBtn} onClick={handleBooking} disabled={isBooking}>
                        {isBooking ? <Loader2 className={styles.spin} /> : `Confirm Appointment for ${patientName}`}
                    </button>
                </div>
            )}
        </div>
    );
}