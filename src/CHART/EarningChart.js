import axios from "axios";
import React, { useEffect, useState } from "react";
import ReactApexChart from "react-apexcharts";
import { API_CONFIG } from '../config/apiConfig';
import { motion, AnimatePresence } from "framer-motion";
import {
  FiRefreshCw,
  FiSettings,
  FiTrendingUp,
  FiTrendingDown,
  FiDollarSign,
  FiBarChart2,
  FiLineChart,
  FiPieChart,
  FiActivity,
  FiFilter,
  FiZoomIn,
  FiZoomOut,
  FiSun,
  FiMoon,
  FiGlobe,
  FiSave,
  FiMaximize2,
  FiEye,
  FiCalendar,
  FiTarget,
  FiDownload
} from "react-icons/fi";

const EarningChart = () => {
  const authToken = localStorage.getItem("token");
  const [incomeDataAll, setIncomeDataAll] = useState([]);
  const [expensesDataAll, setExpensesDataAll] = useState([]);
  const [chartType, setChartType] = useState('area');
  const [isLoading, setIsLoading] = useState(true);
  const [showChartOptions, setShowChartOptions] = useState(false);
  const [theme, setTheme] = useState('auto');
  const [timeRange, setTimeRange] = useState('year');
  const [dataView, setDataView] = useState('both'); // 'income', 'expenses', 'both'

  // Fetch Income Data
  useEffect(() => {
    setIsLoading(true);
    axios
      .get(
        `${API_CONFIG.API_URL}/fees/feeIncomeMonths`,
        {
          withCredentials: true,
          headers: {
            Authorization: `Bearer ${authToken}`,
          },
        }
      )
      .then((response) => {
        // Ensure response.data.data is an array before mapping
        const rawData = response?.data?.data;
        if (Array.isArray(rawData)) {
          const formattedData = rawData.map(value => parseFloat(value.toFixed(2)));
          setIncomeDataAll(formattedData);
        } else {
          console.error("Income API did not return an array in data.data:", rawData);
          setIncomeDataAll([]); // Set to empty array on unexpected format
        }
      })
      .catch((error) => {
        console.log("Error fetching income data:", error.message);
        setIncomeDataAll([]); // Set to empty array on error
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, [authToken]); // Add authToken as dependency if it can change

  // Fetch Expenses Data
  useEffect(() => {
    axios
      .get(
        `${API_CONFIG.API_URL}/employee/salaryExpensesMonths`,
        {
          withCredentials: true,
          headers: {
            Authorization: `Bearer ${authToken}`,
          },
        }
      )
      .then((response) => {
        // Ensure response.data.data is an array before mapping
        const rawData = response?.data?.data;
        if (Array.isArray(rawData)) {
          const formattedData = rawData.map(value => parseFloat(value.toFixed(2)));
          setExpensesDataAll(formattedData);
        } else {
          console.error("Expenses API did not return an array in data.data:", rawData);
          setExpensesDataAll([]); // Set to empty array on unexpected format
        }
      })
      .catch((error) => {
        console.log("Error fetching expenses data:", error.message);
        setExpensesDataAll([]); // Set to empty array on error
      });
  }, [authToken]); // Add authToken as dependency

  // console.log("incomeDataAll before chart update:", incomeDataAll);
  // console.log("expensesDataAll before chart update:", expensesDataAll);

  const [chartData, setChartData] = useState({
    series: [
      {
        name: "Income",
        data: [], // Initialize with empty arrays
      },
      {
        name: "Expenses",
        data: [], // Initialize with empty arrays
      },
    ],
    options: {
      chart: {
        type: chartType,
        toolbar: {
          show: true,
          offsetX: 0,
          offsetY: 0,
          tools: {
            download: true,
            selection: true,
            zoom: true,
            zoomin: true,
            zoomout: true,
            pan: true,
            reset: true,
            customIcons: []
          },
          export: {
            csv: {
              filename: 'Monthly_Income_Expenses_Data',
              columnDelimiter: ',',
              headerCategory: 'Month',
              headerValue: 'Amount'
            },
            svg: {
              filename: 'Monthly_Income_Expenses_Chart'
            },
            png: {
              filename: 'Monthly_Income_Expenses_Chart'
            }
          },
          autoSelected: 'zoom'
        },
        animations: {
          enabled: true,
          easing: 'easeinout',
          speed: 800,
          animateGradually: {
            enabled: true,
            delay: 150
          },
          dynamicAnimation: {
            enabled: true,
            speed: 350
          }
        }
      },
      dataLabels: {
        enabled: false,
      },
      stroke: {
        curve: "smooth",
        width: 3,
      },
      fill: {
        type: 'gradient',
        gradient: {
          shadeIntensity: 1,
          opacityFrom: 0.7,
          opacityTo: 0.3,
          stops: [0, 90, 100]
        }
      },
      colors: ['#00E396', '#FF4560'],
      xaxis: {
        categories: [
          "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
        ],
        labels: {
          style: {
            fontSize: '12px',
            fontWeight: 600,
          }
        }
      },
      tooltip: {
        theme: 'dark',
        x: {
          show: true,
        },
        y: {
          formatter: function (value) {
            return "₹" + value.toLocaleString('en-IN', { minimumFractionDigits: 2 });
          }
        }
      },
      yaxis: {
        labels: {
          formatter: function (value) {
            return "₹" + value.toLocaleString('en-IN', {
              minimumFractionDigits: 0,
              maximumFractionDigits: 0
            });
          },
          style: {
            fontSize: '12px',
            fontWeight: 600,
          }
        }
      },
      legend: {
        show: false, // Hide default legend to prevent overlapping with toolbar
      },
      grid: {
        borderColor: '#e7e7e7',
        strokeDashArray: 5,
      }
    },
  });

  // Unified useEffect to update chart series when income or expenses data changes
  useEffect(() => {
    setChartData((prevChartData) => ({
      ...prevChartData,
      series: [
        {
          name: "Income",
          data: incomeDataAll, // Use the array directly
        },
        {
          name: "Expenses",
          data: expensesDataAll, // Use the array directly
        },
      ],
    }));
  }, [incomeDataAll, expensesDataAll]);


  const totalIncome = incomeDataAll.reduce((a, b) => a + b, 0);
  const totalExpenses = expensesDataAll.reduce((a, b) => a + b, 0);
  const netProfit = totalIncome - totalExpenses;

  const downloadChart = () => {
    // ApexCharts has built-in download functionality
    // This is just for additional custom download options
  };

  const exportToCSV = () => {
    const csvData = [];
    csvData.push(['Month', 'Income (₹)', 'Expenses (₹)']);

    const monthLabels = [
      "January", "February", "March", "April", "May", "June",
      "July", "August", "September", "October", "November", "December"
    ];

    const maxLength = Math.max(incomeDataAll.length, expensesDataAll.length);
    for (let i = 0; i < maxLength; i++) {
      csvData.push([
        monthLabels[i] || '',
        incomeDataAll[i] || 0,
        expensesDataAll[i] || 0
      ]);
    }

    const csvContent = csvData.map(row => row.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `Income_Expenses_Data_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  const toggleFullscreen = () => {
    const chartContainer = document.querySelector('.chart-container');
    if (chartContainer) {
      if (document.fullscreenElement) {
        document.exitFullscreen();
      } else if (chartContainer.requestFullscreen) {
        chartContainer.requestFullscreen();
      }
    }
  };

  const toggleChartOptions = () => {
    setShowChartOptions(!showChartOptions);
  };

  const refreshData = () => {
    setIsLoading(true);
    // Re-fetch data without reloading the entire page
    // Force re-fetch by updating the dependency
    const currentToken = localStorage.getItem("token");

    // Fetch Income Data
    axios
      .get(
        `${API_CONFIG.API_URL}/fees/feeIncomeMonths`,
        {
          withCredentials: true,
          headers: {
            Authorization: `Bearer ${currentToken}`,
          },
        }
      )
      .then((response) => {
        const rawData = response?.data?.data;
        if (Array.isArray(rawData)) {
          const formattedData = rawData.map(value => parseFloat(value.toFixed(2)));
          setIncomeDataAll(formattedData);
        } else {
          setIncomeDataAll([]);
        }
      })
      .catch((error) => {
        console.log("Error fetching income data:", error.message);
        setIncomeDataAll([]);
      });

    // Fetch Expenses Data
    axios
      .get(
        `${API_CONFIG.API_URL}/employee/salaryExpensesMonths`,
        {
          withCredentials: true,
          headers: {
            Authorization: `Bearer ${currentToken}`,
          },
        }
      )
      .then((response) => {
        const rawData = response?.data?.data;
        if (Array.isArray(rawData)) {
          const formattedData = rawData.map(value => parseFloat(value.toFixed(2)));
          setExpensesDataAll(formattedData);
        } else {
          setExpensesDataAll([]);
        }
      })
      .catch((error) => {
        console.log("Error fetching expenses data:", error.message);
        setExpensesDataAll([]);
      })
      .finally(() => {
        setIsLoading(false);
      });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="w-full relative"
    >
      {/* Modern Header with Controls */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-gray-800 dark:to-gray-700 rounded-xl p-6 mb-6 border border-gray-200 dark:border-gray-600">
        <div className="flex flex-col lg:flex-row lg:justify-between lg:items-center gap-4">
          <div>
            <h2 className="dark:text-white text-[#01579b] text-2xl font-bold mb-2 flex items-center gap-2">
              Monthly CashFlow
              <FiTrendingUp className="w-6 h-6" />
            </h2>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Financial overview and performance analytics for the current year
            </p>
          </div>

          {/* Icon-Based Advanced Controls */}
          <div className="flex flex-wrap gap-2">
            {/* Chart Type Icons */}
            {[
              { type: 'area', icon: FiActivity, label: 'Area Chart' },
              { type: 'line', icon: FiTrendingUp, label: 'Line Chart' },
              { type: 'bar', icon: FiBarChart2, label: 'Bar Chart' },
              { type: 'bar', icon: FiDollarSign, label: 'Column Chart', horizontal: true },
            ].map(({ type, icon: Icon, label }) => (
              <motion.button
                key={type}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  setChartType(type);
                  setChartData(prev => ({
                    ...prev,
                    options: {
                      ...prev.options,
                      chart: { ...prev.options.chart, type }
                    }
                  }));
                }}
                className={`p-2 rounded-xl shadow-lg hover:shadow-xl transition-all border ${
                  chartType === type
                    ? 'bg-blue-500 text-white border-blue-400'
                    : 'bg-white/80 dark:bg-gray-700/80 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-gray-600 hover:bg-blue-50 dark:hover:bg-gray-600'
                }`}
                title={label}
              >
                <Icon className="w-4 h-4" />
              </motion.button>
            ))}

            {/* Separator */}
            <div className="w-px h-8 bg-gray-300 dark:bg-gray-600 mx-1" />

            {/* Data View Toggle */}
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => {
                const newView = dataView === 'income' ? 'expenses' : dataView === 'expenses' ? 'both' : 'income';
                setDataView(newView);
              }}
              className="p-2 rounded-xl shadow-lg hover:shadow-xl transition-all bg-white/80 dark:bg-gray-700/80 border border-gray-200 dark:border-gray-600"
              title={`View: ${dataView === 'income' ? 'Income Only' : dataView === 'expenses' ? 'Expenses Only' : 'Both'}`}
            >
              {dataView === 'income' ? (
                <FiTrendingUp className="w-4 h-4 text-green-600" />
              ) : dataView === 'expenses' ? (
                <FiTrendingDown className="w-4 h-4 text-red-600" />
              ) : (
                <FiBarChart2 className="w-4 h-4 text-blue-600" />
              )}
            </motion.button>

            {/* Theme Toggle */}
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setTheme(theme === 'light' ? 'dark' : theme === 'dark' ? 'auto' : 'light')}
              className="p-2 rounded-xl shadow-lg hover:shadow-xl transition-all bg-white/80 dark:bg-gray-700/80 border border-gray-200 dark:border-gray-600"
              title={`Theme: ${theme}`}
            >
              {theme === 'light' ? (
                <FiSun className="w-4 h-4 text-yellow-500" />
              ) : theme === 'dark' ? (
                <FiMoon className="w-4 h-4 text-blue-500" />
              ) : (
                <FiGlobe className="w-4 h-4 text-purple-500" />
              )}
            </motion.button>

            {/* Time Range Toggle */}
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setTimeRange(timeRange === 'year' ? 'quarter' : timeRange === 'quarter' ? 'month' : 'year')}
              className="p-2 rounded-xl shadow-lg hover:shadow-xl transition-all bg-white/80 dark:bg-gray-700/80 border border-gray-200 dark:border-gray-600"
              title={`Time Range: ${timeRange}`}
            >
              <FiCalendar className="w-4 h-4 text-indigo-600" />
            </motion.button>

            {/* Export Options */}
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
            onClick={exportToCSV}
              className="p-2 rounded-xl shadow-lg hover:shadow-xl transition-all bg-white/80 dark:bg-gray-700/80 border border-gray-200 dark:border-gray-600"
              title="Export CSV"
            >
              <FiSave className="w-4 h-4 text-emerald-600" />
            </motion.button>

            {/* View Options */}
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              onClick={toggleChartOptions}
              className="p-2 rounded-xl shadow-lg hover:shadow-xl transition-all bg-white/80 dark:bg-gray-700/80 border border-gray-200 dark:border-gray-600"
              title="Chart Options"
            >
              <FiSettings className="w-4 h-4 text-gray-600" />
            </motion.button>

            {/* Refresh */}
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              onClick={refreshData}
              disabled={isLoading}
              className="p-2 rounded-xl shadow-lg hover:shadow-xl transition-all bg-blue-500 hover:bg-blue-600 text-white border border-blue-400 disabled:opacity-50 disabled:cursor-not-allowed"
              title="Refresh Data"
            >
              <FiRefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            </motion.button>

            {/* Fullscreen */}
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              onClick={toggleFullscreen}
              className="p-2 rounded-xl shadow-lg hover:shadow-xl transition-all bg-white/80 dark:bg-gray-700/80 border border-gray-200 dark:border-gray-600"
              title="Fullscreen"
            >
              <FiMaximize2 className="w-4 h-4 text-orange-600" />
            </motion.button>
          </div>
        </div>
      </div>



      {/* Modern Summary Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 mb-6">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 p-3 sm:p-4 rounded-xl border border-green-200 dark:border-green-700"
        >
          <div className="flex items-center justify-between">
            <div className="min-w-0 flex-1">
              <p className="text-xs sm:text-sm font-medium text-green-600 dark:text-green-400 truncate">Total Income</p>
              <p className="text-lg sm:text-xl lg:text-2xl font-bold text-green-700 dark:text-green-300 truncate">
                ₹{totalIncome.toLocaleString('en-IN')}
              </p>
            </div>
            <motion.div
              whileHover={{ scale: 1.1, rotate: 5 }}
              className="p-2 sm:p-3 bg-green-500 rounded-full flex-shrink-0 ml-2"
            >
              <FiTrendingUp className="w-4 h-4 sm:w-5 sm:h-5 lg:w-6 lg:h-6 text-white" />
            </motion.div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-gradient-to-r from-red-50 to-rose-50 dark:from-red-900/20 dark:to-rose-900/20 p-3 sm:p-4 rounded-xl border border-red-200 dark:border-red-700"
        >
          <div className="flex items-center justify-between">
            <div className="min-w-0 flex-1">
              <p className="text-xs sm:text-sm font-medium text-red-600 dark:text-red-400 truncate">Total Expenses</p>
              <p className="text-lg sm:text-xl lg:text-2xl font-bold text-red-700 dark:text-red-300 truncate">
                ₹{totalExpenses.toLocaleString('en-IN')}
              </p>
            </div>
            <motion.div
              whileHover={{ scale: 1.1, rotate: -5 }}
              className="p-2 sm:p-3 bg-red-500 rounded-full flex-shrink-0 ml-2"
            >
              <FiTrendingDown className="w-4 h-4 sm:w-5 sm:h-5 lg:w-6 lg:h-6 text-white" />
            </motion.div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
          className={`bg-gradient-to-r ${
            netProfit >= 0
              ? 'from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 border-blue-200 dark:border-blue-700'
              : 'from-orange-50 to-amber-50 dark:from-orange-900/20 dark:to-amber-900/20 border-orange-200 dark:border-orange-700'
          } p-3 sm:p-4 rounded-xl border`}
        >
          <div className="flex items-center justify-between">
            <div className="min-w-0 flex-1">
              <p className={`text-xs sm:text-sm font-medium truncate ${
                netProfit >= 0 ? 'text-blue-600 dark:text-blue-400' : 'text-orange-600 dark:text-orange-400'
              }`}>
                Net {netProfit >= 0 ? 'Profit' : 'Loss'}
              </p>
              <p className={`text-lg sm:text-xl lg:text-2xl font-bold truncate ${
                netProfit >= 0 ? 'text-blue-700 dark:text-blue-300' : 'text-orange-700 dark:text-orange-300'
              }`}>
                ₹{Math.abs(netProfit).toLocaleString('en-IN')}
              </p>
            </div>
            <motion.div
              whileHover={{ scale: 1.1, rotate: netProfit >= 0 ? 5 : -5 }}
              className={`p-2 sm:p-3 ${netProfit >= 0 ? 'bg-blue-500' : 'bg-orange-500'} rounded-full flex-shrink-0 ml-2`}
            >
              {netProfit >= 0 ? (
                <FiTrendingUp className="w-4 h-4 sm:w-5 sm:h-5 lg:w-6 lg:h-6 text-white" />
              ) : (
                <FiTrendingDown className="w-4 h-4 sm:w-5 sm:h-5 lg:w-6 lg:h-6 text-white" />
              )}
            </motion.div>
          </div>
        </motion.div>
      </div>

      {/* Chart Container */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="bg-white dark:bg-gray-800 rounded-lg p-3 sm:p-4 lg:p-6 shadow-lg overflow-hidden"
      >
        {isLoading ? (
          <div className="flex items-center justify-center h-64 sm:h-80">
            <div className="animate-spin rounded-full h-8 w-8 sm:h-12 sm:w-12 border-b-2 border-blue-500"></div>
          </div>
        ) : (
          <div id="chart" className="w-full overflow-x-auto">
            <ReactApexChart
              options={{
                ...chartData.options,
                chart: {
                  ...chartData.options.chart,
                  toolbar: {
                    show: true,
                    tools: {
                      download: true,
                      selection: true,
                      zoom: true,
                      zoomin: true,
                      zoomout: true,
                      pan: true,
                      reset: true
                    },
                    export: {
                      csv: {
                        filename: 'Monthly_Income_Expenses',
                        columnDelimiter: ',',
                        headerCategory: 'Month',
                        headerValue: 'Amount'
                      },
                      svg: {
                        filename: 'Monthly_Income_Expenses'
                      },
                      png: {
                        filename: 'Monthly_Income_Expenses'
                      }
                    }
                  }
                },
                responsive: [
                  {
                    breakpoint: 480,
                    options: {
                      chart: {
                        height: 250
                      },
                      legend: {
                        position: 'bottom',
                        fontSize: '12px'
                      },
                      xaxis: {
                        labels: {
                          style: {
                            fontSize: '10px'
                          }
                        }
                      },
                      yaxis: {
                        labels: {
                          style: {
                            fontSize: '10px'
                          }
                        }
                      }
                    }
                  },
                  {
                    breakpoint: 768,
                    options: {
                      chart: {
                        height: 300
                      },
                      legend: {
                        fontSize: '13px'
                      }
                    }
                  }
                ]
              }}
              series={chartData.series}
              type={chartType}
              height={window.innerWidth < 480 ? 250 : window.innerWidth < 768 ? 300 : 350}
            />
          </div>
        )}
      </motion.div>
    </motion.div>
  );
};

export default EarningChart;




// import axios from "axios";
// import React, { useEffect, useState } from "react";
// import ReactApexChart from "react-apexcharts";
// import Cookies from "js-cookie";


// const EarningChart = () => {
//   const authToken = localStorage.getItem("token");
//   const [incomeDataAll, setIncomeDataAll] = useState([]);
//   const [expensesDataAll, setExpensesDataAll] = useState([]);

//   useEffect(() => {
//     axios
//       .get(
//         `${API_CONFIG.API_URL}/fees/feeIncomeMonths`,
//         {
//           withCredentials: true,
//           headers: {
//             Authorization: `Bearer ${authToken}`,
//           },
//         }
//       )
//       .then((response) => {
//          const formattedIncomeData = response?.data?.data?.map(value => parseFloat(value.toFixed(2)));
//         setIncomeDataAll(formattedIncomeData);
//         // console.log("first fee",response.data.data)
//       })
//       .catch((error) => {
//         console.log("error", error.message);
//       });
//   }, []);

//   useEffect(() => {
  
//     setChartData((prevChartData) => ({
//       ...prevChartData,
//       series: [
//         {
//           name: "Income",
//           data: incomeDataAll,
//         },
//         {
//           name: "Expenses",
//           data: expensesDataAll,
//         },
//       ],
//     }));
//   }, [incomeDataAll]);

//   useEffect(() => {
//     axios
//       .get(
//         `${API_CONFIG.API_URL}/employee/salaryExpensesMonths`,
//         {
//           withCredentials: true,
//           headers: {
//             Authorization: `Bearer ${authToken}`,
//           },
//         }
//       )
//       .then((response) => {
//         const formattedIncomeData = response?.data?.data?.map(value => parseFloat(value.toFixed(2)));
//         setExpensesDataAll(formattedIncomeData);
//         // console.log("setExpensesDataAll",response.data.data)
//       })
//       .catch((error) => {
//         console.log("error", error.message);
//       });
//   }, []);
// console?.log("incomeDataAll",incomeDataAll)
//   useEffect(() => {
//     // Update chartData when dataAll changes
//     setChartData((prevChartData) => ({
//       ...prevChartData,
//       series: [
//         {
//           name: "Income",
//           data:  parseFloat(incomeDataAll),
//         },
//         {
//           name: "Expenses",
//           data:  parseFloat(expensesDataAll),
//         },
//       ],
//     }));
//   }, [expensesDataAll]);

//   const [chartData, setChartData] = useState({
//     series: [
//       {
//         name: "Income",
//         data: incomeDataAll,
//       },
//       {
//         name: "Expenses",
//         data: expensesDataAll,
//       },
//     ],
//     options: {
//       chart: {
       
//         type: "area",
//         toolbar: {
//           show: false, // Disable the toolbar
//         },
//       },
//       dataLabels: {
//         enabled: false,
//       },
//       stroke: {
//         curve: "smooth",
//       },
//       xaxis: {
//         categories: [
//           "1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12"
//         ],
//       },
//       tooltip: {
//         x: {
//           format: "MM",
//         },
//       },
//     },
//   });
  

//   return (
//     <div className="w-full">
//     <h2 className="dark:text-white text-[#01579b] dark:bg-secondary-dark-bg  mx-auto  text-base font-thin"
//     // style={{color:"red"}}
//     >
//       Income and Expenses According to Months
//       </h2>
//       <div id="chart">
//         <ReactApexChart
//           options={chartData.options}
//           series={chartData.series}
//           type="area"
//           // height={250}
//           // height={350}
//         />
//       </div>
//     </div>
//   );
// };

// export default EarningChart;


// import axios from "axios";
// import React, { useEffect, useState } from "react";
// import ReactApexChart from "react-apexcharts";
// import Cookies from "js-cookie";


// const EarningChart = () => {
//   const authToken = localStorage.getItem("token");
//   const [incomeDataAll, setIncomeDataAll] = useState([]);
//   const [expensesDataAll, setExpensesDataAll] = useState([]);

//   useEffect(() => {
//     axios
//       .get(
//         `${API_CONFIG.API_URL}/fees/feeIncomeMonths`,
//         {
//           withCredentials: true,
//           headers: {
//             Authorization: `Bearer ${authToken}`,
//           },
//         }
//       )
//       .then((response) => {
//         setIncomeDataAll(response.data.data);
//         console.log("first",response.data.data)
//       })
//       .catch((error) => {
//         console.log("error", error.message);
//       });
//   }, []);

//   useEffect(() => {
  
//     setChartData((prevChartData) => ({
//       ...prevChartData,
//       series: [
//         {
//           name: "Income",
//           data: incomeDataAll,
//         },
//         {
//           name: "Expenses",
//           data: expensesDataAll,
//         },
//       ],
//     }));
//   }, [incomeDataAll]);

//   useEffect(() => {
//     axios
//       .get(
//         `${API_CONFIG.API_URL}/employee/salaryExpensesMonths`,
//         {
//           withCredentials: true,
//           headers: {
//             Authorization: `Bearer ${authToken}`,
//           },
//         }
//       )
//       .then((response) => {
//         setExpensesDataAll(response.data.data);
//         console.log("setExpensesDataAll",response.data.data)
//       })
//       .catch((error) => {
//         console.log("error", error.message);
//       });
//   }, []);

//   useEffect(() => {
//     // Update chartData when dataAll changes
//     setChartData((prevChartData) => ({
//       ...prevChartData,
//       series: [
//         {
//           name: "Income",
//           data: incomeDataAll,
//         },
//         {
//           name: "Expenses",
//           data: expensesDataAll,
//         },
//       ],
//     }));
//   }, [expensesDataAll]);

//   const [chartData, setChartData] = useState({
//     series: [
//       {
//         name: "Income",
//         data: incomeDataAll,
//         // data: [
//         //   10, 40, 60, 40, 28, 19, 39, 37, 363, 337, 637, 363
//         // ],
//       },
//       {
//         name: "Expenses",
//         data: expensesDataAll,
//       },
//     ],
//     options: {
//       chart: {
//         height: 350,
//         type: "area",
//       },
//       dataLabels: {
//         enabled: false,
//       },
//       stroke: {
//         curve: "smooth",
//       },
//       xaxis: {
//         categories: [
//           "1",
//           "2",
//           "3",
//           "4",
//           "5",
//           "6",
//           "7",
//           "8",
//           "9",
//           "10",
//           "11",
//           "12",
//         ],
//       },
//       tooltip: {
//         x: {
//           format: "MM",
//         },
//       },
//     },
//   });



//   return (
//     <div className="w-full">
//     <h2 className="dark:text-white text-[#01579b] dark:bg-secondary-dark-bg  mx-auto  text-base font-thin"
//     // style={{color:"red"}}
//     >
//       Income and Expenses According to Months
//       </h2>
//       <div id="chart">
//         <ReactApexChart
//           options={chartData.options}
//           series={chartData.series}
//           type="area"
//           height={350}
//         />
//       </div>
//     </div>
//   );
// };

// export default EarningChart;
