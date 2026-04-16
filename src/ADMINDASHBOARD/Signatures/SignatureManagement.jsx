import React, { useState, useEffect } from "react";
import { toast } from "react-toastify";
import { motion } from "framer-motion";
import { 
  MdUpload, 
  MdDelete, 
  MdPerson, 
  MdSchool, 
  MdAssignment,
  MdCloudUpload,
  MdVisibility
} from "react-icons/md";
import PageHeaderWithBreadcrumb from "../../Dynamic/PageHeaderWithBreadcrumb";
import BreadcrumbList from "../../Dynamic/BreadcrumbList";
import Button from "../../Dynamic/utils/Button";
import { API_CONFIG } from "../../config/apiConfig";
import axios from "axios";

const SignatureManagement = () => {
  const [signatures, setSignatures] = useState({
    principal: null,
    teachers: [],
    exams: []
  });
  const [loading, setLoading] = useState(false);
  const [uploadingType, setUploadingType] = useState(null);
  const [selectedFiles, setSelectedFiles] = useState({});
  const [previewUrls, setPreviewUrls] = useState({});

  const authToken = localStorage.getItem("token");

  useEffect(() => {
    fetchSignatures();
  }, []);

  const fetchSignatures = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_CONFIG.API_URL}/signature/school`, {
        headers: { Authorization: `Bearer ${authToken}` },
        withCredentials: true
      });

      if (response.data.success) {
        setSignatures(response.data.signatures);
      }
    } catch (error) {
      console.error("Error fetching signatures:", error);
      toast.error("Failed to fetch signatures");
    } finally {
      setLoading(false);
    }
  };

  const handleFileSelect = (type, id = null) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = (e) => {
      const file = e.target.files[0];
      if (file) {
        const key = id ? `${type}-${id}` : type;
        setSelectedFiles(prev => ({ ...prev, [key]: file }));
        
        // Create preview URL
        const previewUrl = URL.createObjectURL(file);
        setPreviewUrls(prev => ({ ...prev, [key]: previewUrl }));
      }
    };
    input.click();
  };

  const uploadSignature = async (type, id = null) => {
    const key = id ? `${type}-${id}` : type;
    const file = selectedFiles[key];
    
    if (!file) {
      toast.error("Please select a file first");
      return;
    }

    setUploadingType(key);
    const formData = new FormData();
    formData.append('image', file);

    try {
      let endpoint;
      switch (type) {
        case 'principal':
          endpoint = '/signature/principal';
          break;
        case 'teacher':
          endpoint = `/signature/teacher/${id}`;
          break;
        case 'exam':
          endpoint = `/signature/exam/${id}`;
          break;
        default:
          throw new Error('Invalid signature type');
      }

      const response = await axios.post(`${API_CONFIG.API_URL}${endpoint}`, formData, {
        headers: { 
          Authorization: `Bearer ${authToken}`,
          'Content-Type': 'multipart/form-data'
        },
        withCredentials: true
      });

      if (response.data.success) {
        toast.success(response.data.message);
        fetchSignatures();
        
        // Clear selected file and preview
        setSelectedFiles(prev => {
          const newFiles = { ...prev };
          delete newFiles[key];
          return newFiles;
        });
        setPreviewUrls(prev => {
          const newUrls = { ...prev };
          if (newUrls[key]) {
            URL.revokeObjectURL(newUrls[key]);
            delete newUrls[key];
          }
          return newUrls;
        });
      }
    } catch (error) {
      console.error("Error uploading signature:", error);
      toast.error(error.response?.data?.message || "Failed to upload signature");
    } finally {
      setUploadingType(null);
    }
  };

  const deleteSignature = async (type, id = null) => {
    if (!window.confirm("Are you sure you want to delete this signature?")) {
      return;
    }

    try {
      const endpoint = id ? `/signature/${type}/${id}` : `/signature/${type}/`;
      const response = await axios.delete(`${API_CONFIG.API_URL}${endpoint}`, {
        headers: { Authorization: `Bearer ${authToken}` },
        withCredentials: true
      });

      if (response.data.success) {
        toast.success("Signature deleted successfully");
        fetchSignatures();
      }
    } catch (error) {
      console.error("Error deleting signature:", error);
      toast.error("Failed to delete signature");
    }
  };

  const SignatureCard = ({ title, icon, signature, type, id = null, name = "" }) => {
    const key = id ? `${type}-${id}` : type;
    const hasFile = selectedFiles[key];
    const hasSignature = signature?.fileUrl;
    const isUploading = uploadingType === key;

    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-lg shadow-md border border-gray-200 p-6"
      >
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-blue-100 rounded-lg">
            {icon}
          </div>
          <div>
            <h3 className="font-semibold text-gray-800">{title}</h3>
            {name && <p className="text-sm text-gray-600">{name}</p>}
          </div>
        </div>

        {/* Current Signature Display */}
        {hasSignature && (
          <div className="mb-4">
            <p className="text-sm text-gray-600 mb-2">Current Signature:</p>
            <div className="relative">
              <img
                src={signature.fileUrl}
                alt="Current signature"
                className="max-h-20 border border-gray-300 rounded"
              />
              <button
                onClick={() => deleteSignature(type, id)}
                className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
              >
                <MdDelete size={16} />
              </button>
            </div>
            <p className="text-xs text-gray-500 mt-1">
              Uploaded: {new Date(signature.uploadedAt).toLocaleDateString()}
            </p>
          </div>
        )}

        {/* File Preview */}
        {hasFile && (
          <div className="mb-4">
            <p className="text-sm text-gray-600 mb-2">Selected File:</p>
            <img
              src={previewUrls[key]}
              alt="Preview"
              className="max-h-20 border border-gray-300 rounded"
            />
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-2">
          <Button
            onClick={() => handleFileSelect(type, id)}
            Icon={<MdCloudUpload />}
            name={hasFile ? "Change File" : "Select File"}
            color="blue"
            className="flex-1"
          />
          
          {hasFile && (
            <Button
              onClick={() => uploadSignature(type, id)}
              Icon={<MdUpload />}
              name={isUploading ? "Uploading..." : "Upload"}
              color="green"
              disabled={isUploading}
              className="flex-1"
            />
          )}
        </div>
      </motion.div>
    );
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <PageHeaderWithBreadcrumb 
        breadcrumbItems={BreadcrumbList.signatureManagement} 
        title="Signature Management"
      />

      <div className="space-y-8">
        {/* Principal Signature */}
        <div>
          <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <MdPerson className="text-blue-600" />
            Principal Signature
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <SignatureCard
              title="Principal"
              icon={<MdPerson className="text-blue-600" size={24} />}
              signature={signatures.principal}
              type="principal"
            />
          </div>
        </div>

        {/* Teacher Signatures */}
        <div>
          <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <MdSchool className="text-green-600" />
            Teacher Signatures
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {signatures.teachers.map((teacher) => (
              <SignatureCard
                key={teacher.teacherId}
                title="Teacher"
                name={teacher.name}
                icon={<MdSchool className="text-green-600" size={24} />}
                signature={teacher.signature}
                type="teacher"
                id={teacher.teacherId}
              />
            ))}
          </div>
          {signatures.teachers.length === 0 && (
            <p className="text-gray-500 text-center py-8">No teachers found</p>
          )}
        </div>

        {/* Exam Incharge Signatures */}
        <div>
          <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <MdAssignment className="text-purple-600" />
            Exam Incharge Signatures
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {signatures.exams.map((exam) => (
              <SignatureCard
                key={exam.examId}
                title="Exam Incharge"
                name={exam.name}
                icon={<MdAssignment className="text-purple-600" size={24} />}
                signature={exam.signature}
                type="exam"
                id={exam.examId}
              />
            ))}
          </div>
          {signatures.exams.length === 0 && (
            <p className="text-gray-500 text-center py-8">No exams found</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default SignatureManagement;
