import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FaInfoCircle,
  FaExclamationTriangle,
  FaCheckCircle,
  FaTimes,
  FaBell,
  FaExclamationCircle
} from 'react-icons/fa';
import { toast } from 'react-toastify';
import { API_CONFIG } from '../../config/apiConfig';

const AlertBanner = () => {
  const [alerts, setAlerts] = useState([]);
  const [dismissedAlerts, setDismissedAlerts] = useState(
    JSON.parse(localStorage.getItem('dismissedAlerts') || '[]')
  );

  // Fetch active alerts from API
  const fetchActiveAlerts = async () => {
    try {
      const userRole = localStorage.getItem('userRole') || localStorage.getItem('role') || 'all';
      const userId = localStorage.getItem('userId') || localStorage.getItem('user_id') || '';
      const token = localStorage.getItem('token') || localStorage.getItem('authToken') || '';

      // Use centralized API configuration
      const API_BASE_URL = API_CONFIG.BASE_URL;

      const headers = {
        'Content-Type': 'application/json',
      };

      // Add authorization header if token exists
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const response = await fetch(`${API_BASE_URL}/api/v1/alerts/active?userRole=${userRole}&userId=${userId}`, {
        method: 'GET',
        headers,
        credentials: 'include'
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success && data.alerts) {
          const activeAlerts = data.alerts.filter(
            alert => !dismissedAlerts.includes(alert._id || alert.id)
          );
          setAlerts(activeAlerts);

          // Set up auto-dismiss timers for alerts with duration
          activeAlerts.forEach(alert => {
            if (alert.duration) {
              const remainingTime = alert.duration - (new Date() - new Date(alert.createdAt));
              if (remainingTime > 0) {
                setTimeout(() => {
                  dismissAlert(alert._id || alert.id);
                }, remainingTime);
              }
            }
          });
        }
      } else {
        console.error('Failed to fetch alerts:', response.status, response.statusText);
      }
    } catch (error) {
      console.error('Error fetching alerts:', error);
      // No fallback alerts - only show alerts from backend
      setAlerts([]);
    }
  };

  useEffect(() => {
    // Fetch alerts on component mount
    fetchActiveAlerts();

    // Set up polling for new alerts every 30 seconds
    const interval = setInterval(fetchActiveAlerts, 30000);

    return () => clearInterval(interval);
  }, [dismissedAlerts]); // fetchActiveAlerts is stable, no need to include

  const dismissAlert = async (alertId) => {
    try {
      // Remove from local state immediately for better UX
      setAlerts(prev => prev.filter(alert => (alert._id || alert.id) !== alertId));

      const newDismissedAlerts = [...dismissedAlerts, alertId];
      setDismissedAlerts(newDismissedAlerts);
      localStorage.setItem('dismissedAlerts', JSON.stringify(newDismissedAlerts));

      // Send dismiss request to backend using centralized API configuration
      const API_BASE_URL = API_CONFIG.BASE_URL;

      const userId = localStorage.getItem('userId');

      if (userId) {
        await fetch(`${API_BASE_URL}/api/v1/alerts/${alertId}/dismiss`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          credentials: 'include',
          body: JSON.stringify({ userId })
        });
      }
    } catch (error) {
      console.error('Error dismissing alert:', error);
      // Alert is already removed from UI, so no need to revert
    }
  };

  const getAlertIcon = (type) => {
    switch (type) {
      case 'info':
        return <FaInfoCircle className="text-blue-500" />;
      case 'warning':
        return <FaExclamationTriangle className="text-yellow-500" />;
      case 'error':
        return <FaExclamationCircle className="text-red-500" />;
      case 'success':
        return <FaCheckCircle className="text-green-500" />;
      default:
        return <FaBell className="text-gray-500" />;
    }
  };

  const getAlertColors = (type) => {
    switch (type) {
      case 'info':
        return {
          bg: 'bg-blue-50 dark:bg-blue-900/20',
          border: 'border-blue-200 dark:border-blue-800',
          text: 'text-blue-800 dark:text-blue-200'
        };
      case 'warning':
        return {
          bg: 'bg-yellow-50 dark:bg-yellow-900/20',
          border: 'border-yellow-200 dark:border-yellow-800',
          text: 'text-yellow-800 dark:text-yellow-200'
        };
      case 'error':
        return {
          bg: 'bg-red-50 dark:bg-red-900/20',
          border: 'border-red-200 dark:border-red-800',
          text: 'text-red-800 dark:text-red-200'
        };
      case 'success':
        return {
          bg: 'bg-green-50 dark:bg-green-900/20',
          border: 'border-green-200 dark:border-green-800',
          text: 'text-green-800 dark:text-green-200'
        };
      default:
        return {
          bg: 'bg-gray-50 dark:bg-gray-900/20',
          border: 'border-gray-200 dark:border-gray-800',
          text: 'text-gray-800 dark:text-gray-200'
        };
    }
  };

  const alertVariants = {
    initial: { opacity: 0, y: -50, scale: 0.95 },
    animate: { 
      opacity: 1, 
      y: 0, 
      scale: 1,
      transition: { duration: 0.3, ease: "easeOut" }
    },
    exit: { 
      opacity: 0, 
      y: -20, 
      scale: 0.95,
      transition: { duration: 0.2 }
    }
  };

  if (alerts.length === 0) return null;

  return (
    <div className="fixed top-[120px] left-0 right-0 z-40 px-4">
      <div className="max-w-7xl mx-auto space-y-2">
        <AnimatePresence>
          {alerts.map((alert) => {
            const colors = getAlertColors(alert.type);
            
            return (
              <motion.div
                key={alert.id}
                variants={alertVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                className={`
                  ${colors.bg} ${colors.border} ${colors.text}
                  border rounded-lg shadow-lg backdrop-blur-sm
                  p-4 flex items-start gap-3
                `}
              >
                <div className="flex-shrink-0 mt-0.5">
                  {getAlertIcon(alert.type)}
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1">
                      <h4 className="font-semibold text-sm">{alert.title}</h4>
                      <p className="text-sm mt-1 opacity-90">{alert.message}</p>
                    </div>
                    
                    <button
                      onClick={() => dismissAlert(alert.id)}
                      className="flex-shrink-0 p-1 rounded-full hover:bg-black/10 dark:hover:bg-white/10 transition-colors"
                      aria-label="Dismiss alert"
                    >
                      <FaTimes className="text-sm" />
                    </button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default AlertBanner;
