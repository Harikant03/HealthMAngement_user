"use client";
import React, { useState, useEffect, useCallback } from 'react';
import axiosInstance from '@/api/axios/axios'; // Path check kar lena bhai
import { MapPin, Phone, Navigation, Loader2, LocateFixed, Search } from 'lucide-react';
import styles from './Nearby.module.css';

const NearbyCenters = () => {
    const [centers, setCenters] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [distance, setDistance] = useState(5000); // Default 5km

    // 1. Fetch Centers Logic (useCallback for performance)
    const fetchNearbyCenters = useCallback(() => {
        setLoading(true);
        setError("");

        if (!navigator.geolocation) {
            setError("Bhai, aapka browser location support nahi karta.");
            setLoading(false);
            return;
        }

        navigator.geolocation.getCurrentPosition(
            async (position) => {
                try {
                    const { latitude, longitude } = position.coords;
                    const res = await axiosInstance.get(`/diagnostic/nearby`, {
                        params: { lat: latitude, lng: longitude, distance }
                    });

                    if (res.data.status) {
                        setCenters(res.data.data);
                    } else {
                        setCenters([]);
                    }
                } catch (err: any) {
                    setError(err?.response?.data?.message || "Centers fetch karne mein error aaya.");
                } finally {
                    setLoading(false);
                }
            },
            (err) => {
                if (err.code === 1) {
                    setError("Bhai, location access allow karo tabhi centers dikhenge.");
                } else {
                    setError("Location retrieve karne mein dikkat ho rahi hai.");
                }
                setLoading(false);
            },
            { enableHighAccuracy: true }
        );
    }, [distance]);

    useEffect(() => {
        fetchNearbyCenters();
    }, [fetchNearbyCenters]);

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <div className={styles.titleSection}>
                    <h1>Nearby Diagnostic Centers</h1>
                    <p>Find the best labs and centers around you</p>
                </div>
                
                <div className={styles.controls}>
                    <div className={styles.selectContainer}>
                        <select 
                            value={distance} 
                            onChange={(e) => setDistance(Number(e.target.value))}
                            className={styles.modernSelect}
                        >
                            <option value={2000}>Within 2 KM</option>
                            <option value={5000}>Within 5 KM</option>
                            <option value={10000}>Within 10 KM</option>
                            <option value={20000}>Within 20 KM</option>
                        </select>
                    </div>
                    <button onClick={fetchNearbyCenters} className={styles.refreshBtn} disabled={loading}>
                        {loading ? <Loader2 className={styles.spin} size={18} /> : <LocateFixed size={18} />} 
                        Refresh
                    </button>
                </div>
            </div>

            {error && <div className={styles.errorBox}>{error}</div>}

            {loading ? (
                <div className={styles.loader}>
                    <Loader2 className={styles.spinner} size={40} />
                    <p>Searching for nearby centers...</p>
                </div>
            ) : (
                <div className={styles.grid}>
                    {centers.length > 0 ? centers.map((center: any) => (
                        <div key={center._id} className={styles.card}>
                            <div className={styles.cardIcon}>
                                <Navigation size={24} />
                            </div>
                            <div className={styles.cardContent}>
                                <h3>{center.name}</h3>
                                <p className={styles.address}>
                                    <MapPin size={14} /> {center.address}
                                </p>
                                <p className={styles.phone}>
                                    <Phone size={14} /> {center.phone}
                                </p>
                                <div className={styles.cardFooter}>
                                    <span className={styles.distanceTag}>
                                        {(center.distance / 1000).toFixed(1)} KM Away
                                    </span>
                                    <button className={styles.bookBtn}>Book Test</button>
                                </div>
                            </div>
                        </div>
                    )) : !error && (
                        <div className={styles.noData}>
                             <Search size={40} />
                             <p>Bhai, is area mein koi center nahi mila.</p>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default NearbyCenters;