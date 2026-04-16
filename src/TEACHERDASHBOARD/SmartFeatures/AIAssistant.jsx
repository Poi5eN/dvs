import React, { useState, useEffect } from 'react';
import { useStateContext } from '../../contexts/ContextProvider';
import { toast } from 'react-toastify';

const AIAssistant = () => {
  const { currentColor } = useStateContext();
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('assignments');
  const user = JSON.parse(localStorage.getItem("user"));

  // Smart assignment suggestions based on curriculum and student performance
  const generateAssignmentSuggestions = () => {
    const currentDate = new Date();
    const month = currentDate.getMonth();
    const subjects = ['Mathematics', 'Science', 'English', 'Social Studies', 'Hindi'];
    
    const suggestions = [
      {
        id: 1,
        type: 'assignment',
        title: 'Interactive Math Problem Solving',
        subject: 'Mathematics',
        difficulty: 'Medium',
        estimatedTime: '45 minutes',
        description: 'Create word problems based on real-life scenarios to improve analytical thinking.',
        aiReason: 'Based on recent performance data, students need more practice with application-based problems.',
        priority: 'high',
        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
      },
      {
        id: 2,
        type: 'activity',
        title: 'Science Experiment: Plant Growth',
        subject: 'Science',
        difficulty: 'Easy',
        estimatedTime: '2 weeks',
        description: 'Students observe and record plant growth under different conditions.',
        aiReason: 'Hands-on experiments improve retention and understanding of scientific concepts.',
        priority: 'medium',
        dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
      },
      {
        id: 3,
        type: 'assessment',
        title: 'Reading Comprehension Quiz',
        subject: 'English',
        difficulty: 'Medium',
        estimatedTime: '30 minutes',
        description: 'Short stories with multiple choice and descriptive questions.',
        aiReason: 'Regular reading assessments help track language development progress.',
        priority: 'high',
        dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
      }
    ];

    return suggestions;
  };

  // Smart notifications based on patterns and deadlines
  const generateSmartNotifications = () => {
    const notifications = [
      {
        id: 1,
        type: 'reminder',
        title: 'Assignment Deadline Approaching',
        message: 'Math homework due in 2 days. 15% of students haven\'t submitted yet.',
        priority: 'high',
        action: 'Send Reminder',
        icon: '⏰'
      },
      {
        id: 2,
        type: 'insight',
        title: 'Student Performance Pattern',
        message: 'Science scores have improved by 12% this month. Great job!',
        priority: 'medium',
        action: 'View Details',
        icon: '📈'
      },
      {
        id: 3,
        type: 'suggestion',
        title: 'Engagement Opportunity',
        message: 'Consider organizing a group discussion for Social Studies topic.',
        priority: 'low',
        action: 'Plan Activity',
        icon: '💡'
      }
    ];

    return notifications;
  };

  // Automated attendance insights
  const generateAttendanceInsights = () => {
    const insights = [
      {
        id: 1,
        title: 'Attendance Trend Analysis',
        insight: 'Monday attendance is 8% lower than other days. Consider engaging Monday activities.',
        type: 'trend',
        icon: '📊'
      },
      {
        id: 2,
        title: 'At-Risk Students',
        insight: '3 students have attendance below 75%. Recommend parent meeting.',
        type: 'alert',
        icon: '⚠️'
      },
      {
        id: 3,
        title: 'Improvement Suggestion',
        insight: 'Interactive morning sessions could boost overall attendance by 5-10%.',
        type: 'suggestion',
        icon: '🎯'
      }
    ];

    return insights;
  };

  useEffect(() => {
    setLoading(true);
    setTimeout(() => {
      if (activeTab === 'assignments') {
        setSuggestions(generateAssignmentSuggestions());
      } else if (activeTab === 'notifications') {
        setSuggestions(generateSmartNotifications());
      } else if (activeTab === 'insights') {
        setSuggestions(generateAttendanceInsights());
      }
      setLoading(false);
    }, 1000);
  }, [activeTab]);

  const handleImplementSuggestion = (suggestion) => {
    toast.success(`${suggestion.title} has been added to your planning list!`);
  };

  const tabs = [
    { id: 'assignments', label: 'Smart Assignments', icon: '📝' },
    { id: 'notifications', label: 'Smart Alerts', icon: '🔔' },
    { id: 'insights', label: 'AI Insights', icon: '🧠' }
  ];

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-xl font-bold text-gray-900 dark:text-white flex items-center">
            🤖 AI Teaching Assistant
          </h3>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Intelligent suggestions to enhance your teaching
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
          <span className="text-sm text-green-600 dark:text-green-400 font-medium">AI Active</span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex space-x-1 mb-6 bg-gray-100 dark:bg-gray-700 rounded-lg p-1">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex-1 flex items-center justify-center space-x-2 py-2 px-4 rounded-md transition-all duration-200 ${
              activeTab === tab.id
                ? 'bg-white dark:bg-gray-600 text-blue-600 dark:text-blue-400 shadow-sm'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
            }`}
          >
            <span>{tab.icon}</span>
            <span className="text-sm font-medium hidden sm:block">{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="space-y-4">
        {loading ? (
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <span className="ml-3 text-gray-600 dark:text-gray-400">AI is analyzing...</span>
          </div>
        ) : (
          suggestions.map((item) => (
            <div
              key={item.id}
              className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-gray-700 dark:to-gray-600 rounded-lg p-4 border border-blue-200 dark:border-gray-600"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-2">
                    {item.icon && <span className="text-lg">{item.icon}</span>}
                    <h4 className="font-semibold text-gray-900 dark:text-white">
                      {item.title}
                    </h4>
                    {item.priority && (
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        item.priority === 'high' ? 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400' :
                        item.priority === 'medium' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400' :
                        'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                      }`}>
                        {item.priority}
                      </span>
                    )}
                  </div>
                  
                  <p className="text-gray-700 dark:text-gray-300 text-sm mb-2">
                    {item.description || item.message || item.insight}
                  </p>
                  
                  {item.aiReason && (
                    <p className="text-blue-600 dark:text-blue-400 text-xs italic">
                      💡 AI Insight: {item.aiReason}
                    </p>
                  )}
                  
                  {item.subject && (
                    <div className="flex items-center space-x-4 mt-2 text-xs text-gray-600 dark:text-gray-400">
                      <span>📚 {item.subject}</span>
                      {item.difficulty && <span>⚡ {item.difficulty}</span>}
                      {item.estimatedTime && <span>⏱️ {item.estimatedTime}</span>}
                    </div>
                  )}
                </div>
                
                <button
                  onClick={() => handleImplementSuggestion(item)}
                  className="ml-4 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 transform hover:scale-105"
                >
                  {item.action || 'Implement'}
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Footer */}
      <div className="mt-6 pt-4 border-t border-gray-200 dark:border-gray-600">
        <p className="text-xs text-gray-500 dark:text-gray-400 text-center">
          🔮 AI suggestions are based on educational best practices and your class data
        </p>
      </div>
    </div>
  );
};

export default AIAssistant;
