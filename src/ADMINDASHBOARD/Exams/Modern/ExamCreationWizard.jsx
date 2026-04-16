import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FiCalendar, 
  FiClock, 
  FiUsers, 
  FiBookOpen, 
  FiCheck, 
  FiArrowLeft, 
  FiArrowRight,
  FiPlus,
  FiTrash2,
  FiEdit3
} from 'react-icons/fi';
import { toast } from 'react-toastify';
import { useStateContext } from '../../../contexts/ContextProvider';
import { AdminGetAllClasses, createExam } from '../../../Network/AdminApi';
import BasicInfoStep from './WizardSteps/BasicInfoStep';
import ClassSectionStep from './WizardSteps/ClassSectionStep';
import SubjectsStep from './WizardSteps/SubjectsStep';
import ReviewStep from './WizardSteps/ReviewStep';

const ExamCreationWizard = ({ onClose, onSuccess }) => {
  const { currentColor, setIsLoader } = useStateContext();
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState({
    name: '',
    examType: '',
    term: '',
    startDate: '',
    endDate: '',
    resultPublishDate: '',
    classNames: [],
    sections: [],
    subjects: []
  });
  
  const [availableClasses, setAvailableClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState(null);
  const [availableSections, setAvailableSections] = useState([]);
  const [availableSubjects, setAvailableSubjects] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const steps = [
    {
      id: 'basic',
      title: 'Basic Information',
      icon: FiEdit3,
      description: 'Enter exam name, type, and dates'
    },
    {
      id: 'classes',
      title: 'Classes & Sections',
      icon: FiUsers,
      description: 'Select classes and sections'
    },
    {
      id: 'subjects',
      title: 'Subjects & Schedule',
      icon: FiBookOpen,
      description: 'Configure subjects and timing'
    },
    {
      id: 'review',
      title: 'Review & Submit',
      icon: FiCheck,
      description: 'Review and create exam'
    }
  ];

  useEffect(() => {
    fetchClasses();
  }, []);

  const fetchClasses = async () => {
    try {
      setIsLoader(true);
      const response = await AdminGetAllClasses();
      if (response?.success) {
        const classes = response.classes.map(item => ({
          value: item._id,
          label: item.className,
          sections: item.sections || [],
          subjects: item.subjects || []
        }));
        setAvailableClasses(classes);
      }
    } catch (error) {
      toast.error('Failed to fetch classes');
    } finally {
      setIsLoader(false);
    }
  };

  const handleNext = () => {
    if (validateCurrentStep()) {
      setCurrentStep(prev => Math.min(prev + 1, steps.length - 1));
    }
  };

  const handlePrevious = () => {
    setCurrentStep(prev => Math.max(prev - 1, 0));
  };

  const validateCurrentStep = () => {
    switch (currentStep) {
      case 0:
        if (!formData.name || !formData.examType || !formData.term) {
          toast.error('Please fill all required fields');
          return false;
        }
        break;
      case 1:
        if (formData.classNames.length === 0 || formData.sections.length === 0) {
          toast.error('Please select at least one class and section');
          return false;
        }
        break;
      case 2:
        if (formData.subjects.length === 0) {
          toast.error('Please add at least one subject');
          return false;
        }
        break;
    }
    return true;
  };

  const handleClassSelect = (classItem) => {
    setSelectedClass(classItem);
    setAvailableSections(classItem.sections || []);
    setAvailableSubjects(classItem.subjects || []);
    setFormData(prev => ({
      ...prev,
      classNames: [classItem.label],
      sections: [],
      subjects: []
    }));
  };

  const handleSectionToggle = (section) => {
    setFormData(prev => ({
      ...prev,
      sections: prev.sections.includes(section)
        ? prev.sections.filter(s => s !== section)
        : [...prev.sections, section]
    }));
  };

  const addSubject = (subjectName) => {
    const newSubject = {
      name: subjectName,
      assessments: [{
        name: 'Main Exam',
        totalMarks: 100,
        passingMarks: 33,
        examDate: formData.startDate,
        startTime: '09:00',
        endTime: '12:00'
      }]
    };
    
    setFormData(prev => ({
      ...prev,
      subjects: [...prev.subjects, newSubject]
    }));
  };

  const removeSubject = (index) => {
    setFormData(prev => ({
      ...prev,
      subjects: prev.subjects.filter((_, i) => i !== index)
    }));
  };

  const updateSubjectAssessment = (subjectIndex, assessmentIndex, field, value) => {
    setFormData(prev => ({
      ...prev,
      subjects: prev.subjects.map((subject, sIndex) => {
        if (sIndex === subjectIndex) {
          return {
            ...subject,
            assessments: subject.assessments.map((assessment, aIndex) => {
              if (aIndex === assessmentIndex) {
                return { ...assessment, [field]: value };
              }
              return assessment;
            })
          };
        }
        return subject;
      })
    }));
  };

  const handleSubmit = async () => {
    if (!validateCurrentStep()) return;
    
    setIsSubmitting(true);
    try {
      const response = await createExam(formData);
      if (response.success) {
        toast.success('Exam created successfully!');
        onSuccess?.();
        onClose?.();
      } else {
        toast.error(response.message || 'Failed to create exam');
      }
    } catch (error) {
      toast.error('An error occurred while creating the exam');
    } finally {
      setIsSubmitting(false);
    }
  };

  const stepVariants = {
    hidden: { opacity: 0, x: 50 },
    visible: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -50 }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-6">
          <h2 className="text-2xl font-bold mb-2">Create New Exam</h2>
          <div className="flex items-center space-x-4">
            {steps.map((step, index) => (
              <div key={step.id} className="flex items-center">
                <div className={`
                  w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium
                  ${index <= currentStep ? 'bg-white text-blue-600' : 'bg-blue-500 text-white'}
                `}>
                  {index < currentStep ? <FiCheck /> : index + 1}
                </div>
                {index < steps.length - 1 && (
                  <div className={`w-8 h-0.5 mx-2 ${index < currentStep ? 'bg-white' : 'bg-blue-500'}`} />
                )}
              </div>
            ))}
          </div>
          <p className="text-blue-100 mt-2">{steps[currentStep].description}</p>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[60vh]">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              variants={stepVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              transition={{ duration: 0.3 }}
            >
              {currentStep === 0 && <BasicInfoStep formData={formData} setFormData={setFormData} />}
              {currentStep === 1 && (
                <ClassSectionStep
                  formData={formData}
                  availableClasses={availableClasses}
                  availableSections={availableSections}
                  selectedClass={selectedClass}
                  onClassSelect={handleClassSelect}
                  onSectionToggle={handleSectionToggle}
                />
              )}
              {currentStep === 2 && (
                <SubjectsStep
                  formData={formData}
                  availableSubjects={availableSubjects}
                  onAddSubject={addSubject}
                  onRemoveSubject={removeSubject}
                  onUpdateAssessment={updateSubjectAssessment}
                />
              )}
              {currentStep === 3 && <ReviewStep formData={formData} />}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Footer */}
        <div className="border-t bg-gray-50 px-6 py-4 flex justify-between items-center">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
          >
            Cancel
          </button>
          
          <div className="flex space-x-3">
            {currentStep > 0 && (
              <button
                onClick={handlePrevious}
                className="flex items-center px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <FiArrowLeft className="mr-2" />
                Previous
              </button>
            )}
            
            {currentStep < steps.length - 1 ? (
              <button
                onClick={handleNext}
                style={{ backgroundColor: currentColor }}
                className="flex items-center px-6 py-2 text-white rounded-lg hover:opacity-90 transition-opacity"
              >
                Next
                <FiArrowRight className="ml-2" />
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                disabled={isSubmitting}
                style={{ backgroundColor: currentColor }}
                className="flex items-center px-6 py-2 text-white rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50"
              >
                {isSubmitting ? 'Creating...' : 'Create Exam'}
                <FiCheck className="ml-2" />
              </button>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default ExamCreationWizard;
