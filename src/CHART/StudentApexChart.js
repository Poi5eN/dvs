import React, { useState, useEffect } from "react";
import ReactApexChart from "react-apexcharts";
import axios from "axios";
import { useStateContext } from "../contexts/ContextProvider";

const StudentApexChart = () => {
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
    labels: ["Boys", "Girls"],
    colors: [currentColor || "#3B82F6", "#EC4899"],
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

  useEffect(() => {
    const fetchStudentData = async () => {
      try {
        setLoading(true);
        setError(null);

        const response = await axios.get(
          "https://api.digitalvidyasaarthi.in/api/v1/adminRoute/students",
          {
            withCredentials: true,
            headers: {
              Authorization: `Bearer ${authToken}`,
            },
          }
        );

        if (Array.isArray(response.data.allStudent)) {
          const boysCount = response.data.allStudent.filter(
            (student) => student.studentGender === "Male"
          ).length;
          const girlsCount = response.data.allStudent.length - boysCount;

          setSeries([boysCount, girlsCount]);
        } else {
          console.error("Data format is not as expected:", response.data);
          setError("Invalid data format received");
        }
      } catch (error) {
        console.error("Error fetching student data:", error);
        setError("Failed to load student data");
      } finally {
        setLoading(false);
      }
    };

    if (authToken) {
      fetchStudentData();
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
          Student Distribution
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
          <p className="text-sm">No student data available</p>
        </div>
      )}
    </div>
  );
};

export default StudentApexChart;
