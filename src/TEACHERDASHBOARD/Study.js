import React, { useState, useEffect } from "react";
import axios from "axios";

import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Heading2 from "../Dynamic/Heading2";
import Modal from "../Dynamic/Modal";
import Button from "../Dynamic/utils/Button";
import DeleteIcon from "@mui/icons-material/Delete";
import Tables from "../Dynamic/Tables";
import PageHeaderWithBreadcrumb from "../Dynamic/PageHeaderWithBreadcrumb";
import BreadcrumbList from "../Dynamic/BreadcrumbList";
import StudyMaterialModal from "./StudyMaterialModal";

const Study = () => {
  const authToken = localStorage.getItem("token");
  const [modalOpen, setModalOpen] = useState(false);
  const handleOpenModal = () => {
    setModalOpen(true);
  };
  const [loading, setLoading] = useState(false);
  const [materials, setMaterials] = useState([]);
  const [shouldFetchData, setShouldFetchData] = useState(false);
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [selectedMaterial, setSelectedMaterial] = useState(null);
  const [formData, setFormData] = useState({
    title: "",
    type: "",
    link: "",
    image: null,
  });

  const API_BASE_URL = "https://api.digitalvidyasaarthi.in/api/v1/teacher";

  const closeModal = () => { };

  const handleViewMaterial = (material) => {
    setSelectedMaterial(material);
    setViewModalOpen(true);
  };

  const closeViewModal = () => {
    setViewModalOpen(false);
    setSelectedMaterial(null);
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    console.log(file);
    if (file) {
      setFormData({
        ...formData,
        image: file,
      });
    }
  };

  const addMaterial = () => {
    setLoading(true);
    const formDataToSend = new FormData();
    Object.entries(formData).forEach(([key, value]) => {
      if (key !== "image") {
        formDataToSend.append(key, String(value));
      }
    });
    formDataToSend.append("image", formData.image);

    axios
      .post(`${API_BASE_URL}/createStudyMaterial`, formDataToSend, {
        withCredentials: true,
        headers: {
          Authorization: `Bearer ${authToken}`,
          "Content-Type": "multipart/form-data",
        },
      })
      .then((response) => {
        toast.success("Added successfully!");
        const createdMaterial = response.data;
        setMaterials([...materials, createdMaterial]);
        setFormData({ title: "", type: "", link: "", image: null });
        closeModal();
        setModalOpen(false);
        setShouldFetchData(!shouldFetchData);
        setLoading(false);
      })
      .catch((error) => {
        console.error("Error adding material:", error.response.data.error);
        toast.error(`Error: ${error.response.data.error}`);
        setLoading(false);
      });
  };

  const deleteMaterial = (material, index) => {
    axios
      .delete(`${API_BASE_URL}/deleteStudyMaterial/${material._id}`, {
        withCredentials: true,
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      })
      .then(() => {
        const updatedMaterials = [...materials];
        updatedMaterials.splice(index, 1);
        setMaterials(updatedMaterials);
        toast.success("deleted successfully!");
      })
      .catch((error) => {
        console.error("Error deleting material:", error);
      });
  };

  useEffect(() => {
    axios
      .get(`${API_BASE_URL}/getStudyMaterial`, {
        withCredentials: true,
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      })
      .then((response) => {
        const materialsData = response.data.study;
        setMaterials(materialsData);
      })
      .catch((error) => {
        console.error("Error fetching materials:", error);
      });
  }, [shouldFetchData]);

  const THEAD = [

    "Title",
    "Type",
    "Files",
    "Action",

  ];
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4 sm:p-6">
      {/* Header Section */}
      <div className="mb-6">
        <PageHeaderWithBreadcrumb
          breadcrumbItems={BreadcrumbList.teacherDashboard}
          title="Study Materials"
        />
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Materials</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{materials.length}</p>
            </div>
            <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-full">
              <svg className="w-6 h-6 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">PDF Files</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {materials.filter(m => m.type === 'PDF').length}
              </p>
            </div>
            <div className="p-3 bg-red-100 dark:bg-red-900/30 rounded-full">
              <svg className="w-6 h-6 text-red-600 dark:text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
              </svg>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Videos</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {materials.filter(m => m.type === 'youtube').length}
              </p>
            </div>
            <div className="p-3 bg-green-100 dark:bg-green-900/30 rounded-full">
              <svg className="w-6 h-6 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h1m4 0h1m-6 4h.01M19 10a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Notes</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {materials.filter(m => m.type === 'Notes').length}
              </p>
            </div>
            <div className="p-3 bg-purple-100 dark:bg-purple-900/30 rounded-full">
              <svg className="w-6 h-6 text-purple-600 dark:text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Create Material Section */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mb-6 border border-gray-200 dark:border-gray-700">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
              Study Materials Management
            </h2>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Upload and manage study materials for your students
            </p>
          </div>
          <Button
            onClick={handleOpenModal}
            name="Add New Material"
            className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-6 py-3 rounded-lg font-medium transition-all duration-200 transform hover:scale-105 shadow-lg"
          />
        </div>
      </div>
      <Modal
        isOpen={modalOpen}
        setIsOpen={setModalOpen}
        title={"Add New Study Material"}
      >
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg">
          <div className="space-y-6">
            {/* Title Input */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Material Title <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                placeholder="Enter material title"
                className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                value={formData.title}
                onChange={(e) =>
                  setFormData({ ...formData, title: e.target.value })
                }
                required
              />
            </div>

            {/* Material Type */}
            <div>
              <label htmlFor="materialType" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Material Type <span className="text-red-500">*</span>
              </label>
              <select
                id="materialType"
                className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                value={formData.type}
                onChange={(e) =>
                  setFormData({ ...formData, type: e.target.value })
                }
                required
              >
                <option value="">Select Material Type</option>
                <option value="PDF">📄 PDF Document</option>
                <option value="youtube">🎥 YouTube Video</option>
                <option value="Notes">📝 Notes</option>
              </select>
            </div>

            {/* File Upload for PDF and Notes */}
            {(formData.type === "PDF" || formData.type === "Notes") && (
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Upload File <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type="file"
                    accept={formData.type === "PDF" ? ".pdf" : "*"}
                    className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                    onChange={handleImageChange}
                    required
                  />
                  <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                    {formData.type === "PDF" ? "Upload a PDF file" : "Upload any document or image file"}
                  </p>
                </div>
              </div>
            )}

            {/* YouTube Link */}
            {formData.type === "youtube" && (
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  YouTube URL <span className="text-red-500">*</span>
                </label>
                <input
                  type="url"
                  placeholder="https://www.youtube.com/watch?v=..."
                  className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  value={formData.link}
                  onChange={(e) =>
                    setFormData({ ...formData, link: e.target.value })
                  }
                  required
                />
                <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                  Enter the complete YouTube video URL
                </p>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="mt-8 flex justify-end space-x-4">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-6 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-200"
            >
              Cancel
            </button>
            <Button
              onClick={addMaterial}
              loading={loading}
              name={loading ? "Adding..." : "Add Material"}
              disabled={loading || !formData.title || !formData.type}
              className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-6 py-3 rounded-lg font-medium transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            />
          </div>
        </div>
      </Modal>
      {/* Materials Table */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            All Study Materials
          </h3>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
            Manage your uploaded study materials
          </p>
        </div>

        {materials.length > 0 ? (
          <Tables
            thead={THEAD}
            tbody={materials.map((val, index) => ({
              "Title": (
                <div className="font-medium text-gray-900 dark:text-white">
                  {val?.title}
                </div>
              ),
              "Type": (
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                  val?.type === 'PDF'
                    ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300'
                    : val?.type === 'youtube'
                    ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300'
                    : 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300'
                }`}>
                  {val?.type === 'PDF' && '📄 '}
                  {val?.type === 'youtube' && '🎥 '}
                  {val?.type === 'Notes' && '📝 '}
                  {val?.type}
                </span>
              ),
              "Files": (
                <button
                  onClick={() => handleViewMaterial(val)}
                  className={`inline-flex items-center px-3 py-2 rounded-lg hover:opacity-80 transition-colors duration-200 text-sm font-medium ${
                    val?.type === 'PDF'
                      ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300'
                      : val?.type === 'youtube'
                      ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300'
                      : 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300'
                  }`}
                >
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                  View {val.type}
                </button>
              ),
              "Action": (
                <button
                  onClick={() => deleteMaterial(val, index)}
                  className="inline-flex items-center px-3 py-2 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 rounded-lg hover:bg-red-200 dark:hover:bg-red-900/50 transition-colors duration-200 text-sm font-medium"
                  title="Delete Material"
                >
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                  Delete
                </button>
              )
            }))}
          />
        ) : (
          <div className="p-8 text-center">
            <svg className="w-16 h-16 mx-auto text-gray-400 dark:text-gray-500 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
              No study materials yet
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              Get started by adding your first study material for students.
            </p>
            <Button
              onClick={handleOpenModal}
              name="Add First Material"
              className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-6 py-3 rounded-lg font-medium transition-all duration-200"
            />
          </div>
        )}
      </div>

      {/* Study Material View Modal */}
      <StudyMaterialModal
        isOpen={viewModalOpen}
        onClose={closeViewModal}
        material={selectedMaterial}
      />
    </div>
  );
};

export default Study;
