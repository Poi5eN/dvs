import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from 'framer-motion';
import { FiGrid, FiList, FiPlus, FiSettings, FiEdit3, FiBarChart2 } from 'react-icons/fi';
import { useStateContext } from "../../contexts/ContextProvider";
import ExamManagement from "./Modern/ExamManagement";
import MarksEntrySystem from "./Modern/MarksEntrySystem";
import ReportGenerationSystem from "./Modern/ReportGenerationSystem";
import AdmitCardSystem from "./Modern/AdmitCardSystem";
import ExamAnalytics from "./Modern/ExamAnalytics";
import GradingSystem from "./Modern/GradingSystem";
import CreateExam from "./CreateExam";
import ViewExam from "./AllExams/ViewExam";
import AdmitCardUi from "./AllExams/AdmidCardUi";
import ReportCard from "./ReportCard";
import MobileExamInterface from "../../components/Modern/MobileExamInterface";

const ExamSystem = () => {
  const { currentColor, screenSize } = useStateContext();
  const [activeView, setActiveView] = useState('modern');
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    setIsMobile(screenSize <= 768);
  }, [screenSize]);

  // If mobile, use the mobile interface
  if (isMobile) {
    return <MobileExamInterface userRole="admin" />;
  }

  const views = [
    {
      id: 'modern',
      label: 'Modern View',
      icon: FiGrid,
      component: <ExamManagement />
    },
    {
      id: 'create',
      label: 'Create Exam',
      icon: FiPlus,
      component: <CreateExam />
    },
    {
      id: 'marks',
      label: 'Enter Marks',
      icon: FiEdit3,
      component: <MarksEntrySystem />
    },
    {
      id: 'view',
      label: 'View Exams',
      icon: FiList,
      component: <ViewExam />
    },
    {
      id: 'admit',
      label: 'Admit Cards',
      icon: FiSettings,
      component: <AdmitCardSystem />
    },
    {
      id: 'report',
      label: 'Report Cards',
      icon: FiSettings,
      component: <ReportGenerationSystem />
    },
    {
      id: 'analytics',
      label: 'Analytics',
      icon: FiBarChart2,
      component: <ExamAnalytics />
    },
    {
      id: 'grading',
      label: 'Grading System',
      icon: FiSettings,
      component: <GradingSystem />
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header with View Switcher */}
      <div className="bg-white shadow-sm border-b border-gray-200 mb-6">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Exam Management System</h1>
              <p className="text-gray-600">Comprehensive exam management and administration</p>
            </div>
          </div>

          {/* View Tabs */}
          <div className="flex space-x-1 bg-gray-100 rounded-lg p-1 max-w-fit">
            {views.map(view => {
              const Icon = view.icon;
              return (
                <button
                  key={view.id}
                  onClick={() => setActiveView(view.id)}
                  className={`flex items-center px-4 py-2 rounded-md text-sm font-medium transition-all duration-200 ${
                    activeView === view.id
                      ? 'bg-white text-gray-900 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <Icon className="mr-2" />
                  {view.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Content */}
      <AnimatePresence mode="wait">
        {views.map(view => (
          activeView === view.id && (
            <motion.div
              key={view.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              {view.component}
            </motion.div>
          )
        ))}
      </AnimatePresence>
    </div>
  );
};

export default ExamSystem;
