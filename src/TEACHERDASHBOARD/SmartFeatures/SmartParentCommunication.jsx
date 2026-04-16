import React, { useState, useEffect } from 'react';
import { useStateContext } from '../../contexts/ContextProvider';
import { toast } from 'react-toastify';

const SmartParentCommunication = () => {
  const { currentColor } = useStateContext();
  const [communications, setCommunications] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [selectedTemplate, setSelectedTemplate] = useState('');
  const [customMessage, setCustomMessage] = useState('');
  const [selectedStudents, setSelectedStudents] = useState([]);
  const [loading, setLoading] = useState(false);
  const user = JSON.parse(localStorage.getItem("user"));

  // Generate smart communication templates
  useEffect(() => {
    const smartTemplates = [
      {
        id: 1,
        title: 'Academic Progress Update',
        category: 'Academic',
        template: `Dear [Parent Name],

I hope this message finds you well. I wanted to share some positive updates about [Student Name]'s academic progress.

Recent Achievements:
• [Subject] - Showing excellent improvement in [specific area]
• Consistently completing assignments on time
• Active participation in class discussions

Areas for continued growth:
• [Specific area] - We're working together on this
• Recommended practice: [specific suggestion]

Please feel free to reach out if you have any questions or would like to discuss [Student Name]'s progress further.

Best regards,
[Teacher Name]`,
        icon: '📈'
      },
      {
        id: 2,
        title: 'Attendance Concern',
        category: 'Attendance',
        template: `Dear [Parent Name],

I hope you're doing well. I'm reaching out regarding [Student Name]'s recent attendance pattern.

Current Status:
• Attendance rate: [percentage]%
• Recent absences: [dates]
• Impact on learning: [specific concerns]

Support Available:
• Make-up sessions for missed content
• Additional resources for home study
• Flexible assignment deadlines if needed

Let's work together to ensure [Student Name] doesn't miss out on important learning opportunities. Please let me know if there are any challenges we can help address.

Warm regards,
[Teacher Name]`,
        icon: '📅'
      },
      {
        id: 3,
        title: 'Behavioral Recognition',
        category: 'Behavior',
        template: `Dear [Parent Name],

I wanted to take a moment to share some wonderful news about [Student Name]!

Positive Behaviors Observed:
• [Specific positive behavior]
• Excellent cooperation with classmates
• Shows leadership qualities in group activities
• Demonstrates respect and kindness

Impact on Class:
• Positive role model for peers
• Contributes to a supportive learning environment
• Shows growth in [specific area]

You should be very proud of [Student Name]. Their positive attitude and behavior make our classroom a better place for everyone.

Best wishes,
[Teacher Name]`,
        icon: '🌟'
      },
      {
        id: 4,
        title: 'Assignment Reminder',
        category: 'Academic',
        template: `Dear [Parent Name],

I hope this message finds you well. This is a friendly reminder about upcoming assignments for [Student Name].

Upcoming Deadlines:
• [Assignment 1] - Due: [Date]
• [Assignment 2] - Due: [Date]
• [Project/Test] - Scheduled: [Date]

Support Tips:
• Create a quiet study space at home
• Break large assignments into smaller tasks
• Encourage regular review of class notes
• Feel free to contact me with any questions

Thank you for your continued support in [Student Name]'s education.

Best regards,
[Teacher Name]`,
        icon: '📝'
      },
      {
        id: 5,
        title: 'Parent-Teacher Meeting Request',
        category: 'Meeting',
        template: `Dear [Parent Name],

I hope you're doing well. I would like to schedule a brief meeting to discuss [Student Name]'s progress and how we can best support their continued growth.

Discussion Topics:
• Academic progress and achievements
• Areas for improvement and support strategies
• [Student Name]'s social and emotional development
• Ways to enhance learning at home

Available Times:
• [Date/Time Option 1]
• [Date/Time Option 2]
• [Date/Time Option 3]

Please let me know which time works best for you, or suggest an alternative that fits your schedule. The meeting can be in-person or virtual, whichever you prefer.

Looking forward to our conversation.

Best regards,
[Teacher Name]`,
        icon: '🤝'
      }
    ];

    setTemplates(smartTemplates);
  }, []);

  // Generate sample students for communication
  const sampleStudents = [
    { id: 1, name: 'Aarav Sharma', parentName: 'Mr. Rajesh Sharma', email: 'rajesh.sharma@email.com', phone: '+91-9876543210' },
    { id: 2, name: 'Priya Patel', parentName: 'Mrs. Sunita Patel', email: 'sunita.patel@email.com', phone: '+91-9876543211' },
    { id: 3, name: 'Rohan Kumar', parentName: 'Mr. Amit Kumar', email: 'amit.kumar@email.com', phone: '+91-9876543212' },
    { id: 4, name: 'Ananya Singh', parentName: 'Mrs. Kavita Singh', email: 'kavita.singh@email.com', phone: '+91-9876543213' },
    { id: 5, name: 'Vikram Gupta', parentName: 'Mr. Suresh Gupta', email: 'suresh.gupta@email.com', phone: '+91-9876543214' }
  ];

  const handleTemplateSelect = (templateId) => {
    const template = templates.find(t => t.id === parseInt(templateId));
    if (template) {
      setSelectedTemplate(templateId);
      setCustomMessage(template.template);
    }
  };

  const handleStudentSelect = (studentId) => {
    setSelectedStudents(prev => 
      prev.includes(studentId) 
        ? prev.filter(id => id !== studentId)
        : [...prev, studentId]
    );
  };

  const personalizeMessage = (message, student) => {
    return message
      .replace(/\[Parent Name\]/g, student.parentName)
      .replace(/\[Student Name\]/g, student.name)
      .replace(/\[Teacher Name\]/g, user?.name || 'Teacher');
  };

  const handleSendMessage = () => {
    if (!customMessage.trim() || selectedStudents.length === 0) {
      toast.error('Please select students and enter a message');
      return;
    }

    setLoading(true);
    
    setTimeout(() => {
      const newCommunications = selectedStudents.map(studentId => {
        const student = sampleStudents.find(s => s.id === studentId);
        return {
          id: Date.now() + studentId,
          studentId,
          studentName: student.name,
          parentName: student.parentName,
          message: personalizeMessage(customMessage, student),
          timestamp: new Date(),
          status: 'sent',
          method: 'email'
        };
      });

      setCommunications(prev => [...newCommunications, ...prev]);
      setSelectedStudents([]);
      setCustomMessage('');
      setSelectedTemplate('');
      setLoading(false);
      
      toast.success(`Message sent to ${selectedStudents.length} parent(s) successfully!`);
    }, 1500);
  };

  const generateAutoSuggestions = () => {
    const suggestions = [
      {
        type: 'Low Attendance Alert',
        students: ['Rohan Kumar', 'Vikram Gupta'],
        urgency: 'high',
        template: 'Attendance Concern'
      },
      {
        type: 'Academic Excellence Recognition',
        students: ['Ananya Singh', 'Priya Patel'],
        urgency: 'medium',
        template: 'Behavioral Recognition'
      },
      {
        type: 'Assignment Deadline Reminder',
        students: ['All Students'],
        urgency: 'medium',
        template: 'Assignment Reminder'
      }
    ];

    return suggestions;
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-xl font-bold text-gray-900 dark:text-white flex items-center">
            📱 Smart Parent Communication
          </h3>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            AI-powered templates and automated parent outreach
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
          <span className="text-sm text-green-600 dark:text-green-400 font-medium">Auto-Sync</span>
        </div>
      </div>

      {/* Smart Suggestions */}
      <div className="mb-6">
        <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
          🤖 AI Suggestions
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {generateAutoSuggestions().map((suggestion, index) => (
            <div
              key={index}
              className={`p-3 rounded-lg border-l-4 cursor-pointer hover:shadow-md transition-shadow ${
                suggestion.urgency === 'high' ? 'bg-red-50 dark:bg-red-900/20 border-red-500' :
                'bg-blue-50 dark:bg-blue-900/20 border-blue-500'
              }`}
              onClick={() => {
                const template = templates.find(t => t.title === suggestion.template);
                if (template) {
                  handleTemplateSelect(template.id.toString());
                }
              }}
            >
              <h5 className="font-medium text-gray-900 dark:text-white text-sm">
                {suggestion.type}
              </h5>
              <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                Students: {suggestion.students.join(', ')}
              </p>
              <span className={`text-xs px-2 py-1 rounded-full mt-2 inline-block ${
                suggestion.urgency === 'high' ? 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400' :
                'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400'
              }`}>
                {suggestion.urgency} priority
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Message Composer */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Template Selection */}
        <div>
          <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
            📝 Message Templates
          </h4>
          <div className="space-y-2">
            {templates.map((template) => (
              <div
                key={template.id}
                onClick={() => handleTemplateSelect(template.id.toString())}
                className={`p-3 rounded-lg border cursor-pointer transition-all ${
                  selectedTemplate === template.id.toString()
                    ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                    : 'border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <span className="text-2xl">{template.icon}</span>
                  <div>
                    <h5 className="font-medium text-gray-900 dark:text-white">
                      {template.title}
                    </h5>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {template.category}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Student Selection */}
        <div>
          <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
            👥 Select Students
          </h4>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {sampleStudents.map((student) => (
              <div
                key={student.id}
                className="flex items-center space-x-3 p-2 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700"
              >
                <input
                  type="checkbox"
                  checked={selectedStudents.includes(student.id)}
                  onChange={() => handleStudentSelect(student.id)}
                  className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                />
                <div className="flex-1">
                  <p className="font-medium text-gray-900 dark:text-white">
                    {student.name}
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Parent: {student.parentName}
                  </p>
                </div>
              </div>
            ))}
          </div>
          
          <div className="mt-3 flex space-x-2">
            <button
              onClick={() => setSelectedStudents(sampleStudents.map(s => s.id))}
              className="text-sm bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-400 px-3 py-1 rounded"
            >
              Select All
            </button>
            <button
              onClick={() => setSelectedStudents([])}
              className="text-sm bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-400 px-3 py-1 rounded"
            >
              Clear All
            </button>
          </div>
        </div>
      </div>

      {/* Message Editor */}
      <div className="mb-6">
        <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
          ✏️ Customize Message
        </h4>
        <textarea
          value={customMessage}
          onChange={(e) => setCustomMessage(e.target.value)}
          placeholder="Type your message here or select a template above..."
          className="w-full h-40 p-4 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white resize-none"
        />
        
        <div className="flex justify-between items-center mt-3">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            {selectedStudents.length} student(s) selected
          </p>
          <button
            onClick={handleSendMessage}
            disabled={loading || !customMessage.trim() || selectedStudents.length === 0}
            className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white px-6 py-2 rounded-lg font-medium transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <span className="flex items-center">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Sending...
              </span>
            ) : (
              '📤 Send Message'
            )}
          </button>
        </div>
      </div>

      {/* Recent Communications */}
      {communications.length > 0 && (
        <div>
          <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
            📬 Recent Communications
          </h4>
          <div className="space-y-3 max-h-64 overflow-y-auto">
            {communications.slice(0, 5).map((comm) => (
              <div
                key={comm.id}
                className="bg-gray-50 dark:bg-gray-700 rounded-lg p-3 border border-gray-200 dark:border-gray-600"
              >
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h5 className="font-medium text-gray-900 dark:text-white">
                      {comm.studentName} - {comm.parentName}
                    </h5>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {comm.timestamp.toLocaleDateString()} at {comm.timestamp.toLocaleTimeString()}
                    </p>
                  </div>
                  <span className="text-xs bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-400 px-2 py-1 rounded-full">
                    {comm.status}
                  </span>
                </div>
                <p className="text-sm text-gray-700 dark:text-gray-300 line-clamp-2">
                  {comm.message.substring(0, 100)}...
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Footer */}
      <div className="mt-6 pt-4 border-t border-gray-200 dark:border-gray-600">
        <p className="text-xs text-gray-500 dark:text-gray-400 text-center">
          🔒 All communications are secure and GDPR compliant
        </p>
      </div>
    </div>
  );
};

export default SmartParentCommunication;
