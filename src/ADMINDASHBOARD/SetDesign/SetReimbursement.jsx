import React, { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import moment from "moment";
import { design, getIDcarddesign } from "../../Network/AdminApi";
import PageHeaderWithBreadcrumb from "../../Dynamic/PageHeaderWithBreadcrumb";
import BreadcrumbList from "../../Dynamic/BreadcrumbList";
const Button = ({ name, onClick, color, style }) => (
    <button style={{ backgroundColor: color || '#007bff', color: 'white', padding: '10px 15px', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '1rem', margin: '5px', ...style }} onClick={onClick}>{name}</button>
);
const detailedSampleStudent = {
    "_id": "680836dcc86519be36edb8b1",
    "studentId": "91b2793f-d08d-4c24-92a6-5d95929bc242",
    "schoolId": "ef335693-3a2a-47c2-8dc6-cb8c882075f5",
    "session": "2026-2027",
    "studentName": "dk",
    "email": "dk1234567890@gmail.com",
    "dateOfBirth": "2025-04-23T00:00:00.000Z",
    "motherName": "Mrs. Mother Sample",
    "fatherName": "dkppppp",
    "parentContact": 1234567890,
    "role": "student",
    "status": "active",
    "gender": "Male",
    "joiningDate": "23-Apr-2025",
    "address": "Delhi ,laxami nagar",
    "contact": 1234567890,
    "class": "I",
    "section": "A",
    "subject": [],
    "guardianName": "Mrs. Guardian Sample",
    "studentImage": {
        "public_id": "students/photos/1745368734538-student_photo_1745368718886.jpeg",
        "url": "https://minio.digitalvidyasaarthi.in/digitalvidyasaarthi/students/photos/1745368734538-student_photo_1745368718886.jpeg"
    },
    "fatherImage": { "public_id": "", "url": "https://via.placeholder.com/60x70/ffcccc?text=Father" },
    "motherImage": { "public_id": "", "url": "https://via.placeholder.com/60x70/ccffcc?text=Mother" },
    "guardianImage": { "public_id": "", "url": "" },
    "admissionNumber": "DI1151",
    "isGenerated": true,
    "isPrinted": false,
    "approvalStatus": "pending",
    "sessionHistory": [],
    "isNewAdmission": true,
    "assignedThirdParty": "d00d14fb-04c1-4cdb-9143-28d815107d90",
    "photoId": "e4555584-e113-41a4-8e11-0bd4c8d31a03",
    "udisePlusDetails": { "mother_name": "", "father_name": "dkppppp", "guardian_name": "" },
    "createdAt": "2025-04-23T00:39:56.140Z",
    "__v": 0,
    "parentAdmissionNumber": "DI1109",
    "parentId": "680836dcc86519be36edb8b6"
};


const defaultFrontTemplate = `
<div style='background-image:url(\${backgroundImage}); background-position: center;background-repeat: no-repeat;width: 210mm;height: 297mm;position: relative;background-size:cover;border:1px solid #ccc; box-sizing: border-box; overflow: hidden;'>
    
   
   
    <div style='position: absolute; left: 220px; top: 350px; width: calc(54mm - 6px); font-family: sans-serif; '>
        <p style='font-size:20px; text-transform: uppercase; margin: 0 0 1px 0; color:"#1a3b51; font-weight: bold; line-height: 1.1;'><span style="margin-left: 0px; font-weight: bold;">\${name}</span></p>
        <p style='font-size:20px; text-transform: uppercase; margin: 15px 0 1px 0; color:"#1a3b51; font-weight: bold; line-height: 1.1;'><span style="margin-left: 49px; font-weight: bold;"> \${father_name}</span></p>
        
        <p style='font-size:20px; text-transform: uppercase; margin: 13px 0 1px 0; color:"#1a3b51; font-weight: bold; line-height: 1.1;'><span style="margin-left: 0px; font-weight: bold;">\${class}</span></p>
          </div>

</div>`;



const SetReimbursement = () => {
    const [idCardData, setIdCardData] = useState(null); // Holds raw API response
    console.log("idCardData",idCardData)
    const [isLoading, setIsLoading] = useState(false); // Loading state
    const [isSaving, setIsSaving] = useState(false); // Saving state
    const [frontTemplate, setFrontTemplate] = useState(defaultFrontTemplate);
 
    const [frontBackgroundImage, setFrontBackgroundImage] = useState("https://via.placeholder.com/204x325/e0f0ff?text=Front+BG");
    const [uploadedFrontImageFile, setUploadedFrontImageFile] = useState(null);
    const decodeBase64 = useCallback((encoded) => {
        try {
            if (!encoded || typeof encoded !== 'string') { return null; }
            // Basic cleaning (remove potential surrounding quotes)
            let cleanEncoded = encoded.trim();
            if (cleanEncoded.startsWith('"') && cleanEncoded.endsWith('"')) {
                cleanEncoded = cleanEncoded.substring(1, cleanEncoded.length - 1);
            }
             const binaryString = window.atob(cleanEncoded);
            const bytes = new Uint8Array(binaryString.length);
            for (let i = 0; i < binaryString.length; i++) { bytes[i] = binaryString.charCodeAt(i); }
            const decoder = new TextDecoder('utf-8'); // Specify UTF-8
            return decoder.decode(bytes);
        } catch (error) {
            console.error("Error decoding base64 string:", error, "Input:", encoded.substring(0, 50) + "..."); // Log truncated input
            toast.error("Failed to decode template from server.");
            return null; // Return null indicating failure
        }
    }, []);

    const fetchTemplate = useCallback(async () => {
        setIsLoading(true);
        try {
            const response = await getIDcarddesign();
            if (response?.success && response?.designFormats?.length > 0) {
                const fetchedData = response.designFormats[0];
                setIdCardData(fetchedData); 
                const decodedFront = decodeBase64(fetchedData.frontTemplate);
               

                if (decodedFront) {
                    console.log("Setting Front Template from API");
                    setFrontTemplate(decodedFront);
                } else {
                     console.log("Using default Front Template (API decode failed or no template)");
                    setFrontTemplate(defaultFrontTemplate); // Fallback to default if decode fails
                }
               

                 if(fetchedData.frontImage) setFrontBackgroundImage(fetchedData?.frontImage?.url);
                //  if(fetchedData.frontImageUrl) setFrontBackgroundImage(fetchedData.frontImageUrl);
               

            } else {
                console.warn("No custom ID card design found or API error. Using default templates.");
                setIdCardData(null);
                setFrontTemplate(defaultFrontTemplate); // Ensure defaults are set
             
            }
        } catch (error) {
            console.error("Error fetching ID card design:", error);
            toast.error(`Could not load ID card template: ${error.message}`);
            setIdCardData(null);
            setFrontTemplate(defaultFrontTemplate); // Fallback on error
         
        } finally {
            setIsLoading(false);
        }
    }, [decodeBase64]); // decodeBase64 is stable due to useCallback

    // Fetch template on initial mount
    useEffect(() => {
        // fetchTemplate();
    }, [fetchTemplate]); // Depend on the stable fetchTemplate function


    // --- Template Rendering ---
    const renderTemplate = useCallback((templateString, backgroundUrl, student) => {
        if (typeof templateString !== 'string') {
            console.error("renderTemplate called with non-string template:", templateString);
            return `<div style='border:1px solid red; color:red; padding:10px;'>Template Error: Invalid template input.</div>`;
        }

        const placeholderPersonImage = "https://via.placeholder.com/80x90.png?text=N/A";
        const data = {
          backgroundImage: backgroundUrl || '',
        //   backgroundImage: backgroundUrl || '',
          studentImage: student?.studentImage?.url || "https://via.placeholder.com/85x95.png?text=No+Img",
          name: student?.studentName?.toUpperCase() || 'N/A',
          class: student?.class ? `${student.class}${student.section ? ` - ${student.section}` : ''}` : 'N/A',
          father_name: student?.fatherName?.toUpperCase() || 'N/A',
          mother_name: student?.motherName?.toUpperCase() || 'N/A',
          mobile: student?.contact || student?.parentContact || 'N/A',
          dob: student?.dateOfBirth ? moment(student.dateOfBirth).format("DD-MM-YYYY") : 'N/A',
          address: student?.address || 'N/A',
          guardianname: student?.guardianName || 'N/A', // Check if this placeholder exists in templates
          session: student?.session || 'N/A',          // Check if this placeholder exists
          fatherImage: student?.fatherImage?.url || placeholderPersonImage,
          motherImage: student?.motherImage?.url || placeholderPersonImage,
          guardianImage: student?.guardianImage?.url || placeholderPersonImage,
          admissionNumber: student?.admissionNumber || 'N/A'
        };

        let renderedHtml = templateString;
        try {
          renderedHtml = renderedHtml.replace(/\$\{\s*([a-zA-Z0-9_]+)\s*\}/g, (match, key) => {
            const cleanKey = key.trim();
            if (data.hasOwnProperty(cleanKey)) {
              return String(data[cleanKey] ?? ''); // Use nullish coalescing for cleaner fallback
            } else {
              console.warn(`Placeholder \${${cleanKey}} not found in data object.`);
              return ''; // Return empty string for missing data
            }
          });
        } catch (error) {
          console.error("Error during template placeholder replacement:", error);
          return `<div style='width: 54mm; height: 86mm; border: 1px solid red; display: flex; align-items: center; justify-content: center; font-size: 8pt; color: red; box-sizing: border-box; text-align: center; padding: 5px; page-break-inside: avoid;'>Template Rendering Error: ${error.message}</div>`;
        }
        return renderedHtml;
    }, []); 

    // --- File Handling ---
     const handleFileChange = (e, side) => {
        const file = e.target.files[0];
        if (file) {
            // Simple type check
            if (!file.type.startsWith('image/')) {
                toast.error("Please upload a valid image file (jpg, png, gif, etc.).");
                e.target.value = null; // Reset input
                return;
            }
            const reader = new FileReader();
            reader.onloadend = () => {
                if (side === 'front') { setFrontBackgroundImage(reader.result); setUploadedFrontImageFile(file); }
               
            };
            reader.onerror = (error) => {
                console.error("FileReader error:", error);
                toast.error(`Error reading ${side} file.`);
                if (side === 'front') { setUploadedFrontImageFile(null); /* Optionally reset preview: setFrontBackgroundImage(...) */ }
              
            };
            reader.readAsDataURL(file);
        } else {
             if (side === 'front') setUploadedFrontImageFile(null);
        }
        
    };

    const handleSaveClick = async () => {
        setIsSaving(true);
        try {
            const formDataToSend = new FormData();
            const utf8ToBase64 = (str) => {
                try {
                     const encoder = new TextEncoder();
                     const uint8Array = encoder.encode(str);
                     const binaryString = String.fromCharCode(...uint8Array); // Convert bytes to binary string
                     return btoa(binaryString);
                } catch (e) {
                    console.error("Base64 encoding error:", e, "Input string:", str.substring(0, 100)+"...");
                    toast.error("Error encoding template data. Check template content.");
                    return null; // Indicate failure
                }
            };

            // Encode the CURRENT templates from state
            const frontBase64 = utf8ToBase64(frontTemplate); // Use state variable
           

            const contentArray = [
                { data: frontBase64, name: "Front Side Template" }, // Changed name for clarity
              
            ];
             formDataToSend.append("content", JSON.stringify(contentArray)); // Append the structured data
            formDataToSend.append("name", idCardData?.name || "reimbursement certificate"); // Use fetched name or default
            formDataToSend.append("type", idCardData?.type || "reimbursementForm");
            formDataToSend.append("description", idCardData?.description || "Front/back design template");
            formDataToSend.append("isDefault", idCardData?.isDefault?.toString() || "true"); // Send as string
            formDataToSend.append("isPublic", idCardData?.isPublic?.toString() || "false");   // Send as string
             let frontImageAppended = false;
            
            if (uploadedFrontImageFile instanceof File) {
                 
                formDataToSend.append(`content[0][image]`, uploadedFrontImageFile, uploadedFrontImageFile.name);
                console.log("Appending Front File:", uploadedFrontImageFile.name);
                frontImageAppended = true;
            }
           

             for (let [key, value] of formDataToSend.entries()) {
                 console.log(key, value);
             }
               const response = await design(formDataToSend);
            if (response?.success) {
               toast.success(response.message || "Designs saved successfully!");
               
            } else {
               toast.error(response?.message || "Failed to save designs.");
            }
        } catch (error) {
            console.error("Save Error:", error);
           
            const errorMsg = error?.response?.data?.message || error?.message || 'An unexpected error occurred while saving.';
            toast.error(errorMsg);
        } finally {
            setIsSaving(false);
        }
    };

    if (isLoading) {
        return <div style={{ padding: '20px', textAlign: 'center' }}>Loading ID Card Template...</div>;
    }

    return (
        <>
            <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
                <PageHeaderWithBreadcrumb breadcrumbItems={BreadcrumbList.admission} title="ID Card Design Editor"/>

                {/* Modern Header */}
                <div className="bg-gradient-to-r from-cyan-600 to-blue-600 dark:from-cyan-800 dark:to-blue-800 rounded-2xl p-6 mb-6 text-white shadow-xl">
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                        <div>
                            <h1 className="text-2xl sm:text-3xl font-bold mb-2">🎨 ID Card Design Editor</h1>
                            <p className="text-cyan-100">Customize and design ID card templates with live preview</p>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="px-3 py-1 bg-white/20 backdrop-blur-sm rounded-full text-sm">
                                Template Editor
                            </div>
                        </div>
                    </div>
                </div>

                <div className="space-y-6">
                    {/* Modern Design Editor */}
                    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
                        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">ID Card Front Side Design</h2>
                            <p className="text-gray-600 dark:text-gray-400 mt-1">Customize the front side template and background</p>
                        </div>

                        <div className="p-6">
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                                {/* Preview Section */}
                                <div className="space-y-4">
                                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Live Preview</h3>
                                    <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-4 bg-gray-50 dark:bg-gray-700/50">
                                        <div
                                            className="mx-auto"
                                            style={{ maxWidth: '210px' }}
                                            dangerouslySetInnerHTML={{ __html: renderTemplate(frontTemplate, frontBackgroundImage, detailedSampleStudent) }}
                                        />
                                    </div>
                                </div>

                                {/* Controls Section */}
                                <div className="space-y-6">
                                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Design Controls</h3>

                                    <div className="space-y-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                                Background Image
                                            </label>
                                            <input
                                                type="file"
                                                id="front-bg-upload"
                                                accept="image/*"
                                                onChange={(e) => handleFileChange(e, 'front')}
                                                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                                            />
                                        </div>

                                        <button
                                            onClick={handleSaveClick}
                                            disabled={isSaving || isLoading}
                                            className="w-full px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 disabled:from-gray-400 disabled:to-gray-500 text-white font-medium rounded-lg shadow-lg hover:shadow-xl transform hover:scale-105 disabled:transform-none disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center gap-2"
                                        >
                                            {isSaving ? (
                                                <>
                                                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                                                    Saving...
                                                </>
                                            ) : (
                                                <>💾 Save Design</>
                                            )}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default SetReimbursement;