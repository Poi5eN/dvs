import React, { useState, useEffect } from 'react';
import { useStateContext } from '../../contexts/ContextProvider';
import Chart from 'react-apexcharts';
import { toast } from 'react-toastify';

const SmartStudentTracker = () => {
  const { currentColor, currentMode } = useStateContext();
  const [students, setStudents] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [trackingData, setTrackingData] = useState({});
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(false);
  const user = JSON.parse(localStorage.getItem("user"));

  // Generate sample student data with AI insights
  useEffect(() => {
    const generateStudentData = () => {
      const sampleStudents = [
        {
          id: 1,
          name: 'Aarav Sharma',
          avatar: '👦',
          overallGrade: 'A-',
          trend: 'improving',
          riskLevel: 'low',
          strengths: ['Mathematics', 'Science'],
          challenges: ['English Writing'],
          lastActivity: '2 hours ago'
        },
        {
          id: 2,
          name: 'Priya Patel',
          avatar: '👧',
          overallGrade: 'B+',
          trend: 'stable',
          riskLevel: 'low',
          strengths: ['English', 'Art'],
          challenges: ['Mathematics'],
          lastActivity: '1 day ago'
        },
        {
          id: 3,
          name: 'Rohan Kumar',
          avatar: '👦',
          overallGrade: 'C+',
          trend: 'declining',
          riskLevel: 'medium',
          strengths: ['Physical Education'],
          challenges: ['Science', 'Mathematics'],
          lastActivity: '3 days ago'
        },
        {
          id: 4,
          name: 'Ananya Singh',
          avatar: '👧',
          overallGrade: 'A+',
          trend: 'improving',
          riskLevel: 'low',
          strengths: ['All Subjects'],
          challenges: ['Time Management'],
          lastActivity: '30 minutes ago'
        },
        {
          id: 5,
          name: 'Vikram Gupta',
          avatar: '👦',
          overallGrade: 'D+',
          trend: 'declining',
          riskLevel: 'high',
          strengths: ['Creative Arts'],
          challenges: ['Core Subjects', 'Attendance'],
          lastActivity: '1 week ago'
        }
      ];

      setStudents(sampleStudents);
      generateAlerts(sampleStudents);
    };

    generateStudentData();
  }, []);

  const generateAlerts = (studentData) => {
    const newAlerts = [];
    
    studentData.forEach(student => {
      if (student.riskLevel === 'high') {
        newAlerts.push({
          id: `alert-${student.id}`,
          type: 'urgent',
          student: student.name,
          message: `${student.name} needs immediate attention - declining performance and poor attendance`,
          action: 'Schedule parent meeting',
          priority: 'high'
        });
      }
      
      if (student.riskLevel === 'medium') {
        newAlerts.push({
          id: `alert-${student.id}-2`,
          type: 'warning',
          student: student.name,
          message: `${student.name} showing signs of struggle in core subjects`,
          action: 'Provide additional support',
          priority: 'medium'
        });
      }
      
      if (student.trend === 'improving' && student.overallGrade.includes('A')) {
        newAlerts.push({
          id: `alert-${student.id}-3`,
          type: 'positive',
          student: student.name,
          message: `${student.name} showing excellent progress - consider advanced challenges`,
          action: 'Provide enrichment activities',
          priority: 'low'
        });
      }
    });

    setAlerts(newAlerts);
  };

  const generateProgressChart = (student) => {
    const progressData = {
      series: [{
        name: 'Academic Performance',
        data: [75, 78, 82, 79, 85, 88, student.overallGrade === 'A+' ? 95 : 
               student.overallGrade === 'A' ? 90 :
               student.overallGrade === 'A-' ? 87 :
               student.overallGrade === 'B+' ? 83 :
               student.overallGrade === 'B' ? 80 :
               student.overallGrade === 'C+' ? 75 : 65]
      }],
      options: {
        chart: {
          type: 'line',
          height: 200,
          background: 'transparent',
          toolbar: { show: false }
        },
        theme: {
          mode: currentMode === 'Dark' ? 'dark' : 'light'
        },
        colors: [currentColor],
        stroke: {
          curve: 'smooth',
          width: 3
        },
        xaxis: {
          categories: ['Week 1', 'Week 2', 'Week 3', 'Week 4', 'Week 5', 'Week 6', 'Week 7']
        },
        yaxis: {
          min: 0,
          max: 100,
          title: { text: 'Performance %' }
        },
        grid: {
          borderColor: currentMode === 'Dark' ? '#374151' : '#e5e7eb'
        }
      }
    };

    return progressData;
  };

  const generateSubjectBreakdown = (student) => {
    const subjects = ['Math', 'Science', 'English', 'Social', 'Hindi'];
    const scores = subjects.map(() => Math.floor(Math.random() * 30) + 70);
    
    return {
      series: scores,
      options: {
        chart: {
          type: 'radar',
          height: 300
        },
        theme: {
          mode: currentMode === 'Dark' ? 'dark' : 'light'
        },
        colors: [currentColor],
        labels: subjects,
        plotOptions: {
          radar: {
            size: 100,
            polygons: {
              strokeColors: currentMode === 'Dark' ? '#374151' : '#e5e7eb',
              fill: {
                colors: ['transparent']
              }
            }
          }
        },
        yaxis: {
          min: 0,
          max: 100
        }
      }
    };
  };

  const handleStudentSelect = (student) => {
    setLoading(true);
    setSelectedStudent(student);
    
    setTimeout(() => {
      setTrackingData({
        progress: generateProgressChart(student),
        subjects: generateSubjectBreakdown(student)
      });
      setLoading(false);
    }, 1000);
  };

  const handleActionClick = (alert) => {
    toast.success(`Action initiated: ${alert.action} for ${alert.student}`);
  };

  const getRiskColor = (level) => {
    switch (level) {
      case 'high': return 'text-red-600 bg-red-100 dark:bg-red-900/30 dark:text-red-400';
      case 'medium': return 'text-yellow-600 bg-yellow-100 dark:bg-yellow-900/30 dark:text-yellow-400';
      default: return 'text-green-600 bg-green-100 dark:bg-green-900/30 dark:text-green-400';
    }
  };

  const getTrendIcon = (trend) => {
    switch (trend) {
      case 'improving': return '📈';
      case 'declining': return '📉';
      default: return '➡️';
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-xl font-bold text-gray-900 dark:text-white flex items-center">
            📊 Smart Student Progress Tracker
          </h3>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            AI-powered individual student monitoring and insights
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 bg-indigo-500 rounded-full animate-pulse"></div>
          <span className="text-sm text-indigo-600 dark:text-indigo-400 font-medium">Live Tracking</span>
        </div>
      </div>

      {/* AI Alerts */}
      <div className="mb-6">
        <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
          🚨 AI-Generated Alerts
        </h4>
        <div className="space-y-2 max-h-32 overflow-y-auto">
          {alerts.slice(0, 3).map((alert) => (
            <div
              key={alert.id}
              className={`p-3 rounded-lg border-l-4 ${
                alert.type === 'urgent' ? 'bg-red-50 dark:bg-red-900/20 border-red-500' :
                alert.type === 'warning' ? 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-500' :
                'bg-green-50 dark:bg-green-900/20 border-green-500'
              }`}
            >
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900 dark:text-white">
                    {alert.message}
                  </p>
                  <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                    Recommended: {alert.action}
                  </p>
                </div>
                <button
                  onClick={() => handleActionClick(alert)}
                  className="ml-3 text-xs bg-blue-600 hover:bg-blue-700 text-white px-2 py-1 rounded transition-colors"
                >
                  Take Action
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Student Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Student List */}
        <div>
          <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
            👥 Student Overview
          </h4>
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {students.map((student) => (
              <div
                key={student.id}
                onClick={() => handleStudentSelect(student)}
                className={`p-4 rounded-lg border cursor-pointer transition-all hover:shadow-md ${
                  selectedStudent?.id === student.id
                    ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                    : 'border-gray-200 dark:border-gray-600 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-3">
                    <span className="text-2xl">{student.avatar}</span>
                    <div>
                      <h5 className="font-medium text-gray-900 dark:text-white">
                        {student.name}
                      </h5>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        Last active: {student.lastActivity}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center space-x-2">
                      <span className="text-lg font-bold text-gray-900 dark:text-white">
                        {student.overallGrade}
                      </span>
                      <span className="text-lg">{getTrendIcon(student.trend)}</span>
                    </div>
                    <span className={`text-xs px-2 py-1 rounded-full ${getRiskColor(student.riskLevel)}`}>
                      {student.riskLevel} risk
                    </span>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="text-gray-600 dark:text-gray-400">Strengths:</span>
                    <p className="text-green-600 dark:text-green-400">{student.strengths.join(', ')}</p>
                  </div>
                  <div>
                    <span className="text-gray-600 dark:text-gray-400">Challenges:</span>
                    <p className="text-orange-600 dark:text-orange-400">{student.challenges.join(', ')}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Student Details */}
        <div>
          {selectedStudent ? (
            <div>
              <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
                📈 {selectedStudent.name}'s Progress
              </h4>
              
              {loading ? (
                <div className="flex items-center justify-center h-64">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                  <span className="ml-3 text-gray-600 dark:text-gray-400">Loading analytics...</span>
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Progress Chart */}
                  <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                    <h5 className="font-medium text-gray-900 dark:text-white mb-3">
                      📊 Performance Trend
                    </h5>
                    {trackingData.progress && (
                      <Chart
                        options={trackingData.progress.options}
                        series={trackingData.progress.series}
                        type="line"
                        height={200}
                      />
                    )}
                  </div>

                  {/* Subject Breakdown */}
                  <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                    <h5 className="font-medium text-gray-900 dark:text-white mb-3">
                      🎯 Subject Performance
                    </h5>
                    {trackingData.subjects && (
                      <Chart
                        options={trackingData.subjects.options}
                        series={trackingData.subjects.series}
                        type="radar"
                        height={250}
                      />
                    )}
                  </div>

                  {/* AI Recommendations */}
                  <div className="bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-lg p-4 border border-purple-200 dark:border-purple-700">
                    <h5 className="font-medium text-gray-900 dark:text-white mb-3 flex items-center">
                      🤖 AI Recommendations
                    </h5>
                    <div className="space-y-2 text-sm">
                      <div className="flex items-start space-x-2">
                        <span>💡</span>
                        <p className="text-gray-700 dark:text-gray-300">
                          Focus on {selectedStudent.challenges[0]} with additional practice sessions
                        </p>
                      </div>
                      <div className="flex items-start space-x-2">
                        <span>🎯</span>
                        <p className="text-gray-700 dark:text-gray-300">
                          Leverage strength in {selectedStudent.strengths[0]} for cross-subject learning
                        </p>
                      </div>
                      <div className="flex items-start space-x-2">
                        <span>📅</span>
                        <p className="text-gray-700 dark:text-gray-300">
                          Schedule weekly check-ins to monitor progress
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center justify-center h-64 bg-gray-50 dark:bg-gray-700 rounded-lg">
              <div className="text-center">
                <span className="text-4xl mb-4 block">👆</span>
                <p className="text-gray-600 dark:text-gray-400">
                  Select a student to view detailed progress analytics
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="mt-6 pt-4 border-t border-gray-200 dark:border-gray-600">
        <p className="text-xs text-gray-500 dark:text-gray-400 text-center">
          🔍 AI tracking analyzes patterns in attendance, performance, and engagement to provide actionable insights
        </p>
      </div>
    </div>
  );
};

export default SmartStudentTracker;
