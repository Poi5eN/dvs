import React, { useState, useEffect } from "react";
import { useStateContext } from "../../contexts/ContextProvider";
import axios from "axios";
import { toast } from "react-toastify";
import { motion } from "framer-motion";
import { FiSettings, FiSave, FiPlus, FiTrash2, FiEdit3 } from "react-icons/fi";
import PageHeaderWithBreadcrumb from "../../Dynamic/PageHeaderWithBreadcrumb";
import BreadcrumbList from "../../Dynamic/BreadcrumbList";
import { API_CONFIG } from "../../config/apiConfig";

const GradeSettings = () => {
    const { setIsLoader } = useStateContext();
    const authToken = localStorage.getItem("token");

    const [gradeSettings, setGradeSettings] = useState({
        scholastic: [],
        coScholastic: []
    });

    const [editingGrade, setEditingGrade] = useState(null);
    const [newGrade, setNewGrade] = useState({
        grade: "",
        minMarks: "",
        maxMarks: "",
        description: ""
    });
    const [activeTab, setActiveTab] = useState("scholastic");

    useEffect(() => {
        fetchGradeSettings();
    }, []);

    const fetchGradeSettings = async () => {
        try {
            setIsLoader(true);
            const response = await axios.get(
                `${API_CONFIG.API_URL}/adminRoute/gradeSettings`,
                {
                    withCredentials: true,
                    headers: {
                        Authorization: `Bearer ${authToken}`,
                    },
                }
            );

            if (response?.data?.success) {
                setGradeSettings({
                    scholastic: response.data.settings.scholastic || [],
                    coScholastic: response.data.settings.coScholastic || []
                });
            }
        } catch (error) {
            console.error("Error fetching grade settings:", error);
            // Use default settings if API fails
            setGradeSettings({
                scholastic: [
                    { grade: "A+", minMarks: 91, maxMarks: 100, description: "Outstanding" },
                    { grade: "A", minMarks: 81, maxMarks: 90, description: "Excellent" },
                    { grade: "B+", minMarks: 71, maxMarks: 80, description: "Very Good" },
                    { grade: "B", minMarks: 61, maxMarks: 70, description: "Good" },
                    { grade: "C+", minMarks: 51, maxMarks: 60, description: "Satisfactory" },
                    { grade: "C", minMarks: 41, maxMarks: 50, description: "Acceptable" },
                    { grade: "D", minMarks: 33, maxMarks: 40, description: "Needs Improvement" },
                    { grade: "E", minMarks: 0, maxMarks: 32, description: "Unsatisfactory" }
                ],
                coScholastic: [
                    { grade: "A+", description: "Outstanding Performance" },
                    { grade: "A", description: "Excellent Performance" },
                    { grade: "B+", description: "Very Good Performance" },
                    { grade: "B", description: "Good Performance" },
                    { grade: "C+", description: "Satisfactory Performance" },
                    { grade: "C", description: "Acceptable Performance" },
                    { grade: "D", description: "Needs Improvement" },
                    { grade: "E", description: "Unsatisfactory Performance" }
                ]
            });
        } finally {
            setIsLoader(false);
        }
    };

    const saveGradeSettings = async () => {
        try {
            setIsLoader(true);
            const response = await axios.post(
                `${API_CONFIG.API_URL}/adminRoute/gradeSettings`,
                gradeSettings,
                {
                    withCredentials: true,
                    headers: {
                        Authorization: `Bearer ${authToken}`,
                        "Content-Type": "application/json",
                    },
                }
            );

            if (response?.data?.success) {
                toast.success("Grade settings saved successfully!");
            } else {
                toast.error("Failed to save grade settings");
            }
        } catch (error) {
            console.error("Error saving grade settings:", error);
            toast.error("Error saving grade settings");
        } finally {
            setIsLoader(false);
        }
    };

    const addNewGradeEntry = () => {
        if (!newGrade.grade || !newGrade.description) {
            toast.error("Please fill in all required fields");
            return;
        }

        if (activeTab === "scholastic" && (!newGrade.minMarks || !newGrade.maxMarks)) {
            toast.error("Please fill in marks range for scholastic grades");
            return;
        }

        const updatedSettings = { ...gradeSettings };
        const newEntry = {
            grade: newGrade.grade,
            description: newGrade.description,
            ...(activeTab === "scholastic" && {
                minMarks: parseInt(newGrade.minMarks),
                maxMarks: parseInt(newGrade.maxMarks)
            })
        };

        updatedSettings[activeTab].push(newEntry);
        setGradeSettings(updatedSettings);
        setNewGrade({ grade: "", minMarks: "", maxMarks: "", description: "" });
        toast.success("New grade entry added!");
    };

    const deleteGradeEntry = (index) => {
        const updatedSettings = { ...gradeSettings };
        updatedSettings[activeTab].splice(index, 1);
        setGradeSettings(updatedSettings);
        toast.success("Grade entry deleted!");
    };

    const updateGradeEntry = (index, field, value) => {
        const updatedSettings = { ...gradeSettings };
        updatedSettings[activeTab][index][field] = field.includes('Marks') ? parseInt(value) : value;
        setGradeSettings(updatedSettings);
    };

    const resetToDefaults = () => {
        const defaultSettings = {
            scholastic: [
                { grade: "A+", minMarks: 91, maxMarks: 100, description: "Outstanding" },
                { grade: "A", minMarks: 81, maxMarks: 90, description: "Excellent" },
                { grade: "B+", minMarks: 71, maxMarks: 80, description: "Very Good" },
                { grade: "B", minMarks: 61, maxMarks: 70, description: "Good" },
                { grade: "C+", minMarks: 51, maxMarks: 60, description: "Satisfactory" },
                { grade: "C", minMarks: 41, maxMarks: 50, description: "Acceptable" },
                { grade: "D", minMarks: 33, maxMarks: 40, description: "Needs Improvement" },
                { grade: "E", minMarks: 0, maxMarks: 32, description: "Unsatisfactory" }
            ],
            coScholastic: [
                { grade: "A+", description: "Outstanding Performance" },
                { grade: "A", description: "Excellent Performance" },
                { grade: "B+", description: "Very Good Performance" },
                { grade: "B", description: "Good Performance" },
                { grade: "C+", description: "Satisfactory Performance" },
                { grade: "C", description: "Acceptable Performance" },
                { grade: "D", description: "Needs Improvement" },
                { grade: "E", description: "Unsatisfactory Performance" }
            ]
        };
        setGradeSettings(defaultSettings);
        toast.success("Reset to default settings!");
    };

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4 sm:p-6">
            {/* Header Section */}
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-6"
            >
                <PageHeaderWithBreadcrumb
                    breadcrumbItems={BreadcrumbList.adminDashboard}
                    title="Grade Settings"
                />
                <p className="text-gray-600 dark:text-gray-400 mt-2">
                    Configure grading system for scholastic and co-scholastic activities
                </p>
            </motion.div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 }}
                    className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700"
                >
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Scholastic Grades</p>
                            <p className="text-2xl font-bold text-gray-900 dark:text-white">{gradeSettings.scholastic.length}</p>
                        </div>
                        <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-full">
                            <FiSettings className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                        </div>
                    </div>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 }}
                    className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700"
                >
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Co-Scholastic Grades</p>
                            <p className="text-2xl font-bold text-gray-900 dark:text-white">{gradeSettings.coScholastic.length}</p>
                        </div>
                        <div className="p-3 bg-green-100 dark:bg-green-900/30 rounded-full">
                            <FiSettings className="w-6 h-6 text-green-600 dark:text-green-400" />
                        </div>
                    </div>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.3 }}
                    className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700"
                >
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Active Tab</p>
                            <p className="text-lg font-bold text-gray-900 dark:text-white capitalize">{activeTab}</p>
                        </div>
                        <div className="p-3 bg-purple-100 dark:bg-purple-900/30 rounded-full">
                            <FiEdit3 className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                        </div>
                    </div>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.4 }}
                    className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700"
                >
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Grades</p>
                            <p className="text-2xl font-bold text-gray-900 dark:text-white">
                                {gradeSettings.scholastic.length + gradeSettings.coScholastic.length}
                            </p>
                        </div>
                        <div className="p-3 bg-orange-100 dark:bg-orange-900/30 rounded-full">
                            <FiPlus className="w-6 h-6 text-orange-600 dark:text-orange-400" />
                        </div>
                    </div>
                </motion.div>
            </div>

            {/* Action Buttons */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="flex flex-wrap gap-4 mb-6"
            >
                <button
                    onClick={saveGradeSettings}
                    className="flex items-center gap-2 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white px-6 py-3 rounded-lg font-medium transition-all duration-200 transform hover:scale-105 shadow-lg"
                >
                    <FiSave className="w-4 h-4" />
                    Save Settings
                </button>
                <button
                    onClick={resetToDefaults}
                    className="flex items-center gap-2 bg-gradient-to-r from-gray-600 to-gray-700 hover:from-gray-700 hover:to-gray-800 text-white px-6 py-3 rounded-lg font-medium transition-all duration-200 transform hover:scale-105 shadow-lg"
                >
                    <FiSettings className="w-4 h-4" />
                    Reset to Defaults
                </button>
            </motion.div>

            {/* Tab Navigation */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
                className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden mb-6"
            >
                <div className="flex border-b border-gray-200 dark:border-gray-700">
                    <button
                        onClick={() => setActiveTab("scholastic")}
                        className={`flex-1 px-6 py-4 text-sm font-medium transition-colors ${
                            activeTab === "scholastic"
                                ? "bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 border-b-2 border-blue-600"
                                : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
                        }`}
                    >
                        📚 Scholastic Grades
                    </button>
                    <button
                        onClick={() => setActiveTab("coScholastic")}
                        className={`flex-1 px-6 py-4 text-sm font-medium transition-colors ${
                            activeTab === "coScholastic"
                                ? "bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 border-b-2 border-green-600"
                                : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
                        }`}
                    >
                        🎨 Co-Scholastic Grades
                    </button>
                </div>

                {/* Add New Grade Form */}
                <div className="p-6 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50">
                    <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                        Add New {activeTab === "scholastic" ? "Scholastic" : "Co-Scholastic"} Grade
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Grade <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                value={newGrade.grade}
                                onChange={(e) => setNewGrade({ ...newGrade, grade: e.target.value })}
                                placeholder="e.g., A+, B, C"
                                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                            />
                        </div>

                        {activeTab === "scholastic" && (
                            <>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Min Marks <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="number"
                                        value={newGrade.minMarks}
                                        onChange={(e) => setNewGrade({ ...newGrade, minMarks: e.target.value })}
                                        placeholder="0"
                                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Max Marks <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="number"
                                        value={newGrade.maxMarks}
                                        onChange={(e) => setNewGrade({ ...newGrade, maxMarks: e.target.value })}
                                        placeholder="100"
                                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                                    />
                                </div>
                            </>
                        )}

                        <div className={activeTab === "scholastic" ? "" : "md:col-span-2"}>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Description <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                value={newGrade.description}
                                onChange={(e) => setNewGrade({ ...newGrade, description: e.target.value })}
                                placeholder="Grade description"
                                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                            />
                        </div>
                    </div>
                    <div className="mt-4">
                        <button
                            onClick={addNewGradeEntry}
                            className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-4 py-2 rounded-lg font-medium transition-all duration-200 transform hover:scale-105 shadow-lg"
                        >
                            <FiPlus className="w-4 h-4" />
                            Add Grade
                        </button>
                    </div>
                </div>

                {/* Grades Table */}
                <div className="overflow-x-auto">
                    <table className="w-full border-collapse">
                        <thead>
                            <tr className="bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300">
                                <th className="px-4 py-3 text-left font-semibold border-b border-gray-200 dark:border-gray-600">
                                    Grade
                                </th>
                                {activeTab === "scholastic" && (
                                    <>
                                        <th className="px-4 py-3 text-center font-semibold border-b border-gray-200 dark:border-gray-600">
                                            Min Marks
                                        </th>
                                        <th className="px-4 py-3 text-center font-semibold border-b border-gray-200 dark:border-gray-600">
                                            Max Marks
                                        </th>
                                    </>
                                )}
                                <th className="px-4 py-3 text-left font-semibold border-b border-gray-200 dark:border-gray-600">
                                    Description
                                </th>
                                <th className="px-4 py-3 text-center font-semibold border-b border-gray-200 dark:border-gray-600">
                                    Actions
                                </th>
                            </tr>
                        </thead>
                        <tbody className="bg-white dark:bg-gray-800">
                            {gradeSettings[activeTab].map((grade, index) => (
                                <tr
                                    key={index}
                                    className={`border-b border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-150 ${
                                        index % 2 === 0 ? 'bg-gray-50/50 dark:bg-gray-700/50' : ''
                                    }`}
                                >
                                    <td className="px-4 py-3">
                                        <input
                                            type="text"
                                            value={grade.grade}
                                            onChange={(e) => updateGradeEntry(index, 'grade', e.target.value)}
                                            className="w-20 px-2 py-1 border border-gray-300 dark:border-gray-600 rounded focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                                        />
                                    </td>
                                    {activeTab === "scholastic" && (
                                        <>
                                            <td className="px-4 py-3 text-center">
                                                <input
                                                    type="number"
                                                    value={grade.minMarks}
                                                    onChange={(e) => updateGradeEntry(index, 'minMarks', e.target.value)}
                                                    className="w-20 px-2 py-1 border border-gray-300 dark:border-gray-600 rounded focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-center"
                                                />
                                            </td>
                                            <td className="px-4 py-3 text-center">
                                                <input
                                                    type="number"
                                                    value={grade.maxMarks}
                                                    onChange={(e) => updateGradeEntry(index, 'maxMarks', e.target.value)}
                                                    className="w-20 px-2 py-1 border border-gray-300 dark:border-gray-600 rounded focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-center"
                                                />
                                            </td>
                                        </>
                                    )}
                                    <td className="px-4 py-3">
                                        <input
                                            type="text"
                                            value={grade.description}
                                            onChange={(e) => updateGradeEntry(index, 'description', e.target.value)}
                                            className="w-full px-2 py-1 border border-gray-300 dark:border-gray-600 rounded focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                                        />
                                    </td>
                                    <td className="px-4 py-3 text-center">
                                        <button
                                            onClick={() => deleteGradeEntry(index)}
                                            className="text-red-500 hover:text-red-700 transition-colors p-1"
                                            title="Delete grade"
                                        >
                                            <FiTrash2 className="w-4 h-4" />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </motion.div>
        </div>
    );
};

export default GradeSettings;
