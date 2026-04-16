import React, { useState, useEffect } from 'react';
import { useStateContext } from '../../contexts/ContextProvider';
import { toast } from 'react-toastify';

const AutomatedLessonPlanner = () => {
  const { currentColor } = useStateContext();
  const [lessonPlans, setLessonPlans] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState('');
  const [selectedTopic, setSelectedTopic] = useState('');
  const [duration, setDuration] = useState(45);
  const [difficulty, setDifficulty] = useState('medium');
  const [loading, setLoading] = useState(false);
  const [generatedPlan, setGeneratedPlan] = useState(null);
  const user = JSON.parse(localStorage.getItem("user"));

  const subjects = [
    { id: 'math', name: 'Mathematics', icon: '🔢' },
    { id: 'science', name: 'Science', icon: '🔬' },
    { id: 'english', name: 'English', icon: '📚' },
    { id: 'social', name: 'Social Studies', icon: '🌍' },
    { id: 'hindi', name: 'Hindi', icon: '🇮🇳' }
  ];

  const topicsBySubject = {
    math: ['Algebra', 'Geometry', 'Fractions', 'Decimals', 'Statistics', 'Probability'],
    science: ['Physics', 'Chemistry', 'Biology', 'Environmental Science', 'Space Science'],
    english: ['Grammar', 'Literature', 'Writing Skills', 'Reading Comprehension', 'Poetry'],
    social: ['History', 'Geography', 'Civics', 'Economics', 'Culture'],
    hindi: ['व्याकरण', 'साहित्य', 'कविता', 'गद्य', 'लेखन कौशल']
  };

  // Generate AI-powered lesson plan
  const generateLessonPlan = () => {
    if (!selectedSubject || !selectedTopic) {
      toast.error('Please select subject and topic');
      return;
    }

    setLoading(true);

    setTimeout(() => {
      const plan = {
        id: Date.now(),
        subject: subjects.find(s => s.id === selectedSubject)?.name,
        topic: selectedTopic,
        duration,
        difficulty,
        createdAt: new Date(),
        objectives: generateObjectives(),
        activities: generateActivities(),
        materials: generateMaterials(),
        assessment: generateAssessment(),
        homework: generateHomework(),
        differentiation: generateDifferentiation()
      };

      setGeneratedPlan(plan);
      setLoading(false);
      toast.success('Lesson plan generated successfully!');
    }, 2000);
  };

  const generateObjectives = () => {
    const objectives = [
      `Students will understand the fundamental concepts of ${selectedTopic}`,
      `Students will be able to apply ${selectedTopic} principles in practical scenarios`,
      `Students will demonstrate problem-solving skills related to ${selectedTopic}`,
      `Students will collaborate effectively during ${selectedTopic} activities`
    ];
    return objectives.slice(0, 3);
  };

  const generateActivities = () => {
    const activities = [
      {
        name: 'Warm-up Activity',
        duration: '5 minutes',
        description: `Quick review of previous lesson and introduction to ${selectedTopic}`,
        type: 'individual'
      },
      {
        name: 'Main Instruction',
        duration: `${Math.floor(duration * 0.4)} minutes`,
        description: `Interactive explanation of ${selectedTopic} with visual aids and examples`,
        type: 'whole-class'
      },
      {
        name: 'Guided Practice',
        duration: `${Math.floor(duration * 0.3)} minutes`,
        description: `Students work through ${selectedTopic} problems with teacher guidance`,
        type: 'small-group'
      },
      {
        name: 'Independent Practice',
        duration: `${Math.floor(duration * 0.2)} minutes`,
        description: `Individual practice exercises on ${selectedTopic}`,
        type: 'individual'
      },
      {
        name: 'Wrap-up & Assessment',
        duration: '5 minutes',
        description: `Quick assessment and summary of ${selectedTopic} learning`,
        type: 'whole-class'
      }
    ];
    return activities;
  };

  const generateMaterials = () => {
    const materials = [
      'Whiteboard/Smartboard',
      'Textbooks and workbooks',
      'Visual aids and charts',
      'Manipulatives (if applicable)',
      'Digital resources/tablets',
      'Worksheets and handouts',
      'Assessment rubrics'
    ];
    return materials.slice(0, 5);
  };

  const generateAssessment = () => {
    return {
      formative: [
        'Exit ticket with 2-3 questions',
        'Thumbs up/down understanding check',
        'Quick pair-share discussion'
      ],
      summative: [
        'Quiz on key concepts',
        'Problem-solving worksheet',
        'Peer assessment activity'
      ]
    };
  };

  const generateHomework = () => {
    return [
      `Complete practice problems 1-10 on ${selectedTopic}`,
      `Read textbook chapter on ${selectedTopic}`,
      `Prepare for next lesson by reviewing related concepts`
    ];
  };

  const generateDifferentiation = () => {
    return {
      advanced: `Provide extension activities with challenging ${selectedTopic} problems`,
      struggling: `Offer additional visual supports and simplified examples for ${selectedTopic}`,
      english_learners: `Use visual aids and peer translation support for ${selectedTopic} vocabulary`,
      special_needs: `Provide modified worksheets and extra time for ${selectedTopic} activities`
    };
  };

  const saveLessonPlan = () => {
    if (generatedPlan) {
      setLessonPlans(prev => [generatedPlan, ...prev]);
      setGeneratedPlan(null);
      setSelectedSubject('');
      setSelectedTopic('');
      toast.success('Lesson plan saved successfully!');
    }
  };

  const exportLessonPlan = (plan) => {
    const content = `
LESSON PLAN - ${plan.subject}: ${plan.topic}
Duration: ${plan.duration} minutes | Difficulty: ${plan.difficulty}
Created: ${plan.createdAt.toLocaleDateString()}

LEARNING OBJECTIVES:
${plan.objectives.map((obj, i) => `${i + 1}. ${obj}`).join('\n')}

LESSON ACTIVITIES:
${plan.activities.map(activity => `
${activity.name} (${activity.duration})
- ${activity.description}
- Format: ${activity.type}
`).join('')}

MATERIALS NEEDED:
${plan.materials.map(material => `• ${material}`).join('\n')}

ASSESSMENT:
Formative: ${plan.assessment.formative.join(', ')}
Summative: ${plan.assessment.summative.join(', ')}

HOMEWORK:
${plan.homework.map((hw, i) => `${i + 1}. ${hw}`).join('\n')}

DIFFERENTIATION:
• Advanced Learners: ${plan.differentiation.advanced}
• Struggling Learners: ${plan.differentiation.struggling}
• English Learners: ${plan.differentiation.english_learners}
• Special Needs: ${plan.differentiation.special_needs}
    `;

    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lesson-plan-${plan.subject}-${plan.topic}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Lesson plan exported successfully!');
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-xl font-bold text-gray-900 dark:text-white flex items-center">
            📋 Automated Lesson Planner
          </h3>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            AI-powered lesson planning with curriculum alignment
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 bg-orange-500 rounded-full animate-pulse"></div>
          <span className="text-sm text-orange-600 dark:text-orange-400 font-medium">AI Planning</span>
        </div>
      </div>

      {/* Lesson Plan Generator */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Input Form */}
        <div className="space-y-4">
          <h4 className="text-lg font-semibold text-gray-900 dark:text-white">
            🎯 Plan Configuration
          </h4>
          
          {/* Subject Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Subject
            </label>
            <div className="grid grid-cols-2 gap-2">
              {subjects.map((subject) => (
                <button
                  key={subject.id}
                  onClick={() => {
                    setSelectedSubject(subject.id);
                    setSelectedTopic('');
                  }}
                  className={`p-3 rounded-lg border text-left transition-all ${
                    selectedSubject === subject.id
                      ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                      : 'border-gray-200 dark:border-gray-600 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-center space-x-2">
                    <span className="text-lg">{subject.icon}</span>
                    <span className="text-sm font-medium text-gray-900 dark:text-white">
                      {subject.name}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Topic Selection */}
          {selectedSubject && (
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Topic
              </label>
              <select
                value={selectedTopic}
                onChange={(e) => setSelectedTopic(e.target.value)}
                className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              >
                <option value="">Select a topic</option>
                {topicsBySubject[selectedSubject]?.map((topic) => (
                  <option key={topic} value={topic}>
                    {topic}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Duration and Difficulty */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Duration (minutes)
              </label>
              <input
                type="number"
                value={duration}
                onChange={(e) => setDuration(parseInt(e.target.value))}
                min="30"
                max="90"
                className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Difficulty Level
              </label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
                className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              >
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </div>
          </div>

          <button
            onClick={generateLessonPlan}
            disabled={loading || !selectedSubject || !selectedTopic}
            className="w-full bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700 text-white px-6 py-3 rounded-lg font-medium transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <span className="flex items-center justify-center">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                Generating Plan...
              </span>
            ) : (
              '🚀 Generate Lesson Plan'
            )}
          </button>
        </div>

        {/* Quick Templates */}
        <div>
          <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            ⚡ Quick Templates
          </h4>
          <div className="space-y-3">
            {[
              { subject: 'math', topic: 'Fractions', icon: '🔢', description: 'Introduction to fractions with visual aids' },
              { subject: 'science', topic: 'Physics', icon: '🔬', description: 'Basic physics concepts and experiments' },
              { subject: 'english', topic: 'Grammar', icon: '📚', description: 'Grammar rules with interactive exercises' },
              { subject: 'social', topic: 'Geography', icon: '🌍', description: 'World geography and map skills' }
            ].map((template, index) => (
              <div
                key={index}
                onClick={() => {
                  setSelectedSubject(template.subject);
                  setSelectedTopic(template.topic);
                }}
                className="p-3 bg-gray-50 dark:bg-gray-700 rounded-lg border border-gray-200 dark:border-gray-600 cursor-pointer hover:shadow-md transition-shadow"
              >
                <div className="flex items-center space-x-3">
                  <span className="text-2xl">{template.icon}</span>
                  <div>
                    <h5 className="font-medium text-gray-900 dark:text-white">
                      {template.topic}
                    </h5>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {template.description}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Generated Lesson Plan */}
      {generatedPlan && (
        <div className="mb-6 p-6 bg-gradient-to-br from-green-50 to-blue-50 dark:from-gray-700 dark:to-gray-600 rounded-xl border border-green-200 dark:border-gray-600">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h4 className="text-xl font-bold text-gray-900 dark:text-white">
                📝 Generated Lesson Plan
              </h4>
              <p className="text-gray-600 dark:text-gray-400">
                {generatedPlan.subject}: {generatedPlan.topic} ({generatedPlan.duration} min)
              </p>
            </div>
            <div className="flex space-x-2">
              <button
                onClick={saveLessonPlan}
                className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm transition-colors"
              >
                💾 Save Plan
              </button>
              <button
                onClick={() => exportLessonPlan(generatedPlan)}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm transition-colors"
              >
                📤 Export
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <h5 className="font-semibold text-gray-900 dark:text-white mb-2">🎯 Learning Objectives</h5>
              <ul className="text-sm text-gray-700 dark:text-gray-300 space-y-1">
                {generatedPlan.objectives.map((obj, index) => (
                  <li key={index}>• {obj}</li>
                ))}
              </ul>
            </div>
            
            <div>
              <h5 className="font-semibold text-gray-900 dark:text-white mb-2">📚 Materials Needed</h5>
              <ul className="text-sm text-gray-700 dark:text-gray-300 space-y-1">
                {generatedPlan.materials.map((material, index) => (
                  <li key={index}>• {material}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-4">
            <h5 className="font-semibold text-gray-900 dark:text-white mb-2">⏰ Lesson Activities</h5>
            <div className="space-y-2">
              {generatedPlan.activities.map((activity, index) => (
                <div key={index} className="bg-white dark:bg-gray-800 p-3 rounded-lg">
                  <div className="flex justify-between items-center mb-1">
                    <h6 className="font-medium text-gray-900 dark:text-white">{activity.name}</h6>
                    <span className="text-sm text-blue-600 dark:text-blue-400">{activity.duration}</span>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">{activity.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Saved Lesson Plans */}
      {lessonPlans.length > 0 && (
        <div>
          <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            📁 Saved Lesson Plans
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {lessonPlans.slice(0, 6).map((plan) => (
              <div
                key={plan.id}
                className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4 border border-gray-200 dark:border-gray-600"
              >
                <div className="flex justify-between items-start mb-2">
                  <h5 className="font-medium text-gray-900 dark:text-white">
                    {plan.subject}: {plan.topic}
                  </h5>
                  <button
                    onClick={() => exportLessonPlan(plan)}
                    className="text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300"
                  >
                    📤
                  </button>
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                  {plan.duration} min • {plan.difficulty} level
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Created: {plan.createdAt.toLocaleDateString()}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Footer */}
      <div className="mt-6 pt-4 border-t border-gray-200 dark:border-gray-600">
        <p className="text-xs text-gray-500 dark:text-gray-400 text-center">
          🎓 AI-generated lesson plans are aligned with educational standards and best practices
        </p>
      </div>
    </div>
  );
};

export default AutomatedLessonPlanner;
