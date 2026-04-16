import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  FiPlus, 
  FiEdit3, 
  FiTrash2, 
  FiSave, 
  FiX, 
  FiBookOpen, 
  FiAward,
  FiSettings,
  FiUsers,
  FiCalendar
} from 'react-icons/fi';
import { toast } from 'react-toastify';
import axios from 'axios';
import { API_CONFIG } from '../../config/apiConfig';
import { useStateContext } from '../../contexts/ContextProvider';

const ScholasticManagement = () => {
  const { currentColor, setIsLoader } = useStateContext();
  const authToken = localStorage.getItem("token");
  const session = JSON.parse(localStorage.getItem("session"));

  // State management
  const [activeTab, setActiveTab] = useState('scholastic');
  const [scholasticAreas, setScholasticAreas] = useState([]);
  const [coScholasticAreas, setCoScholasticAreas] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    maxMarks: 100,
    gradingType: 'marks', // 'marks' or 'grades'
    isActive: true,
    category: 'scholastic'
  });

  // Default scholastic subjects
  const defaultScholasticAreas = [
    { name: 'Mathematics', description: 'Mathematical concepts and problem solving', maxMarks: 100, gradingType: 'marks' },
    { name: 'Science', description: 'Scientific concepts and experiments', maxMarks: 100, gradingType: 'marks' },
    { name: 'English', description: 'Language and literature', maxMarks: 100, gradingType: 'marks' },
    { name: 'Social Studies', description: 'History, geography and civics', maxMarks: 100, gradingType: 'marks' },
    { name: 'Hindi', description: 'Hindi language and literature', maxMarks: 100, gradingType: 'marks' }
  ];

  // Default co-scholastic areas
  const defaultCoScholasticAreas = [
    { name: 'Work Education', description: 'Practical work and vocational skills', gradingType: 'grades' },
    { name: 'Art Education', description: 'Creative arts and crafts', gradingType: 'grades' },
    { name: 'Health & Physical Education', description: 'Physical fitness and sports', gradingType: 'grades' },
    { name: 'Discipline', description: 'Behavioral conduct and discipline', gradingType: 'grades' },
    { name: 'Regularity & Punctuality', description: 'Attendance and punctuality', gradingType: 'grades' },
    { name: 'Cleanliness', description: 'Personal hygiene and cleanliness', gradingType: 'grades' },
    { name: 'Leadership', description: 'Leadership qualities and initiative', gradingType: 'grades' },
    { name: 'Co-operation', description: 'Teamwork and cooperation', gradingType: 'grades' }
  ];

  useEffect(() => {
    fetchScholasticAreas();
    fetchCoScholasticAreas();
  }, []);

  const fetchScholasticAreas = async () => {
    try {
      // For now, use default data. In real implementation, fetch from API
      setScholasticAreas(defaultScholasticAreas.map((area, index) => ({
        ...area,
        id: index + 1,
        category: 'scholastic',
        isActive: true
      })));
    } catch (error) {
      console.error('Error fetching scholastic areas:', error);
      toast.error('Failed to fetch scholastic areas');
    }
  };

  const fetchCoScholasticAreas = async () => {
    try {
      // For now, use default data. In real implementation, fetch from API
      setCoScholasticAreas(defaultCoScholasticAreas.map((area, index) => ({
        ...area,
        id: index + 1,
        category: 'co-scholastic',
        isActive: true
      })));
    } catch (error) {
      console.error('Error fetching co-scholastic areas:', error);
      toast.error('Failed to fetch co-scholastic areas');
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.name.trim()) {
      toast.error('Please enter a name');
      return;
    }

    try {
      setIsLoader(true);
      
      const newItem = {
        ...formData,
        id: editingItem ? editingItem.id : Date.now(),
        category: activeTab
      };

      if (editingItem) {
        // Update existing item
        if (activeTab === 'scholastic') {
          setScholasticAreas(prev => prev.map(item => 
            item.id === editingItem.id ? newItem : item
          ));
        } else {
          setCoScholasticAreas(prev => prev.map(item => 
            item.id === editingItem.id ? newItem : item
          ));
        }
        toast.success(`${activeTab === 'scholastic' ? 'Scholastic' : 'Co-scholastic'} area updated successfully!`);
      } else {
        // Add new item
        if (activeTab === 'scholastic') {
          setScholasticAreas(prev => [...prev, newItem]);
        } else {
          setCoScholasticAreas(prev => [...prev, newItem]);
        }
        toast.success(`${activeTab === 'scholastic' ? 'Scholastic' : 'Co-scholastic'} area added successfully!`);
      }

      resetForm();
    } catch (error) {
      console.error('Error saving area:', error);
      toast.error('Failed to save area');
    } finally {
      setIsLoader(false);
    }
  };

  const handleEdit = (item) => {
    setEditingItem(item);
    setFormData({
      name: item.name,
      description: item.description || '',
      maxMarks: item.maxMarks || 100,
      gradingType: item.gradingType || 'marks',
      isActive: item.isActive !== false,
      category: item.category
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this area?')) {
      return;
    }

    try {
      if (activeTab === 'scholastic') {
        setScholasticAreas(prev => prev.filter(item => item.id !== id));
      } else {
        setCoScholasticAreas(prev => prev.filter(item => item.id !== id));
      }
      toast.success('Area deleted successfully!');
    } catch (error) {
      console.error('Error deleting area:', error);
      toast.error('Failed to delete area');
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      maxMarks: 100,
      gradingType: 'marks',
      isActive: true,
      category: activeTab
    });
    setEditingItem(null);
    setIsModalOpen(false);
  };

  const currentAreas = activeTab === 'scholastic' ? scholasticAreas : coScholasticAreas;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-6">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mb-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <FiSettings className="text-indigo-600" />
              Scholastic & Co-Scholastic Management
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              Create and manage assessment areas for comprehensive evaluation
            </p>
          </div>
          <button
            onClick={() => {
              setActiveTab(activeTab);
              setIsModalOpen(true);
            }}
            className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors"
          >
            <FiPlus /> Add New Area
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg mb-6">
        <div className="flex border-b border-gray-200 dark:border-gray-700">
          <button
            onClick={() => setActiveTab('scholastic')}
            className={`flex-1 px-6 py-4 text-center font-medium transition-colors ${
              activeTab === 'scholastic'
                ? 'text-indigo-600 border-b-2 border-indigo-600 bg-indigo-50 dark:bg-indigo-900/20'
                : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'
            }`}
          >
            <FiBookOpen className="inline mr-2" />
            Scholastic Areas ({scholasticAreas.length})
          </button>
          <button
            onClick={() => setActiveTab('co-scholastic')}
            className={`flex-1 px-6 py-4 text-center font-medium transition-colors ${
              activeTab === 'co-scholastic'
                ? 'text-indigo-600 border-b-2 border-indigo-600 bg-indigo-50 dark:bg-indigo-900/20'
                : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'
            }`}
          >
            <FiAward className="inline mr-2" />
            Co-Scholastic Areas ({coScholasticAreas.length})
          </button>
        </div>
      </div>

      {/* Areas List */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg">
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            {activeTab === 'scholastic' ? 'Scholastic' : 'Co-Scholastic'} Areas
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            {activeTab === 'scholastic' 
              ? 'Academic subjects and their assessment criteria'
              : 'Life skills and personality development areas'
            }
          </p>
        </div>

        <div className="p-6">
          {currentAreas.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-gray-400 text-6xl mb-4">
                {activeTab === 'scholastic' ? <FiBookOpen /> : <FiAward />}
              </div>
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                No {activeTab === 'scholastic' ? 'Scholastic' : 'Co-Scholastic'} Areas
              </h3>
              <p className="text-gray-600 dark:text-gray-400 mb-4">
                Get started by adding your first {activeTab === 'scholastic' ? 'scholastic' : 'co-scholastic'} area.
              </p>
              <button
                onClick={() => setIsModalOpen(true)}
                className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors"
              >
                Add First Area
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {currentAreas.map((area) => (
                <motion.div
                  key={area.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4 border border-gray-200 dark:border-gray-600"
                >
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex items-center gap-2">
                      {activeTab === 'scholastic' ? (
                        <FiBookOpen className="text-indigo-600" />
                      ) : (
                        <FiAward className="text-green-600" />
                      )}
                      <h3 className="font-semibold text-gray-900 dark:text-white">
                        {area.name}
                      </h3>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleEdit(area)}
                        className="text-blue-600 hover:text-blue-800 transition-colors"
                      >
                        <FiEdit3 size={16} />
                      </button>
                      <button
                        onClick={() => handleDelete(area.id)}
                        className="text-red-600 hover:text-red-800 transition-colors"
                      >
                        <FiTrash2 size={16} />
                      </button>
                    </div>
                  </div>
                  
                  {area.description && (
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                      {area.description}
                    </p>
                  )}
                  
                  <div className="flex justify-between items-center text-sm">
                    <span className={`px-2 py-1 rounded-full text-xs ${
                      area.gradingType === 'marks' 
                        ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                        : 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                    }`}>
                      {area.gradingType === 'marks' ? `Max: ${area.maxMarks}` : 'Grade Based'}
                    </span>
                    <span className={`px-2 py-1 rounded-full text-xs ${
                      area.isActive 
                        ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                        : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                    }`}>
                      {area.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Modal for Add/Edit */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto"
          >
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  {editingItem ? 'Edit' : 'Add'} {activeTab === 'scholastic' ? 'Scholastic' : 'Co-Scholastic'} Area
                </h3>
                <button
                  onClick={resetForm}
                  className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
                >
                  <FiX size={20} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Name *
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:text-white"
                    placeholder="Enter area name"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Description
                  </label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:text-white"
                    placeholder="Enter description (optional)"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Grading Type
                  </label>
                  <select
                    name="gradingType"
                    value={formData.gradingType}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:text-white"
                  >
                    <option value="marks">Marks Based</option>
                    <option value="grades">Grade Based (A+, A, B+, etc.)</option>
                  </select>
                </div>

                {formData.gradingType === 'marks' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Maximum Marks
                    </label>
                    <input
                      type="number"
                      name="maxMarks"
                      value={formData.maxMarks}
                      onChange={handleInputChange}
                      min="1"
                      max="1000"
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:text-white"
                      placeholder="Enter maximum marks"
                    />
                  </div>
                )}

                <div className="flex items-center">
                  <input
                    type="checkbox"
                    name="isActive"
                    checked={formData.isActive}
                    onChange={handleInputChange}
                    className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                  />
                  <label className="ml-2 block text-sm text-gray-700 dark:text-gray-300">
                    Active (available for assessment)
                  </label>
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    type="submit"
                    className="flex-1 bg-indigo-600 text-white py-2 px-4 rounded-lg hover:bg-indigo-700 transition-colors flex items-center justify-center gap-2"
                  >
                    <FiSave size={16} />
                    {editingItem ? 'Update' : 'Create'} Area
                  </button>
                  <button
                    type="button"
                    onClick={resetForm}
                    className="px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default ScholasticManagement;
