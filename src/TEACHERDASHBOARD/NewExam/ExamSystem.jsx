import React from 'react';
import { Link } from 'react-router-dom';
import PageHeaderWithBreadcrumb from '../../Dynamic/PageHeaderWithBreadcrumb';
import BreadcrumbList from '../../Dynamic/BreadcrumbList';

const ExamCard = ({ title, description, link, icon, color, gradient }) => {
    return (
        <Link
            to={link}
            className={`block rounded-xl shadow-lg p-6 relative h-full ${gradient} hover:shadow-xl hover:scale-105 transition-all duration-300 border border-gray-200 dark:border-gray-700 group`}
        >
            <div className="flex items-center justify-between mb-4">
                <div className={`p-3 rounded-full ${color} bg-opacity-20`}>
                    {icon}
                </div>
                <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                </div>
            </div>

            <h3 className="text-xl font-bold mb-2 text-white">{title}</h3>
            <p className="text-white/80 text-sm">{description}</p>

            <div className="absolute bottom-4 right-4 opacity-10 group-hover:opacity-20 transition-opacity duration-300">
                {icon}
            </div>
        </Link>
    );
};

const ExamSystem = () => {
    const examCards = [
        {
            title: "Create Exam",
            description: "Set up new examinations with subjects and assessments",
            link: "/teacher/exams",
            gradient: "bg-gradient-to-br from-blue-600 to-blue-800",
            color: "text-blue-600",
            icon: (
                <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                </svg>
            )
        },
        {
            title: "Allot Marks",
            description: "Assign marks to students for various assessments",
            link: "/teacher/allotmaks",
            gradient: "bg-gradient-to-br from-green-600 to-emerald-700",
            color: "text-green-600",
            icon: (
                <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
            )
        },
        {
            title: "Co-Scholastic Marks",
            description: "Evaluate students on co-curricular activities",
            link: "/teacher/coscholasticmarks",
            gradient: "bg-gradient-to-br from-purple-600 to-indigo-700",
            color: "text-purple-600",
            icon: (
                <svg className="w-8 h-8 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
            )
        },
        {
            title: "Student Marks",
            description: "View and manage individual student performance",
            link: "/teacher/studentsmarks",
            gradient: "bg-gradient-to-br from-orange-600 to-red-600",
            color: "text-orange-600",
            icon: (
                <svg className="w-8 h-8 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
            )
        },
        {
            title: "Generate Reports",
            description: "Create comprehensive academic reports",
            link: "/teacher/generatereport",
            gradient: "bg-gradient-to-br from-teal-600 to-cyan-700",
            color: "text-teal-600",
            icon: (
                <svg className="w-8 h-8 text-teal-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
            )
        },
        {
            title: "Admit Cards",
            description: "Generate and manage student admit cards",
            link: "/teacher/admitcard",
            gradient: "bg-gradient-to-br from-pink-600 to-rose-700",
            color: "text-pink-600",
            icon: (
                <svg className="w-8 h-8 text-pink-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2" />
                </svg>
            )
        }
    ];

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4 sm:p-6">
            {/* Header Section */}
            <div className="mb-8">
                <PageHeaderWithBreadcrumb
                    breadcrumbItems={BreadcrumbList.teacherDashboard}
                    title="Examination System"
                />
                <div className="mt-4 text-center">
                    <p className="text-gray-600 dark:text-gray-400 text-lg">
                        Comprehensive examination management and assessment tools
                    </p>
                </div>
            </div>

            {/* Stats Overview */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Modules</p>
                            <p className="text-2xl font-bold text-gray-900 dark:text-white">{examCards.length}</p>
                        </div>
                        <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-full">
                            <svg className="w-6 h-6 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                            </svg>
                        </div>
                    </div>
                </div>

                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Quick Access</p>
                            <p className="text-2xl font-bold text-gray-900 dark:text-white">✓</p>
                        </div>
                        <div className="p-3 bg-green-100 dark:bg-green-900/30 rounded-full">
                            <svg className="w-6 h-6 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                            </svg>
                        </div>
                    </div>
                </div>

                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Assessment Tools</p>
                            <p className="text-2xl font-bold text-gray-900 dark:text-white">3</p>
                        </div>
                        <div className="p-3 bg-purple-100 dark:bg-purple-900/30 rounded-full">
                            <svg className="w-6 h-6 text-purple-600 dark:text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                            </svg>
                        </div>
                    </div>
                </div>

                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Report Tools</p>
                            <p className="text-2xl font-bold text-gray-900 dark:text-white">2</p>
                        </div>
                        <div className="p-3 bg-orange-100 dark:bg-orange-900/30 rounded-full">
                            <svg className="w-6 h-6 text-orange-600 dark:text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                        </div>
                    </div>
                </div>
            </div>

            {/* Exam Management Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {examCards.map((card, index) => (
                    <ExamCard
                        key={index}
                        title={card.title}
                        description={card.description}
                        link={card.link}
                        icon={card.icon}
                        color={card.color}
                        gradient={card.gradient}
                    />
                ))}
            </div>
        </div>
    );
};

export default ExamSystem;





// import React from 'react';

// const BookingTrendCard = ({ title, value, previousValue, percentageChange, color, trendingUp }) => {
//   return (
//     <div className={`rounded-lg shadow-md p-4 relative h-full ${color}`}>
//       {trendingUp ? (
//         <div className="absolute top-1 right-2 rounded-full bg-green-200 p-1">
//          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="green" className="w-4 h-4">
//             <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 10.5L12 3m0 0l7.5 7.5M12 3v18" />
//         </svg>
//         </div>
//       ) : (
//         <div className="absolute top-1 right-2 rounded-full bg-red-200 p-1">
//          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="red" className="w-4 h-4">
//             <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 13.5L12 21m0 0l-7.5-7.5M12 21V3" />
//         </svg>
//         </div>
//       )}
//       <h3 className="text-lg font-semibold mb-2">{title}</h3>
//       {/* <p className="text-2xl font-bold">{value}</p> */}
//       <div className="flex justify-between">
//       {/* <p className="text-gray-600">{previousValue}</p>
//        <p className="text-green-500 font-medium">{value}</p> */}
//        </div>
//     </div>
//   );
// };


// const BookingTrendDashboard = () => {
//   return (
//     <div className="container mx-auto p-2">
//       {/* <h2 className="text-2xl font-bold mb-4">Booking Trend</h2> */}
//       <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
//       <BookingTrendCard
//           title="Exam"
//           value="5"
//          Link="/Exam"
//           color="bg-blue-100"
//         //    trendingUp={false}
//         />
//       <BookingTrendCard
//           title="Admit Card"
//           value="185"
//           previousValue=""
//             Link="/AdmitCard"
//           percentageChange="370.00"
//           color="bg-orange-100"
//           trendingUp={true}
//         />
//           <BookingTrendCard
//           title="Report Card"
//           value="57"
//             Link="/ReportCard"
//           previousValue="8"
//           percentageChange="712.50"
//           color="bg-red-100"
//           trendingUp={true}
//         />
//           <BookingTrendCard
//           title="Allot Marks"
//           value="57"
//             Link="/AllotMarks"
//           previousValue="8"
//           percentageChange="712.50"
//           color="bg-red-100"
//           trendingUp={true}
//         />
        

//       </div>
//     </div>
//   );
// };

// export default BookingTrendDashboard;