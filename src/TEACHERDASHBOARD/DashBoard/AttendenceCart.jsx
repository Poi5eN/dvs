import React, { useEffect, useState } from "react";
import axios from "axios";
import ReactApexChart from "react-apexcharts";
import { useStateContext } from "../../contexts/ContextProvider";

const AttendenceCart = () => {
    const { currentColor, currentMode } = useStateContext();
    const authToken = localStorage.getItem("token");
    const [series, setSeries] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const options = {
        chart: {
            type: "pie",
            background: 'transparent',
            toolbar: {
                show: false
            }
        },
        labels: ["Present", "Absent"],
        colors: ["#10B981", "#EF4444"], // Green for present, red for absent
        legend: {
            position: "bottom",
            fontSize: "12px",
            fontFamily: "Inter, sans-serif",
            labels: {
                colors: currentMode === 'Dark' ? '#ffffff' : '#374151'
            }
        },
        plotOptions: {
            pie: {
                donut: {
                    size: '45%'
                }
            }
        },
        dataLabels: {
            enabled: true,
            style: {
                fontSize: '12px',
                fontFamily: "Inter, sans-serif",
                fontWeight: 600,
                colors: ['#ffffff']
            }
        },
        responsive: [
            {
                breakpoint: 480,
                options: {
                    chart: {
                        width: 280
                    },
                    legend: {
                        position: "bottom",
                        fontSize: "10px"
                    }
                }
            }
        ],
        tooltip: {
            theme: currentMode === 'Dark' ? 'dark' : 'light'
        }
    };

    const fetchData = async () => {
        try {
            setLoading(true);
            setError(null);

            const date = new Date();
            const selectedDate = new Date(date);
            const year = selectedDate.getFullYear();
            const month = selectedDate.getMonth() + 1;

            const response = await axios.get(
                "https://api.digitalvidyasaarthi.in/api/v1/teacher/getAttendance",
                {
                    params: {
                        year: year,
                        month: month,
                    },
                    withCredentials: true,
                    headers: {
                        Authorization: `Bearer ${authToken}`,
                    },
                }
            );

            if (response.data && response.data.data) {
                const fetchedData = response.data.data;
                let present = 0;
                let absent = 0;

                fetchedData.forEach((student) => {
                    if (student.attendanceData && student.attendanceData.length > 0) {
                        // Get today's attendance or latest attendance record
                        const todayDate = new Date().toISOString().split('T')[0];
                        const todayAttendance = student.attendanceData.find(
                            record => record.date && record.date.split('T')[0] === todayDate
                        ) || student.attendanceData[student.attendanceData.length - 1];

                        if (todayAttendance?.present === true) {
                            present += 1;
                        } else {
                            absent += 1;
                        }
                    } else {
                        absent += 1; // Count as absent if no attendance data
                    }
                });

                setSeries([present, absent]);
            } else {
                console.log("No attendance data found in the response.");
                setSeries([0, 0]);
            }
        } catch (error) {
            console.error("Error while fetching attendance data:", error);
            setError("Failed to load attendance data");
            setSeries([0, 0]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (authToken) {
            fetchData();
        } else {
            setError("Authentication required");
            setLoading(false);
        }
    }, [authToken]);

    if (loading) {
        return (
            <div className="flex items-center justify-center h-48">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2" style={{ borderColor: currentColor }}></div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex items-center justify-center h-48 text-red-500">
                <p className="text-sm">{error}</p>
            </div>
        );
    }

    const totalStudents = series.reduce((a, b) => a + b, 0);

    return (
        <div className="p-4">
            <div className="text-center mb-4">
                <h3 className="text-lg font-semibold mb-1" style={{ color: currentColor }}>
                    Today's Attendance
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                    Total Students: {totalStudents}
                </p>
            </div>

            {totalStudents > 0 ? (
                <div className="flex justify-center">
                    <ReactApexChart
                        options={options}
                        series={series}
                        type="pie"
                        width="100%"
                        height={250}
                    />
                </div>
            ) : (
                <div className="flex items-center justify-center h-48 text-gray-500">
                    <p className="text-sm">No attendance data available</p>
                </div>
            )}
        </div>
    );
};

export default AttendenceCart;
