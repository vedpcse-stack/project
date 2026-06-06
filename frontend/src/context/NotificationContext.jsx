import React, { createContext, useState, useEffect, useContext } from 'react';
import { io } from 'socket.io-client';
import { AuthContext } from './AuthContext';
import api from '../services/api';

export const NotificationContext = createContext(null);

export const NotificationProvider = ({ children }) => {
  const { user } = useContext(AuthContext);
  const [notifications, setNotifications] = useState([]);
  const [socket, setSocket] = useState(null);
  
  // Custom toast state
  const [toast, setToast] = useState({ open: false, title: '', message: '', type: 'info' });

  // Fetch notifications from DB
  const fetchNotifications = async () => {
    try {
      const res = await api.get('/system/notifications');
      setNotifications(res.data);
    } catch (error) {
      console.error('Failed to load notifications:', error.message);
    }
  };

  useEffect(() => {
    if (user) {
      fetchNotifications();

      // Establish Socket connection
      const newSocket = io('http://localhost:5000');
      
      newSocket.on('connect', () => {
        console.log('Socket.IO connected. Registering user:', user.id);
        newSocket.emit('register', user.id);
      });

      // Listen for incoming notifications
      newSocket.on('notification', (notif) => {
        setNotifications((prev) => [notif, ...prev]);
        setToast({
          open: true,
          title: notif.title,
          message: notif.message,
          type: notif.type === 'Approval' ? 'success' : 'info'
        });
      });

      setSocket(newSocket);

      return () => {
        newSocket.disconnect();
      };
    } else {
      setNotifications([]);
      if (socket) {
        socket.disconnect();
        setSocket(null);
      }
    }
  }, [user]);

  const markAsRead = async () => {
    try {
      await api.put('/system/notifications/read');
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    } catch (error) {
      console.error('Failed to mark notifications as read:', error.message);
    }
  };

  const closeToast = () => {
    setToast((prev) => ({ ...prev, open: false }));
  };

  const showToast = (title, message, type = 'info') => {
    setToast({ open: true, title, message, type });
  };

  return (
    <NotificationContext.Provider
      value={{ notifications, fetchNotifications, markAsRead, toast, closeToast, showToast }}
    >
      {children}
    </NotificationContext.Provider>
  );
};
