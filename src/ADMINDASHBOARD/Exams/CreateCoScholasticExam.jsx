import React, { useEffect, useState } from "react";
import moment from "moment";
import Select from "react-select";
import { ReactSelect } from "../../Dynamic/ReactSelect/ReactSelect";
import Buttons from "../../Dynamic/utils/Button";
import { ReactInput } from "../../Dynamic/ReactInput/ReactInput";
import { AdminGetAllClasses, createCoScholasticExam, updateCoScholasticExam, getCoScholasticExams, getAdminRouteExams } from "../../Network/AdminApi";
import { toast } from "react-toastify";
import { useStateContext } from "../../contexts/ContextProvider";
import PageHeaderWithBreadcrumb from "../../Dynamic/PageHeaderWithBreadcrumb";
import BreadcrumbList from "../../Dynamic/BreadcrumbList";
import DatePicker from "../../Dynamic/DatePicker/DatePicker";

const initialFormData = {
  name: "",
  term: "",
  classNames: [],
  sections: [],
  startDate: new Date(),
  endDate: new Date(),
  resultPublishDate: new Date(),
  areas: [],
};

const CreateCoScholasticExam = () => {
  const { setIsLoader } = useStateContext();
  const [availableClasses, setAvailableClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState(null);
  const [availableSections, setAvailableSections] = useState([]);
  const [selectedSections, setSelectedSections] = useState([]);
  const [isEdit, setIsEdit] = useState(false);
  const [editingExamId, setEditingExamId] = useState(null);
  const [formData, setFormData] = useState(initialFormData);
  const [loader, setLoader] = useState(false);
  const [newArea, setNewArea] = useState("");
  const [examsList, setExamsList] = useState([]);
  const [availableExams, setAvailableExams] = useState([]);
  const [selectedParentExam, setSelectedParentExam] = useState(null);
  const [coScholasticExamsList, setCoScholasticExamsList] = useState([]);

  const resetForm = () => {
    setFormData(initialFormData);
    setSelectedClass(null);
    setSelectedSections([]);
    setAvailableSections([]);
    setSelectedParentExam(null);
    setIsEdit(false);
    setEditingExamId(null);
    setNewArea("");
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    if (name === "name") {
      setFormData({ ...formData, [name]: value.toUpperCase() });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleTermChange = (option) => {
    setFormData({ ...formData, term: option ? option.target.value : "" });
  };

  const handleTopLevelDateChange = (dateValue, name) => {
    setFormData((prev) => ({ ...prev, [name]: dateValue }));
  };

  const getAllClass = async () => {
    try {
      setIsLoader(true);
      const response = await AdminGetAllClasses();
      if (response?.success) {
        setAvailableClasses(
          response.classes.map((item) => ({
            value: item._id,
            label: item.className,
            sections: item.sections,
          }))
        );
      } else {
        toast.error("Failed to fetch class list.");
      }
    } catch (error) {
      console.log("error", error);
    } finally {
      setIsLoader(false);
    }
  };

  useEffect(() => {
    getAllClass();
    fetchExams();
  }, []);

  const fetchExams = async () => {
    try {
      // Fetch regular academic exams for mapping co-scholastic exams
      const response = await getAdminRouteExams();
      console.log("Regular exams response:", response);
      if (response?.success && response.exams && Array.isArray(response.exams)) {
        setExamsList(response.exams);
      } else {
        setExamsList([]); // Ensure it's always an array
      }

      // Fetch co-scholastic exams for the table
      const coSchResponse = await getCoScholasticExams();
      if (coSchResponse?.success && coSchResponse.coScholasticExams && Array.isArray(coSchResponse.coScholasticExams)) {
        setCoScholasticExamsList(coSchResponse.coScholasticExams);
      } else {
        setCoScholasticExamsList([]);
      }
    } catch (error) {
      console.log("Error fetching exams:", error);
      setExamsList([]);
      setCoScholasticExamsList([]);
    }
  };

  const handleClassSelect = (selectedOption) => {
    setSelectedClass(selectedOption);
    setSelectedSections([]);
    if (selectedOption) {
      setAvailableSections(
        selectedOption.sections.map((s) => ({ value: s, label: s }))
      );
    } else {
      setAvailableSections([]);
    }
    setFormData((prev) => ({
      ...prev,
      classNames: selectedOption ? [selectedOption.label] : [],
      sections: []
    }));
  };

  const handleSectionSelect = (selectedOptions) => {
    setSelectedSections(selectedOptions);
    const sectionValues = selectedOptions ? selectedOptions.map((o) => o.value) : [];
    setFormData((prev) => ({ ...prev, sections: sectionValues }));
  };

  const handleAddArea = () => {
    if (!newArea.trim()) {
      toast.error("Please enter an area name.");
      return;
    }
    if (formData.areas.some(area => area.name.toUpperCase() === newArea.toUpperCase())) {
      toast.error("Area already exists.");
      return;
    }
    setFormData((prev) => ({
      ...prev,
      areas: [...prev.areas, { name: newArea.toUpperCase(), description: "" }]
    }));
    setNewArea("");
    toast.success(`Area "${newArea.toUpperCase()}" added.`);
  };

  const handleRemoveArea = (index) => {
    setFormData((prev) => ({
      ...prev,
      areas: prev.areas.filter((_, i) => i !== index)
    }));
    toast.success("Area removed.");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoader(true);
    setLoader(true);
    try {
      const payload = JSON.parse(JSON.stringify(formData));
      payload.name = payload.name.toUpperCase();
      payload.term = payload.term.toUpperCase();
      payload.startDate = payload.startDate ? moment(payload.startDate).format("YYYY-MM-DD") : "";
      payload.endDate = payload.endDate ? moment(payload.endDate).format("YYYY-MM-DD") : "";
      payload.resultPublishDate = payload.resultPublishDate ? moment(payload.resultPublishDate).format("YYYY-MM-DD") : "";

      const response = isEdit
        ? await updateCoScholasticExam(editingExamId, payload)
        : await createCoScholasticExam(payload);

      if (response.success) {
        toast.success(`Co-scholastic exam ${isEdit ? 'updated' : 'created'} successfully!`);
        resetForm();
        fetchExams();
      } else {
        toast.error(response?.message || `Failed to ${isEdit ? 'update' : 'create'} co-scholastic exam.`);
      }
    } catch (error) {
      toast.error("An error occurred.");
      console.log("error", error);
    } finally {
      setIsLoader(false);
      setLoader(false);
    }
  };

  const handleEdit = (exam) => {
    window.scrollTo(0, 0);
    setIsEdit(true);
    setEditingExamId(exam.coScholasticExamId);

    // Handle class selection
    const cls = availableClasses.find((c) => c.label === exam.classNames[0]);
    if (cls) {
      setSelectedClass(cls);
      setAvailableSections(cls.sections.map(s => ({ value: s, label: s })));
    }

    // Handle section selection
    setSelectedSections(exam.sections.map(s => ({ value: s, label: s })));

    // Handle exam mapping - set the selected exam
    if (exam.examId) {
      setSelectedParentExam(exam.examId);
      setFormData(prev => ({ ...prev, examId: exam.examId }));
    }

    setFormData({
      ...exam,
      startDate: exam.startDate ? moment(exam.startDate, "YYYY-MM-DD").toDate() : null,
      endDate: exam.endDate ? moment(exam.endDate, "YYYY-MM-DD").toDate() : null,
      resultPublishDate: exam.resultPublishDate ? moment(exam.resultPublishDate, "YYYY-MM-DD").toDate() : null,
      examId: exam.examId || "", // Ensure examId is set for editing
    });
  };

  const handleCancel = () => {
    resetForm();
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <PageHeaderWithBreadcrumb
        breadcrumbItems={BreadcrumbList.admission}
        title={isEdit ? "Edit Co-Scholastic Exam" : "Create Co-Scholastic Exam"}
      />

      {/* Modern Header */}
      <div className="bg-gradient-to-r from-green-600 to-teal-600 dark:from-green-800 dark:to-teal-800 rounded-2xl p-6 mb-6 text-white shadow-xl">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold mb-2">
              {isEdit ? '📝 Edit Co-Scholastic Exam' : '🌟 Create New Co-Scholastic Exam'}
            </h1>
            <p className="text-green-100">
              {isEdit ? 'Modify co-scholastic exam details' : 'Set up a new co-scholastic examination with areas'}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="px-3 py-1 bg-white/20 backdrop-blur-sm rounded-full text-sm">
              {formData.areas.length} Areas
            </div>
            <div className="px-3 py-1 bg-white/20 backdrop-blur-sm rounded-full text-sm">
              {formData.sections.length} Sections
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Co-Scholastic Exam Configuration</h2>
          <p className="text-gray-600 dark:text-gray-400 mt-1">Configure exam details and areas for co-scholastic evaluation</p>
        </div>

        <form onSubmit={handleSubmit} className="p-6">
          {/* Basic Exam Information */}
          <div className="bg-gray-50 dark:bg-gray-700/50 rounded-xl p-6 mb-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              📋 Basic Information
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 mb-6">
              <ReactInput
                type="text"
                name="name"
                required
                onChange={handleInputChange}
                value={formData.name}
                label="Exam Name"
              />
              <ReactSelect
                name="term"
                value={formData.term}
                handleChange={handleTermChange}
                label="TERM"
                dynamicOptions={[
                  { label: "TERM 1", value: "TERM 1" },
                  { label: "TERM 2", value: "TERM 2" },
                  { label: "TERM 3", value: "TERM 3" }
                ]}
              />
              <DatePicker
                label={"Start Date"}
                name="startDate"
                value={formData.startDate}
                handleChange={(e) => handleTopLevelDateChange(e.target.value, "startDate")}
              />
              <DatePicker
                label={"End Date"}
                name="endDate"
                value={formData.endDate}
                handleChange={(e) => handleTopLevelDateChange(e.target.value, "endDate")}
              />
              <DatePicker
                label={"Result Publish Date"}
                name="resultPublishDate"
                value={formData.resultPublishDate}
                handleChange={(e) => handleTopLevelDateChange(e.target.value, "resultPublishDate")}
              />
            </div>

            <h4 className="text-md font-medium text-gray-800 dark:text-gray-200 mb-3 flex items-center gap-2">
              🎯 Class & Section Selection
            </h4>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Class</label>
                <Select
                  options={availableClasses}
                  value={selectedClass}
                  onChange={handleClassSelect}
                  placeholder="Select a Class"
                  isSearchable
                  isClearable
                  className="react-select-container"
                  classNamePrefix="react-select"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Sections</label>
                <Select
                  options={availableSections}
                  value={selectedSections}
                  onChange={handleSectionSelect}
                  placeholder="Select Sections"
                  isMulti
                  isSearchable
                  isDisabled={!selectedClass}
                  className="react-select-container"
                  classNamePrefix="react-select"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Link to Academic Exam <span className="text-blue-600">*</span>
                </label>
                <Select
                  options={examsList.map(exam => ({
                    value: exam.examId,
                    label: `${exam.name} - ${exam.examType} (${exam.classNames?.join(', ')})`
                  }))}
                  value={
                    selectedParentExam
                      ? examsList
                          .map(exam => ({
                            value: exam.examId,
                            label: `${exam.name} - ${exam.examType} (${exam.classNames?.join(', ')})`
                          }))
                          .find(option => option.value === selectedParentExam) || null
                      : null
                  }
                  onChange={(selectedOption) => {
                    setSelectedParentExam(selectedOption ? selectedOption.value : null);
                    setFormData({ ...formData, examId: selectedOption ? selectedOption.value : "" });
                  }}
                  placeholder="Select Parent Academic Exam"
                  isSearchable
                  isClearable
                  className="react-select-container"
                  classNamePrefix="react-select"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Co-scholastic exam will be linked to this academic exam for marks allocation
                </p>
              </div>
            </div>
          </div>

          {/* Areas Section */}
          {selectedClass && (
            <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-6 mb-6 border border-blue-200 dark:border-blue-800">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                🏆 Co-Scholastic Areas
              </h3>

              {/* Add Area */}
              <div className="flex gap-3 mb-4">
                <ReactInput
                  type="text"
                  placeholder="Enter Area Name (e.g., Work Education, Art Education, Yoga)"
                  value={newArea}
                  onChange={(e) => setNewArea(e.target.value)}
                  label="New Area"
                />
                <button
                  type="button"
                  onClick={handleAddArea}
                  className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg font-medium transition-colors self-end"
                >
                  ➕ Add Area
                </button>
              </div>

              {/* Areas List */}
              {formData.areas.length > 0 && (
                <div className="space-y-3">
                  <h4 className="font-medium text-gray-700 dark:text-gray-300">Configured Areas:</h4>
                  <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-600 p-4">
                    {formData.areas.map((area, index) => (
                      <div key={index} className="flex justify-between items-center py-2 border-b border-gray-100 dark:border-gray-700 last:border-b-0">
                        <span className="text-gray-900 dark:text-white font-medium">{area.name}</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveArea(index)}
                          className="text-red-600 hover:text-red-800 transition-colors"
                        >
                          🗑️ Remove
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="flex justify-end gap-3">
            {isEdit ? (
              <>
                <Buttons name={"Update Exam"} type="submit" color="blue" disabled={loader} />
                <Buttons name={"Cancel"} type="button" color="gray" onClick={handleCancel} />
              </>
            ) : (
              <Buttons name={"Create Exam"} type="submit" color="blue" disabled={loader} />
            )}
          </div>
        </form>
      </div>

      {/* Exams List */}
      <div className="mt-8 bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Co-Scholastic Exams</h2>
          <p className="text-gray-600 dark:text-gray-400 mt-1">View and manage all co-scholastic exams</p>
        </div>
        <div className="p-6">
          {coScholasticExamsList.length === 0 ? (
            <div className="text-center py-8 text-gray-500 dark:text-gray-400">
              No co-scholastic exams created yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300">
                    <th className="px-4 py-3 text-left font-semibold border-b border-gray-200 dark:border-gray-600">Name</th>
                    <th className="px-4 py-3 text-left font-semibold border-b border-gray-200 dark:border-gray-600">Term</th>
                    <th className="px-4 py-3 text-left font-semibold border-b border-gray-200 dark:border-gray-600">Class</th>
                    <th className="px-4 py-3 text-left font-semibold border-b border-gray-200 dark:border-gray-600">Areas</th>
                    <th className="px-4 py-3 text-center font-semibold border-b border-gray-200 dark:border-gray-600">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {coScholasticExamsList.map((exam) => (
                    <tr key={exam.coScholasticExamId}>
                      <td className="px-4 py-3 border-b border-gray-200 bg-white text-sm dark:bg-gray-800 dark:border-gray-600">{exam.name}</td>
                      <td className="px-4 py-3 border-b border-gray-200 bg-white text-sm dark:bg-gray-800 dark:border-gray-600">{exam.term}</td>
                      <td className="px-4 py-3 border-b border-gray-200 bg-white text-sm dark:bg-gray-800 dark:border-gray-600">{exam.classNames?.join(", ") || "N/A"}</td>
                      <td className="px-4 py-3 border-b border-gray-200 bg-white text-sm dark:bg-gray-800 dark:border-gray-600">
                        {exam.areas && exam.areas.length > 0 ? exam.areas.map(area => area.name).join(", ") : "No areas"}
                      </td>
                      <td className="px-4 py-3 border-b border-gray-200 bg-white text-center dark:bg-gray-800 dark:border-gray-600">
                        <button
                          type="button"
                          onClick={() => handleEdit(exam)}
                          className="text-blue-600 hover:text-blue-800 transition-colors mr-3"
                        >
                          ✏️ Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (window.confirm("Are you sure you want to delete this exam?")) {
                              // Implement delete functionality
                              toast.info("Delete functionality to be implemented");
                            }
                          }}
                          className="text-red-600 hover:text-red-800 transition-colors"
                        >
                          🗑️ Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CreateCoScholasticExam;
