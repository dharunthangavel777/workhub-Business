import { useEffect } from 'react';
import { getToken, onMessage } from 'firebase/messaging';
import { doc, updateDoc, arrayUnion } from 'firebase/firestore';
import { db, messaging } from '../lib/firebase';
import { toast } from 'sonner';

export const useNotifications = (userId: string | undefined) => {
    useEffect(() => {
        if (!userId) return;

        const setupNotifications = async () => {
            try {
                const permission = await Notification.requestPermission();
                if (permission === 'granted') {
                    const token = await getToken(messaging, {
                        vapidKey: 'BM6_N_N_N_N_N_N_N_N_N_N_N' // Replace with your actual VAPID key
                    });
                    
                    if (token) {
                        console.log('FCM Token:', token);
                        await updateDoc(doc(db, 'users', userId), {
                            fcmTokens: arrayUnion(token)
                        });
                    }
                }
            } catch (error) {
                console.error('Error setting up notifications:', error);
            }
        };

        setupNotifications();

        const unsubscribe = onMessage(messaging, (payload) => {
            console.log('Foreground message received:', payload);
            toast.info(payload.notification?.title || 'New Notification', {
                description: payload.notification?.body,
            });
        });

        return () => unsubscribe();
    }, [userId]);
};
