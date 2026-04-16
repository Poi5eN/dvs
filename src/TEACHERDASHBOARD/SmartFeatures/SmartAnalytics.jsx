import React, { useState, useEffect } from 'react';
import { useStateContext } from '../../contexts/ContextProvider';
import Chart from 'react-apexcharts';

const SmartAnalytics = () => {
  const { currentColor, currentMode } = useStateContext();
  const [analyticsData, setAnalyticsData] = useState({});
  const [loading, setLoading] = useState(true);
  const [selectedMetric, setSelectedMetric] = useState('performance');

  // Generate smart analytics data
  useEffect(() => {
    const generateAnalytics = () => {
      const performanceData = {
        series: [{
          name: 'Class Average',
          data: [78, 82, 85, 79, 88, 91, 87]
        }, {
          name: 'School Average',
          data: [75, 79, 82, 77, 84, 87, 83]
        }],
        options: {
          chart: {
            type: 'line',
            height: 350,
            background: 'transparent',
            toolbar: { show: false }
          },
          theme: {
            mode: currentMode === 'Dark' ? 'dark' : 'light'
          },
          colors: [currentColor, '#94a3b8'],
          stroke: {
            curve: 'smooth',
            width: 3
          },
          xaxis: {
            categories: ['Week 1', 'Week 2', 'Week 3', 'Week 4', 'Week 5', 'Week 6', 'Week 7']
          },
          yaxis: {
            title: { text: 'Performance Score' }
          },
          grid: {
            borderColor: currentMode === 'Dark' ? '#374151' : '#e5e7eb'
          }
        }
      };

      const attendanceData = {
        series: [92, 8],
        options: {
          chart: {
            type: 'donut',
            height: 300
          },
          theme: {
            mode: currentMode === 'Dark' ? 'dark' : 'light'
          },
          colors: ['#10b981', '#ef4444'],
          labels: ['Present', 'Absent'],
          legend: {
            position: 'bottom'
          },
          plotOptions: {
            pie: {
              donut: {
                size: '70%',
                labels: {
                  show: true,
                  total: {
                    show: true,
                    label: 'Attendance',
                    formatter: () => '92%'
                  }
                }
              }
            }
          }
        }
      };

      const subjectData = {
        series: [{
          data: [85, 78, 92, 88, 76]
        }],
        options: {
          chart: {
            type: 'bar',
            height: 300,
            background: 'transparent'
          },
          theme: {
            mode: currentMode === 'Dark' ? 'dark' : 'light'
          },
          colors: [currentColor],
          plotOptions: {
            bar: {
              borderRadius: 8,
              horizontal: true
            }
          },
          xaxis: {
            categories: ['Mathematics', 'Science', 'English', 'Social Studies', 'Hindi']
          },
          grid: {
            borderColor: currentMode === 'Dark' ? '#374151' : '#e5e7eb'
          }
        }
      };

      setAnalyticsData({
        performance: performanceData,
        attendance: attendanceData,
        subjects: subjectData
      });
      setLoading(false);
    };

    setTimeout(generateAnalytics, 1000);
  }, [currentColor, currentMode]);

  const metrics = [
    { id: 'performance', label: 'Performance Trends', icon: '📈' },
    { id: 'attendance', label: 'Attendance Overview', icon: '👥' },
    { id: 'subjects', label: 'Subject Analysis', icon: '📚' }
  ];

  const insights = [
    {
      title: 'Performance Improvement',
      description: 'Your class average has improved by 13% over the last 7 weeks',
      type: 'positive',
      icon: '🎯'
    },
    {
      title: 'Attendance Alert',
      description: '3 students have attendance below 75% - consider intervention',
      type: 'warning',
      icon: '⚠️'
    },
    {
      title: 'Subject Strength',
      description: 'English scores are consistently above school average',
      type: 'positive',
      icon: '🌟'
    },
    {
      title: 'Improvement Area',
      description: 'Hindi subject needs additional focus and practice sessions',
      type: 'info',
      icon: '💡'
    }
  ];

  const automatedRecommendations = [
    {
      title: 'Schedule Extra Hindi Classes',
      description: 'Based on performance data, schedule 2 additional Hindi sessions this week',
      priority: 'high',
      action: 'Schedule Now'
    },
    {
      title: 'Parent Meeting for Low Attendance',
      description: 'Arrange meetings with parents of students having <75% attendance',
      priority: 'medium',
      action: 'Send Invites'
    },
    {
      title: 'Celebrate English Achievement',
      description: 'Recognize students for excellent English performance this month',
      priority: 'low',
      action: 'Plan Event'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-xl font-bold text-gray-900 dark:text-white flex items-center">
              📊 Smart Analytics Dashboard
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              AI-powered insights for data-driven teaching
            </p>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-blue-500 rounded-full animate-pulse"></div>
            <span className="text-sm text-blue-600 dark:text-blue-400 font-medium">Live Data</span>
          </div>
        </div>

        {/* Metric Selector */}
        <div className="flex space-x-1 bg-gray-100 dark:bg-gray-700 rounded-lg p-1">
          {metrics.map((metric) => (
            <button
              key={metric.id}
              onClick={() => setSelectedMetric(metric.id)}
              className={`flex-1 flex items-center justify-center space-x-2 py-2 px-4 rounded-md transition-all duration-200 ${
                selectedMetric === metric.id
                  ? 'bg-white dark:bg-gray-600 text-blue-600 dark:text-blue-400 shadow-sm'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
              }`}
            >
              <span>{metric.icon}</span>
              <span className="text-sm font-medium hidden sm:block">{metric.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Chart Section */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <span className="ml-3 text-gray-600 dark:text-gray-400">Loading analytics...</span>
          </div>
        ) : (
          <div>
            <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              {metrics.find(m => m.id === selectedMetric)?.label}
            </h4>
            {selectedMetric === 'performance' && analyticsData.performance && (
              <Chart
                options={analyticsData.performance.options}
                series={analyticsData.performance.series}
                type="line"
                height={350}
              />
            )}
            {selectedMetric === 'attendance' && analyticsData.attendance && (
              <Chart
                options={analyticsData.attendance.options}
                series={analyticsData.attendance.series}
                type="donut"
                height={300}
              />
            )}
            {selectedMetric === 'subjects' && analyticsData.subjects && (
              <Chart
                options={analyticsData.subjects.options}
                series={analyticsData.subjects.series}
                type="bar"
                height={300}
              />
            )}
          </div>
        )}
      </div>

      {/* Insights and Recommendations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* AI Insights */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
          <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
            🧠 AI Insights
          </h4>
          <div className="space-y-3">
            {insights.map((insight, index) => (
              <div
                key={index}
                className={`p-3 rounded-lg border-l-4 ${
                  insight.type === 'positive' ? 'bg-green-50 dark:bg-green-900/20 border-green-500' :
                  insight.type === 'warning' ? 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-500' :
                  'bg-blue-50 dark:bg-blue-900/20 border-blue-500'
                }`}
              >
                <div className="flex items-start space-x-3">
                  <span className="text-lg">{insight.icon}</span>
                  <div>
                    <h5 className="font-medium text-gray-900 dark:text-white">{insight.title}</h5>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{insight.description}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Automated Recommendations */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
          <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
            🤖 Smart Recommendations
          </h4>
          <div className="space-y-3">
            {automatedRecommendations.map((rec, index) => (
              <div key={index} className="p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-1">
                      <h5 className="font-medium text-gray-900 dark:text-white">{rec.title}</h5>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        rec.priority === 'high' ? 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400' :
                        rec.priority === 'medium' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400' :
                        'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                      }`}>
                        {rec.priority}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">{rec.description}</p>
                  </div>
                  <button className="ml-3 bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded text-sm transition-colors">
                    {rec.action}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SmartAnalytics;
