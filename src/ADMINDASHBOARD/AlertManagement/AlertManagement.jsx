import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  FaPlus, 
  FaEdit, 
  FaTrash, 
  FaEye, 
  FaBell,
  FaInfoCircle,
  FaExclamationTriangle,
  FaCheckCircle,
  FaExclamationCircle
} from 'react-icons/fa';
import { toast } from 'react-toastify';
import PageHeaderWithBreadcrumb from '../../Dynamic/PageHeaderWithBreadcrumb';
import BreadcrumbList from '../../Dynamic/BreadcrumbList';
import Modal from '../../Dynamic/Modal';
import { ReactInput } from '../../Dynamic/ReactInput/ReactInput';
import { ReactSelect } from '../../Dynamic/ReactSelect/ReactSelect';
import Button from '../../Dynamic/utils/Button';

const AlertManagement = () => {
  const [alerts, setAlerts] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAlert, setEditingAlert] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    message: '',
    type: 'info',
    priority: 'medium',
    duration: '',
    targetAudience: 'all'
  });

  // Mock data - in real implementation, this would come from API
  const mockAlerts = [
    {
      id: '1',
      title: 'System Maintenance',
      message: 'Scheduled maintenance will occur on Sunday, 2:00 AM - 4:00 AM',
      type: 'info',
      priority: 'medium',
      duration: null,
      targetAudience: 'all',
      isActive: true,
      createdAt: '2024-01-15T10:30:00Z',
      createdBy: 'Admin User'
    },
    {
      id: '2',
      title: 'Fee Payment Reminder',
      message: 'Monthly fee payment deadline is approaching',
      type: 'warning',
      priority: 'high',
      duration: 10000,
      targetAudience: 'parents',
      isActive: true,
      createdAt: '2024-01-14T14:20:00Z',
      createdBy: 'Admin User'
    }
  ];

  useEffect(() => {
    setAlerts(mockAlerts);
  }, []);

  const alertTypes = [
    { value: 'info', label: 'Information' },
    { value: 'warning', label: 'Warning' },
    { value: 'error', label: 'Error' },
    { value: 'success', label: 'Success' }
  ];

  const priorityOptions = [
    { value: 'low', label: 'Low' },
    { value: 'medium', label: 'Medium' },
    { value: 'high', label: 'High' }
  ];

  const audienceOptions = [
    { value: 'all', label: 'All Users' },
    { value: 'teachers', label: 'Teachers Only' },
    { value: 'parents', label: 'Parents Only' },
    { value: 'admins', label: 'Admins Only' }
  ];

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSelectChange = (name, value) => {
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!formData.title.trim() || !formData.message.trim()) {
      toast.error('Please fill in all required fields');
      return;
    }

    const alertData = {
      ...formData,
      id: editingAlert ? editingAlert.id : Date.now().toString(),
      duration: formData.duration ? parseInt(formData.duration) : null,
      isActive: true,
      createdAt: editingAlert ? editingAlert.createdAt : new Date().toISOString(),
      createdBy: 'Admin User'
    };

    if (editingAlert) {
      setAlerts(prev => prev.map(alert => 
        alert.id === editingAlert.id ? alertData : alert
      ));
      toast.success('Alert updated successfully');
    } else {
      setAlerts(prev => [alertData, ...prev]);
      toast.success('Alert created successfully');
    }

    resetForm();
  };

  const resetForm = () => {
    setFormData({
      title: '',
      message: '',
      type: 'info',
      priority: 'medium',
      duration: '',
      targetAudience: 'all'
    });
    setEditingAlert(null);
    setIsModalOpen(false);
  };

  const handleEdit = (alert) => {
    setEditingAlert(alert);
    setFormData({
      title: alert.title,
      message: alert.message,
      type: alert.type,
      priority: alert.priority,
      duration: alert.duration || '',
      targetAudience: alert.targetAudience
    });
    setIsModalOpen(true);
  };

  const handleDelete = (alertId) => {
    if (window.confirm('Are you sure you want to delete this alert?')) {
      setAlerts(prev => prev.filter(alert => alert.id !== alertId));
      toast.success('Alert deleted successfully');
    }
  };

  const toggleAlertStatus = (alertId) => {
    setAlerts(prev => prev.map(alert => 
      alert.id === alertId 
        ? { ...alert, isActive: !alert.isActive }
        : alert
    ));
    toast.success('Alert status updated');
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case 'info': return <FaInfoCircle className="text-blue-500" />;
      case 'warning': return <FaExclamationTriangle className="text-yellow-500" />;
      case 'error': return <FaExclamationCircle className="text-red-500" />;
      case 'success': return <FaCheckCircle className="text-green-500" />;
      default: return <FaBell className="text-gray-500" />;
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return 'text-red-600 bg-red-100';
      case 'medium': return 'text-yellow-600 bg-yellow-100';
      case 'low': return 'text-green-600 bg-green-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <PageHeaderWithBreadcrumb 
        breadcrumbItems={BreadcrumbList.admission} 
        title="Alert Management" 
      />
      
      {/* Modern Header */}
      <div className="bg-gradient-to-r from-orange-600 to-red-600 dark:from-orange-800 dark:to-red-800 rounded-2xl p-6 mb-6 text-white shadow-xl">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold mb-2">🔔 Alert Management</h1>
            <p className="text-orange-100">Create and manage system-wide alerts and notifications</p>
          </div>
          <button
            onClick={() => setIsModalOpen(true)}
            className="px-6 py-3 bg-white/20 backdrop-blur-sm hover:bg-white/30 text-white font-medium rounded-lg shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 flex items-center gap-2"
          >
            <FaPlus /> Create Alert
          </button>
        </div>
      </div>

      {/* Alerts List */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Active Alerts</h2>
          <p className="text-gray-600 dark:text-gray-400 mt-1">Manage all system alerts and notifications</p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Alert</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Type</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Priority</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Audience</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              {alerts.map((alert) => (
                <tr key={alert.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                  <td className="px-6 py-4">
                    <div className="flex items-start gap-3">
                      {getTypeIcon(alert.type)}
                      <div>
                        <div className="text-sm font-medium text-gray-900 dark:text-white">
                          {alert.title}
                        </div>
                        <div className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                          {alert.message.length > 50 
                            ? `${alert.message.substring(0, 50)}...` 
                            : alert.message
                          }
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="capitalize text-sm text-gray-900 dark:text-white">
                      {alert.type}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getPriorityColor(alert.priority)}`}>
                      {alert.priority}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900 dark:text-white capitalize">
                    {alert.targetAudience}
                  </td>
                  <td className="px-6 py-4">
                    <button
                      onClick={() => toggleAlertStatus(alert.id)}
                      className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        alert.isActive 
                          ? 'text-green-800 bg-green-100' 
                          : 'text-gray-800 bg-gray-100'
                      }`}
                    >
                      {alert.isActive ? 'Active' : 'Inactive'}
                    </button>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleEdit(alert)}
                        className="text-blue-600 hover:text-blue-800 p-1"
                        title="Edit"
                      >
                        <FaEdit />
                      </button>
                      <button
                        onClick={() => handleDelete(alert.id)}
                        className="text-red-600 hover:text-red-800 p-1"
                        title="Delete"
                      >
                        <FaTrash />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create/Edit Alert Modal */}
      <Modal
        isOpen={isModalOpen}
        setIsOpen={setIsModalOpen}
        title={editingAlert ? 'Edit Alert' : 'Create New Alert'}
        maxWidth="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-6 p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <ReactInput
                type="text"
                name="title"
                label="Alert Title"
                value={formData.title}
                onChange={handleInputChange}
                required
                placeholder="Enter alert title..."
              />
            </div>
            
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Alert Message
              </label>
              <textarea
                name="message"
                value={formData.message}
                onChange={handleInputChange}
                required
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                placeholder="Enter alert message..."
              />
            </div>

            <ReactSelect
              name="type"
              label="Alert Type"
              value={formData.type}
              handleChange={(name, value) => handleSelectChange(name, value)}
              dynamicOptions={alertTypes}
            />

            <ReactSelect
              name="priority"
              label="Priority"
              value={formData.priority}
              handleChange={(name, value) => handleSelectChange(name, value)}
              dynamicOptions={priorityOptions}
            />

            <ReactInput
              type="number"
              name="duration"
              label="Auto-dismiss Duration (ms)"
              value={formData.duration}
              onChange={handleInputChange}
              placeholder="Leave empty for persistent alert"
            />

            <ReactSelect
              name="targetAudience"
              label="Target Audience"
              value={formData.targetAudience}
              handleChange={(name, value) => handleSelectChange(name, value)}
              dynamicOptions={audienceOptions}
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
            <button
              type="button"
              onClick={resetForm}
              className="px-4 py-2 text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
            >
              {editingAlert ? 'Update Alert' : 'Create Alert'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default AlertManagement;
