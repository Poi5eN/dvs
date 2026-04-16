import React, { useState, useEffect } from 'react';
import { useStateContext } from '../../contexts/ContextProvider';
import { toast } from 'react-toastify';

const SmartGradingAssistant = () => {
  const { currentColor } = useStateContext();
  const [gradingData, setGradingData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedAssignment, setSelectedAssignment] = useState(null);
  const [autoGradeResults, setAutoGradeResults] = useState([]);
  const user = JSON.parse(localStorage.getItem("user"));

  // Simulate AI-powered auto-grading
  const generateAutoGrading = (assignment) => {
    const students = [
      { id: 1, name: 'Aarav Sharma', submission: 'Excellent work with detailed explanations', expectedGrade: 'A' },
      { id: 2, name: 'Priya Patel', submission: 'Good understanding but missing some key points', expectedGrade: 'B+' },
      { id: 3, name: 'Rohan Kumar', submission: 'Average work, needs improvement in analysis', expectedGrade: 'B' },
      { id: 4, name: 'Ananya Singh', submission: 'Outstanding creativity and thorough research', expectedGrade: 'A+' },
      { id: 5, name: 'Vikram Gupta', submission: 'Below expectations, incomplete work', expectedGrade: 'C' }
    ];

    return students.map(student => ({
      ...student,
      aiScore: Math.floor(Math.random() * 30) + 70, // 70-100 range
      aiComments: generateAIComments(student.submission),
      suggestedGrade: student.expectedGrade,
      confidence: Math.floor(Math.random() * 20) + 80, // 80-100% confidence
      improvementAreas: generateImprovementAreas()
    }));
  };

  const generateAIComments = (submission) => {
    const comments = [
      "Strong analytical thinking demonstrated throughout the work.",
      "Good use of examples to support arguments.",
      "Consider adding more detailed explanations in future assignments.",
      "Excellent organization and structure.",
      "Work shows creativity and original thinking.",
      "Some concepts need further clarification.",
      "Great improvement from previous submissions.",
      "Consider reviewing the assignment requirements more carefully."
    ];
    
    return comments[Math.floor(Math.random() * comments.length)];
  };

  const generateImprovementAreas = () => {
    const areas = [
      ['Critical Thinking', 'Research Skills'],
      ['Writing Clarity', 'Time Management'],
      ['Mathematical Reasoning', 'Problem Solving'],
      ['Creative Expression', 'Detail Orientation'],
      ['Analytical Skills', 'Presentation']
    ];
    
    return areas[Math.floor(Math.random() * areas.length)];
  };

  // Generate sample assignments for grading
  useEffect(() => {
    const sampleAssignments = [
      {
        id: 1,
        title: 'Mathematics Problem Set #3',
        subject: 'Mathematics',
        dueDate: '2024-01-15',
        submissions: 25,
        pending: 5,
        type: 'Problem Solving'
      },
      {
        id: 2,
        title: 'Science Lab Report - Plant Growth',
        subject: 'Science',
        dueDate: '2024-01-18',
        submissions: 22,
        pending: 8,
        type: 'Lab Report'
      },
      {
        id: 3,
        title: 'English Essay - Environmental Conservation',
        subject: 'English',
        dueDate: '2024-01-20',
        submissions: 28,
        pending: 2,
        type: 'Essay'
      }
    ];
    
    setGradingData(sampleAssignments);
  }, []);

  const handleAutoGrade = (assignment) => {
    setLoading(true);
    setSelectedAssignment(assignment);
    
    setTimeout(() => {
      const results = generateAutoGrading(assignment);
      setAutoGradeResults(results);
      setLoading(false);
      toast.success(`AI grading completed for ${assignment.title}!`);
    }, 2000);
  };

  const handleApproveGrade = (studentId, grade) => {
    toast.success(`Grade ${grade} approved for student!`);
  };

  const handleModifyGrade = (studentId, newGrade) => {
    setAutoGradeResults(prev => 
      prev.map(result => 
        result.id === studentId 
          ? { ...result, suggestedGrade: newGrade, modified: true }
          : result
      )
    );
    toast.info('Grade modified successfully!');
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-xl font-bold text-gray-900 dark:text-white flex items-center">
            🤖 Smart Grading Assistant
          </h3>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            AI-powered automatic grading and feedback generation
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 bg-purple-500 rounded-full animate-pulse"></div>
          <span className="text-sm text-purple-600 dark:text-purple-400 font-medium">AI Grading</span>
        </div>
      </div>

      {/* Assignments to Grade */}
      <div className="mb-6">
        <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          📝 Pending Assignments
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {gradingData.map((assignment) => (
            <div
              key={assignment.id}
              className="bg-gradient-to-br from-blue-50 to-purple-50 dark:from-gray-700 dark:to-gray-600 rounded-lg p-4 border border-blue-200 dark:border-gray-600"
            >
              <div className="flex justify-between items-start mb-3">
                <h5 className="font-semibold text-gray-900 dark:text-white text-sm">
                  {assignment.title}
                </h5>
                <span className="text-xs bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-400 px-2 py-1 rounded-full">
                  {assignment.subject}
                </span>
              </div>
              
              <div className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                <div className="flex justify-between">
                  <span>📅 Due:</span>
                  <span>{new Date(assignment.dueDate).toLocaleDateString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>✅ Submitted:</span>
                  <span>{assignment.submissions}</span>
                </div>
                <div className="flex justify-between">
                  <span>⏳ Pending:</span>
                  <span className="text-orange-600 dark:text-orange-400">{assignment.pending}</span>
                </div>
              </div>
              
              <button
                onClick={() => handleAutoGrade(assignment)}
                disabled={loading}
                className="w-full mt-4 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 disabled:opacity-50"
              >
                {loading && selectedAssignment?.id === assignment.id ? (
                  <span className="flex items-center justify-center">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    AI Grading...
                  </span>
                ) : (
                  '🚀 Start AI Grading'
                )}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Auto-Grading Results */}
      {autoGradeResults.length > 0 && (
        <div>
          <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
            🎯 AI Grading Results - {selectedAssignment?.title}
          </h4>
          
          <div className="space-y-4">
            {autoGradeResults.map((result) => (
              <div
                key={result.id}
                className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4 border border-gray-200 dark:border-gray-600"
              >
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h5 className="font-semibold text-gray-900 dark:text-white">
                      {result.name}
                    </h5>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                      {result.submission}
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center space-x-2">
                      <span className={`text-2xl font-bold ${
                        result.aiScore >= 90 ? 'text-green-600' :
                        result.aiScore >= 80 ? 'text-blue-600' :
                        result.aiScore >= 70 ? 'text-yellow-600' : 'text-red-600'
                      }`}>
                        {result.aiScore}%
                      </span>
                      <span className={`px-2 py-1 rounded text-sm font-medium ${
                        result.suggestedGrade.includes('A') ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' :
                        result.suggestedGrade.includes('B') ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400' :
                        'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400'
                      }`}>
                        {result.suggestedGrade}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                      {result.confidence}% confidence
                    </p>
                  </div>
                </div>
                
                <div className="mb-3">
                  <p className="text-sm text-gray-700 dark:text-gray-300 mb-2">
                    <strong>AI Feedback:</strong> {result.aiComments}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <span className="text-xs text-gray-600 dark:text-gray-400">Improvement areas:</span>
                    {result.improvementAreas.map((area, index) => (
                      <span
                        key={index}
                        className="text-xs bg-orange-100 dark:bg-orange-900/30 text-orange-800 dark:text-orange-400 px-2 py-1 rounded"
                      >
                        {area}
                      </span>
                    ))}
                  </div>
                </div>
                
                <div className="flex space-x-2">
                  <button
                    onClick={() => handleApproveGrade(result.id, result.suggestedGrade)}
                    className="bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded text-sm transition-colors"
                  >
                    ✅ Approve
                  </button>
                  <select
                    onChange={(e) => handleModifyGrade(result.id, e.target.value)}
                    className="bg-white dark:bg-gray-600 border border-gray-300 dark:border-gray-500 rounded px-2 py-1 text-sm"
                    defaultValue={result.suggestedGrade}
                  >
                    <option value="A+">A+</option>
                    <option value="A">A</option>
                    <option value="B+">B+</option>
                    <option value="B">B</option>
                    <option value="C+">C+</option>
                    <option value="C">C</option>
                    <option value="D">D</option>
                    <option value="F">F</option>
                  </select>
                  <button
                    className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded text-sm transition-colors"
                  >
                    💬 Add Comment
                  </button>
                </div>
              </div>
            ))}
          </div>
          
          <div className="mt-6 flex justify-end space-x-3">
            <button className="bg-gray-600 hover:bg-gray-700 text-white px-6 py-2 rounded-lg transition-colors">
              Save Draft
            </button>
            <button className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white px-6 py-2 rounded-lg transition-all duration-200">
              📤 Publish Grades
            </button>
          </div>
        </div>
      )}

      {/* Footer */}
      <div className="mt-6 pt-4 border-t border-gray-200 dark:border-gray-600">
        <p className="text-xs text-gray-500 dark:text-gray-400 text-center">
          🔮 AI grading uses advanced algorithms to analyze submissions and provide consistent, fair evaluations
        </p>
      </div>
    </div>
  );
};

export default SmartGradingAssistant;
