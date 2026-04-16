import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiX, FiDownload, FiExternalLink } from 'react-icons/fi';

const StudyMaterialModal = ({ isOpen, onClose, material }) => {
  if (!material) return null;

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = material.file?.url || material.link;
    link.download = material.title;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const renderContent = () => {
    if (material.type === 'youtube') {
      const videoId = material.link?.split('v=')[1]?.split('&')[0] || 
                     material.link?.split('youtu.be/')[1]?.split('?')[0];
      
      return (
        <div className="aspect-video w-full">
          <iframe
            src={`https://www.youtube.com/embed/${videoId}`}
            title={material.title}
            className="w-full h-full rounded-lg"
            allowFullScreen
          />
        </div>
      );
    }

    if (material.type === 'PDF') {
      return (
        <div className="w-full h-96">
          <iframe
            src={material.file?.url}
            title={material.title}
            className="w-full h-full rounded-lg border"
            type="application/pdf"
          />
        </div>
      );
    }

    if (material.type === 'Notes') {
      return (
        <div className="w-full h-96 bg-gray-50 dark:bg-gray-800 rounded-lg p-4 overflow-auto">
          <div className="text-center py-8">
            <div className="text-6xl mb-4">📝</div>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              Notes file: {material.title}
            </p>
            <button
              onClick={handleDownload}
              className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <FiDownload className="mr-2" />
              Download Notes
            </button>
          </div>
        </div>
      );
    }

    return (
      <div className="text-center py-8">
        <p className="text-gray-600 dark:text-gray-400">
          Content type not supported for preview
        </p>
      </div>
    );
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="bg-white dark:bg-gray-900 rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
              <div>
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                  {material.title}
                </h2>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                  Type: {material.type}
                </p>
              </div>
              <div className="flex items-center space-x-2">
                {material.file?.url && (
                  <button
                    onClick={handleDownload}
                    className="p-2 text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                    title="Download"
                  >
                    <FiDownload className="w-5 h-5" />
                  </button>
                )}
                {(material.file?.url || material.link) && (
                  <a
                    href={material.file?.url || material.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                    title="Open in new tab"
                  >
                    <FiExternalLink className="w-5 h-5" />
                  </a>
                )}
                <button
                  onClick={onClose}
                  className="p-2 text-gray-600 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-400 transition-colors"
                >
                  <FiX className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Content */}
            <div className="p-6">
              {renderContent()}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default StudyMaterialModal;
