import React, { useState } from 'react';
import { useStateContext } from '../../contexts/ContextProvider';
import AIAssistant from './AIAssistant';
import SmartAnalytics from './SmartAnalytics';
import SmartGradingAssistant from './SmartGradingAssistant';
import SmartParentCommunication from './SmartParentCommunication';
import AutomatedLessonPlanner from './AutomatedLessonPlanner';
import SmartStudentTracker from './SmartStudentTracker';

const AIFeaturesHub = () => {
  const { currentColor } = useStateContext();
  const [activeFeature, setActiveFeature] = useState('overview');

  const features = [
    {
      id: 'assistant',
      name: 'AI Teaching Assistant',
      icon: '🤖',
      description: 'Smart suggestions and automated notifications',
      component: <AIAssistant />,
      color: 'from-blue-500 to-purple-600'
    },
    {
      id: 'analytics',
      name: 'Smart Analytics',
      icon: '📊',
      description: 'Performance trends and insights',
      component: <SmartAnalytics />,
      color: 'from-green-500 to-teal-600'
    },
    {
      id: 'grading',
      name: 'Auto Grading',
      icon: '🎯',
      description: 'AI-powered assignment evaluation',
      component: <SmartGradingAssistant />,
      color: 'from-purple-500 to-pink-600'
    },
    {
      id: 'communication',
      name: 'Parent Communication',
      icon: '📱',
      description: 'Smart messaging templates',
      component: <SmartParentCommunication />,
      color: 'from-orange-500 to-red-600'
    },
    {
      id: 'planner',
      name: 'Lesson Planner',
      icon: '📋',
      description: 'Automated lesson planning',
      component: <AutomatedLessonPlanner />,
      color: 'from-indigo-500 to-blue-600'
    },
    {
      id: 'tracker',
      name: 'Student Tracker',
      icon: '📈',
      description: 'Individual progress monitoring',
      component: <SmartStudentTracker />,
      color: 'from-pink-500 to-rose-600'
    }
  ];

  const renderOverview = () => (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
          🚀 AI-Powered Teaching Hub
        </h1>
        <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
          Revolutionize your teaching experience with cutting-edge AI tools designed to enhance productivity, 
          improve student outcomes, and streamline classroom management.
        </p>
      </div>

      {/* Features Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {features.map((feature) => (
          <div
            key={feature.id}
            onClick={() => setActiveFeature(feature.id)}
            className="group cursor-pointer bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-6 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
          >
            <div className={`w-16 h-16 bg-gradient-to-br ${feature.color} rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300`}>
              <span className="text-2xl">{feature.icon}</span>
            </div>
            
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
              {feature.name}
            </h3>
            
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              {feature.description}
            </p>
            
            <div className="flex items-center text-blue-600 dark:text-blue-400 font-medium group-hover:text-blue-700 dark:group-hover:text-blue-300">
              <span>Explore Feature</span>
              <svg className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </div>
          </div>
        ))}
      </div>

      {/* Benefits Section */}
      <div className="mt-12 bg-gradient-to-br from-blue-50 to-purple-50 dark:from-gray-800 dark:to-gray-700 rounded-xl p-8 border border-blue-200 dark:border-gray-600">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6 text-center">
          🌟 Why Choose Our AI Features?
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="text-center">
            <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-lg flex items-center justify-center mx-auto mb-3">
              <span className="text-green-600 dark:text-green-400 text-xl">⚡</span>
            </div>
            <h3 className="font-semibold text-gray-900 dark:text-white mb-2">60% Time Savings</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">Automate routine tasks and focus on teaching</p>
          </div>
          
          <div className="text-center">
            <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center mx-auto mb-3">
              <span className="text-blue-600 dark:text-blue-400 text-xl">🔒</span>
            </div>
            <h3 className="font-semibold text-gray-900 dark:text-white mb-2">100% Private</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">All processing happens locally</p>
          </div>
          
          <div className="text-center">
            <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/30 rounded-lg flex items-center justify-center mx-auto mb-3">
              <span className="text-purple-600 dark:text-purple-400 text-xl">💰</span>
            </div>
            <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Completely Free</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">No subscriptions or hidden costs</p>
          </div>
          
          <div className="text-center">
            <div className="w-12 h-12 bg-orange-100 dark:bg-orange-900/30 rounded-lg flex items-center justify-center mx-auto mb-3">
              <span className="text-orange-600 dark:text-orange-400 text-xl">📈</span>
            </div>
            <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Better Outcomes</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">Data-driven insights improve results</p>
          </div>
        </div>
      </div>
    </div>
  );

  const activeFeatureData = features.find(f => f.id === activeFeature);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Navigation */}
        <div className="mb-6">
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setActiveFeature('overview')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                activeFeature === 'overview'
                  ? 'bg-blue-600 text-white'
                  : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
              }`}
            >
              🏠 Overview
            </button>
            
            {features.map((feature) => (
              <button
                key={feature.id}
                onClick={() => setActiveFeature(feature.id)}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  activeFeature === feature.id
                    ? 'bg-blue-600 text-white'
                    : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                }`}
              >
                {feature.icon} {feature.name}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
          {activeFeature === 'overview' ? (
            <div className="p-6">
              {renderOverview()}
            </div>
          ) : (
            <div className="p-6">
              {/* Feature Header */}
              <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-200 dark:border-gray-700">
                <div className="flex items-center space-x-3">
                  <div className={`w-12 h-12 bg-gradient-to-br ${activeFeatureData?.color} rounded-lg flex items-center justify-center`}>
                    <span className="text-xl">{activeFeatureData?.icon}</span>
                  </div>
                  <div>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                      {activeFeatureData?.name}
                    </h1>
                    <p className="text-gray-600 dark:text-gray-400">
                      {activeFeatureData?.description}
                    </p>
                  </div>
                </div>
                
                <button
                  onClick={() => setActiveFeature('overview')}
                  className="px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                >
                  ← Back to Overview
                </button>
              </div>
              
              {/* Feature Component */}
              <div>
                {activeFeatureData?.component}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AIFeaturesHub;
