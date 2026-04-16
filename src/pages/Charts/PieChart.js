import React, { useState, useEffect } from "react";
import {
  Chart as ChartsJS,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  RadialLinearScale,
  PointElement,
  LineElement,
  CategoryScale,
  LinearScale,
} from "chart.js";
import ChartDataLabels from "chartjs-plugin-datalabels";
import { PolarArea, Doughnut, Pie, Radar, Line } from "react-chartjs-2";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiSettings,
  FiDownload,
  FiRefreshCw,
  FiMaximize2,
  FiShare2,
  FiFilter,
  FiZoomIn,
  FiZoomOut,
  FiSun,
  FiMoon,
  FiPlay,
  FiPause,
  FiBarChart2,
  FiPieChart,
  FiTrendingUp,
  FiGlobe,
  FiSave,
  FiFilter as FiFilterAlt,
} from "react-icons/fi";

ChartsJS?.register(
  Title,
  Tooltip,
  Legend,
  ArcElement,
  RadialLinearScale,
  PointElement,
  LineElement,
  CategoryScale,
  LinearScale,
  ChartDataLabels
);

const PieChart = ({
  chartTitle = "",
  data = [],
  labels = [],
  colors = [],
}) => {
  const [chartType, setChartType] = useState('polar');
  const [showOptions, setShowOptions] = useState(false);
  const [showAdvancedSettings, setShowAdvancedSettings] = useState(false);
  const [theme, setTheme] = useState('auto'); // 'light', 'dark', 'auto'
  const [isAnimated, setIsAnimated] = useState(true);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [dataLabels, setDataLabels] = useState(true);
  const [gradientMode, setGradientMode] = useState(true);
  const [showTotal, setShowTotal] = useState(true);
  const [selectedSlices, setSelectedSlices] = useState([]);
  // Specific color palette for student data
  const studentColors = [
    {
      background: '#9bd29d', // active - light green
      border: '#9bd29d',
      rgba: 'rgba(155, 210, 157, 0.8)'
    },
    {
      background: '#ffc423', // boys - yellow/orange
      border: '#ffc423',
      rgba: 'rgba(255, 196, 35, 0.8)'
    },
    {
      background: '#8ec9f8', // girls - light blue
      border: '#8ec9f8',
      rgba: 'rgba(142, 201, 248, 0.8)'
    },
    {
      background: '#ec4075', // inactive - pink/red
      border: '#ec4075',
      rgba: 'rgba(236, 64, 117, 0.8)'
    },
  ];

  const getBackgroundColors = () => {
    if (colors.length > 0) {
      return colors.map((color, index) => {
        const colorObj = studentColors[index % studentColors.length];
        return gradientMode ? colorObj.background : colorObj.rgba;
      });
    }
    return studentColors.slice(0, data.length || 1).map(color =>
      gradientMode ? color.background : color.rgba
    );
  };

  const getBorderColors = () => {
    if (colors.length > 0) {
      return colors.map((color, index) => studentColors[index % studentColors.length].border);
    }
    return studentColors.slice(0, data.length || 1).map(color => color.border);
  };

  const backgroundColors = getBackgroundColors();
  const borderColors = getBorderColors();

  const chartData = {
    datasets: [
      {
        data: data.length > 0 ? data : [0],
        backgroundColor: backgroundColors,
        borderColor: borderColors,
        borderWidth: 1,
      },
    ],
    labels: labels.length > 0 ? labels : ["No Data"],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: true,
        position: "bottom",
        labels: {
          usePointStyle: true,
          padding: 20,
          font: {
            size: 12,
            weight: 'bold'
          }
        }
      },
      title: {
        display: !!chartTitle,
        text: chartTitle,
        font: {
          size: 16,
          weight: 'bold'
        },
        padding: 20
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleColor: 'white',
        bodyColor: 'white',
        borderColor: 'rgba(255, 255, 255, 0.2)',
        borderWidth: 1,
        cornerRadius: 8,
        displayColors: true,
        callbacks: {
          label: function(context) {
            const total = context.dataset.data.reduce((a, b) => a + b, 0);
            const percentage = ((context.parsed / total) * 100).toFixed(1);
            return `${context.label}: ${context.parsed} (${percentage}%)`;
          }
        }
      }
    },
    layout: {
      padding: 20,
    },
    scales: chartType === 'polar' ? {
      r: {
        beginAtZero: true,
        angleLines: {
          display: true,
        },
        suggestedMin: 0,
      },
    } : {},
    animation: {
      animateRotate: true,
      animateScale: true,
      duration: 1000,
      easing: 'easeOutQuart'
    }
  };

  const downloadChart = () => {
    const canvas = document.querySelector('canvas');
    if (canvas) {
      const url = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = `${chartTitle || 'chart'}.png`;
      link.href = url;
      link.click();
    }
  };

  const refreshChart = () => {
    // Force re-render by changing key
    setChartType(prev => prev);
  };

  const shareChart = () => {
    if (navigator.share) {
      navigator.share({
        title: chartTitle || 'Chart Data',
        text: `Chart showing: ${labels.join(', ')}`,
        url: window.location.href
      });
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(window.location.href);
      alert('Chart link copied to clipboard!');
    }
  };

  const fullscreenChart = () => {
    const chartElement = document.querySelector('.chart-container');
    if (chartElement) {
      if (chartElement.requestFullscreen) {
        chartElement.requestFullscreen();
      }
    }
  };

  const exportToCSV = () => {
    const csvContent = [
      ['Label', 'Value', 'Percentage'],
      ...labels.map((label, index) => {
        const total = data.reduce((a, b) => a + b, 0);
        const percentage = ((data[index] / total) * 100).toFixed(1);
        return [label, data[index], `${percentage}%`];
      })
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `${chartTitle || 'chart'}-data.csv`;
    link.click();
  };

  const toggleAnimation = () => {
    setIsAnimated(!isAnimated);
  };

  const toggleTheme = () => {
    const themes = ['light', 'dark', 'auto'];
    const currentIndex = themes.indexOf(theme);
    const nextIndex = (currentIndex + 1) % themes.length;
    setTheme(themes[nextIndex]);
  };

  const zoomIn = () => {
    setZoomLevel(prev => Math.min(prev + 0.1, 2));
  };

  const zoomOut = () => {
    setZoomLevel(prev => Math.max(prev - 0.1, 0.5));
  };

  const toggleGradient = () => {
    setGradientMode(!gradientMode);
  };

  const toggleDataLabels = () => {
    setDataLabels(!dataLabels);
  };

  const renderChart = () => {
    const enhancedOptions = {
      ...chartOptions,
      animation: isAnimated ? chartOptions.animation : false,
      plugins: {
        ...chartOptions.plugins,
        datalabels: false // Disabled datalabels to prevent blocking chart content
      }
    };

    switch(chartType) {
      case 'doughnut':
        return <Doughnut data={chartData} options={enhancedOptions} />;
      case 'pie':
        return <Pie data={chartData} options={enhancedOptions} />;
      case 'radar':
        const radarData = { ...chartData, labels };
        return <Radar data={radarData} options={enhancedOptions} />;
      case 'line':
        const lineData = {
          ...chartData,
          labels,
          datasets: [{
            ...chartData.datasets[0],
            fill: true,
            tension: 0.4,
          }]
        };
        return <Line data={lineData} options={enhancedOptions} />;
      case 'half-pie':
        const halfPieOptions = {
          ...enhancedOptions,
          circumference: 180,
          rotation: -90,
        };
        return <Pie data={chartData} options={halfPieOptions} />;
      default:
        return <PolarArea data={chartData} options={enhancedOptions} />;
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
      className="relative w-full h-full"
    >
      {/* Enhanced Chart Controls */}
      <div className="absolute top-2 right-2 z-10 flex flex-wrap gap-2">
        <motion.button
          whileHover={{ scale: 1.1, rotate: 5 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => setShowOptions(!showOptions)}
          className="p-2 bg-white/90 dark:bg-gray-700/90 backdrop-blur-md rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-200/50 dark:border-gray-600/50"
          title="Chart Options"
        >
          <motion.div
            animate={{ rotate: showOptions ? 180 : 0 }}
            transition={{ duration: 0.3 }}
          >
            <FiSettings className="w-4 h-4 text-gray-600 dark:text-gray-300" />
          </motion.div>
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.1, y: -2 }}
          whileTap={{ scale: 0.9 }}
          onClick={downloadChart}
          className="p-2 bg-white/90 dark:bg-gray-700/90 backdrop-blur-md rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-200/50 dark:border-gray-600/50"
          title="Download Chart (PNG)"
        >
          <FiDownload className="w-4 h-4 text-blue-600 dark:text-blue-400" />
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={exportToCSV}
          className="p-2 bg-white/90 dark:bg-gray-700/90 backdrop-blur-md rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-200/50 dark:border-gray-600/50"
          title="Export Data (CSV)"
        >
          <FiSave className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.1, rotate: 360 }}
          whileTap={{ scale: 0.9 }}
          onClick={refreshChart}
          className="p-2 bg-white/90 dark:bg-gray-700/90 backdrop-blur-md rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-200/50 dark:border-gray-600/50"
          title="Refresh Chart"
        >
          <FiRefreshCw className="w-4 h-4 text-green-600 dark:text-green-400" />
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={toggleAnimation}
          className="p-2 bg-white/90 dark:bg-gray-700/90 backdrop-blur-md rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-200/50 dark:border-gray-600/50"
          title={isAnimated ? "Disable Animation" : "Enable Animation"}
        >
          {isAnimated ? (
            <FiPause className="w-4 h-4 text-red-600 dark:text-red-400" />
          ) : (
            <FiPlay className="w-4 h-4 text-yellow-600 dark:text-yellow-400" />
          )}
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={toggleTheme}
          className="p-2 bg-white/90 dark:bg-gray-700/90 backdrop-blur-md rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-200/50 dark:border-gray-600/50"
          title="Toggle Theme"
        >
          {theme === 'light' ? (
            <FiSun className="w-4 h-4 text-yellow-600 dark:text-yellow-400" />
          ) : theme === 'dark' ? (
            <FiMoon className="w-4 h-4 text-blue-600 dark:text-blue-400" />
          ) : (
            <FiGlobe className="w-4 h-4 text-purple-600 dark:text-purple-400" />
          )}
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={toggleGradient}
          className="p-2 bg-white/90 dark:bg-gray-700/90 backdrop-blur-md rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-200/50 dark:border-gray-600/50"
          title={gradientMode ? "Solid Colors" : "Gradient Colors"}
        >
          <FiBarChart2 className={`w-4 h-4 ${gradientMode ? 'text-indigo-600 dark:text-indigo-400' : 'text-gray-600 dark:text-gray-400'}`} />
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={toggleDataLabels}
          className="p-2 bg-white/90 dark:bg-gray-700/90 backdrop-blur-md rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-200/50 dark:border-gray-600/50"
          title={dataLabels ? "Hide Data Labels" : "Show Data Labels"}
        >
          <FiPieChart className={`w-4 h-4 ${dataLabels ? 'text-cyan-600 dark:text-cyan-400' : 'text-gray-600 dark:text-gray-400'}`} />
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={zoomIn}
          className="p-2 bg-white/90 dark:bg-gray-700/90 backdrop-blur-md rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-200/50 dark:border-gray-600/50"
          title="Zoom In"
        >
          <FiZoomIn className="w-4 h-4 text-teal-600 dark:text-teal-400" />
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={zoomOut}
          className="p-2 bg-white/90 dark:bg-gray-700/90 backdrop-blur-md rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-200/50 dark:border-gray-600/50"
          title="Zoom Out"
        >
          <FiZoomOut className="w-4 h-4 text-rose-600 dark:text-rose-400" />
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={shareChart}
          className="p-2 bg-white/90 dark:bg-gray-700/90 backdrop-blur-md rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-200/50 dark:border-gray-600/50"
          title="Share Chart"
        >
          <FiShare2 className="w-4 h-4 text-purple-600 dark:text-purple-400" />
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => setShowAdvancedSettings(!showAdvancedSettings)}
          className="p-2 bg-white/90 dark:bg-gray-700/90 backdrop-blur-md rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-200/50 dark:border-gray-600/50"
          title="Advanced Settings"
        >
          <FiFilterAlt className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={fullscreenChart}
          className="p-2 bg-white/90 dark:bg-gray-700/90 backdrop-blur-md rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-200/50 dark:border-gray-600/50"
          title="Fullscreen"
        >
          <FiMaximize2 className="w-4 h-4 text-orange-600 dark:text-orange-400" />
        </motion.button>
      </div>

      {/* Chart Type Options */}
      {showOptions && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="absolute top-14 right-2 z-20 bg-white dark:bg-gray-700 rounded-lg shadow-lg p-3 border border-gray-200 dark:border-gray-600"
        >
          <p className="text-sm font-semibold mb-2 text-gray-700 dark:text-gray-300">Chart Type</p>
          <div className="flex flex-col gap-1">
            {[
              { value: 'polar', label: 'Polar Area', icon: FiTrendingUp },
              { value: 'doughnut', label: 'Doughnut', icon: FiPieChart },
              { value: 'pie', label: 'Pie Chart', icon: FiPieChart },
              { value: 'radar', label: 'Radar Chart', icon: FiBarChart2 },
              { value: 'line', label: 'Line Chart', icon: FiTrendingUp },
              { value: 'half-pie', label: 'Semi-Circle', icon: FiGlobe }
            ].map((option) => (
              <button
                key={option.value}
                onClick={() => {
                  setChartType(option.value);
                  setShowOptions(false);
                }}
                className={`flex items-center gap-2 px-3 py-1 text-sm rounded transition-colors ${
                  chartType === option.value
                    ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white'
                    : 'bg-gray-100 dark:bg-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-500'
                }`}
              >
                <option.icon className="w-4 h-4" />
                {option.label}
              </button>
            ))}
          </div>
        </motion.div>
      )}

      {/* Advanced Settings */}
      {showAdvancedSettings && (
        <motion.div
          initial={{ opacity: 0, y: -10, x: 10 }}
          animate={{ opacity: 1, y: 0, x: 0 }}
          className="absolute top-14 right-32 z-20 bg-white/95 dark:bg-gray-700/95 backdrop-blur-md rounded-xl shadow-xl p-4 border border-gray-200/50 dark:border-gray-600/50 min-w-[280px]"
        >
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-gray-800 dark:text-gray-200">Advanced Settings</h3>
            <motion.button
              whileHover={{ scale: 1.1 }}
              onClick={() => setShowAdvancedSettings(false)}
              className="w-5 h-5 rounded-full bg-gray-200 dark:bg-gray-600 flex items-center justify-center text-xs"
            >
              ×
            </motion.button>
          </div>

          <div className="space-y-3">
            {/* Animation Toggle */}
            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-700 dark:text-gray-300">Animation</span>
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={toggleAnimation}
                className={`w-10 h-5 rounded-full relative ${isAnimated ? 'bg-blue-500' : 'bg-gray-300'}`}
              >
                <motion.div
                  animate={{ x: isAnimated ? 18 : 2 }}
                  className="w-4 h-4 bg-white rounded-full absolute top-0.5"
                />
              </motion.button>
            </div>

            {/* Gradient Toggle */}
            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-700 dark:text-gray-300">Gradients</span>
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={toggleGradient}
                className={`w-10 h-5 rounded-full relative ${gradientMode ? 'bg-purple-500' : 'bg-gray-300'}`}
              >
                <motion.div
                  animate={{ x: gradientMode ? 18 : 2 }}
                  className="w-4 h-4 bg-white rounded-full absolute top-0.5"
                />
              </motion.button>
            </div>

            {/* Data Labels Toggle */}
            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-700 dark:text-gray-300">Data Labels</span>
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={toggleDataLabels}
                className={`w-10 h-5 rounded-full relative ${dataLabels ? 'bg-green-500' : 'bg-gray-300'}`}
              >
                <motion.div
                  animate={{ x: dataLabels ? 18 : 2 }}
                  className="w-4 h-4 bg-white rounded-full absolute top-0.5"
                />
              </motion.button>
            </div>

            {/* Zoom Controls */}
            <div className="border-t border-gray-200 dark:border-gray-600 pt-3">
              <span className="text-xs text-gray-700 dark:text-gray-300 mb-2 block">Zoom Level</span>
              <div className="flex gap-2">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={zoomOut}
                  className="flex-1 px-3 py-1 bg-red-500 hover:bg-red-600 text-white text-xs rounded-lg transition-colors"
                >
                  -
                </motion.button>
                <span className="text-xs text-gray-600 dark:text-gray-400 flex items-center">{(zoomLevel * 100).toFixed(0)}%</span>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={zoomIn}
                  className="flex-1 px-3 py-1 bg-green-500 hover:bg-green-600 text-white text-xs rounded-lg transition-colors"
                >
                  +
                </motion.button>
              </div>
            </div>

            {/* Theme Selector */}
            <div className="border-t border-gray-200 dark:border-gray-600 pt-3">
              <span className="text-xs text-gray-700 dark:text-gray-300 mb-2 block">Theme</span>
              <div className="grid grid-cols-3 gap-1">
                {[
                  { value: 'light', icon: FiSun, label: 'Light' },
                  { value: 'dark', icon: FiMoon, label: 'Dark' },
                  { value: 'auto', icon: FiGlobe, label: 'Auto' }
                ].map(({ value, icon: Icon, label }) => (
                  <motion.button
                    key={value}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setTheme(value)}
                    className={`p-2 rounded-lg text-xs flex flex-col items-center gap-1 ${
                      theme === value
                        ? 'bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-300'
                        : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400'
                    }`}
                  >
                    <Icon className="w-3 h-3" />
                    <span>{label}</span>
                  </motion.button>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* Enhanced Chart Container */}
      <div className="chart-container w-full h-full flex items-center justify-center p-4">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.8, ease: [0.68, -0.55, 0.265, 1.55] }}
          className="relative w-full max-w-md h-full max-h-96"
          style={{ minHeight: "300px" }}
        >
          {renderChart()}
        </motion.div>
      </div>

      {/* Enhanced Chart Summary */}
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 1, duration: 0.5 }}
        className="absolute bottom-2 left-2 bg-white/95 dark:bg-gray-800/95 rounded-lg p-3 shadow-lg border border-gray-200 dark:border-gray-600"
      >
        <div className="flex items-center gap-2">
          <motion.div
            animate={{
              scale: [1, 1.2, 1],
              opacity: [0.7, 1, 0.7]
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              repeatType: "reverse"
            }}
            className="w-2 h-2 bg-blue-500 rounded-full"
          />
          <div>
            <p className="text-xs font-semibold text-gray-700 dark:text-gray-300">
              Total Count
            </p>
            <p className="text-sm font-bold text-blue-600 dark:text-blue-400">
              {data.reduce((a, b) => a + b, 0)}
            </p>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default PieChart;





// import React, { useEffect, useState } from "react";
// import {
//   Chart as ChartsJS,
//   Title,
//   Tooltip,
//   Legend,
//   ArcElement,
//   RadialLinearScale, 
// } from "chart.js";
// import { PolarArea } from "react-chartjs-2"; 

// ChartsJS?.register(
//   Title,
//   Tooltip,
//   Legend, 
//   ArcElement,
//   RadialLinearScale 
// );

// const PieChart = ({ allStudents }) => { 
//   const [chartData, setChartData] = useState({
//     datasets: [
//       {
//         data: [],
//         backgroundColor: [
//           "rgba(0, 121, 107, 0.7)", // #00796b with some opacity
//           "rgba(136, 14, 79, 0.7)",  // #880e4f with some opacity
//         ],
//         borderColor: [ 
//           "rgba(0, 121, 107, 1)",
//           "rgba(136, 14, 79, 1)",
//         ],
//         borderWidth: 1,
//       },
//     ],
//     labels: ["Boys", "Girls",],
//   });

//   const [chartOptions, setChartOptions] = useState({
//     responsive: true,
//     maintainAspectRatio: false,
//     // aspectRatio: 1, // You can adjust this if needed, or remove for default behavior
//     plugins: {
//       legend: {
//         display: true,
//         position: "bottom",
//       },
//       title: { // Optional: Add a chart title directly via options
//         display: false, // Set to true if you want to use this
//         text: 'Student Gender Distribution'
//       }
//     },
//     layout: {
//       padding: {
//         top: 20,
//         bottom: 20,
//         left: 20,
//         right: 20,
//       },
//     },
//     elements: {
//       arc: {
//         borderWidth: 0, 
//       },
//     },
//     scales: { 
//       r: {
//         beginAtZero: true,
       
//         angleLines: {
//           display: true,
//         },
//         suggestedMin: 0,
       
//       },
//     },
//   });

//   useEffect(() => {
//     if (allStudents && allStudents?.length > 0) {
//        const boysCount= allStudents?.filter(s => s.gender ===  "Male" && s.status === "active").length;

     
// const ActiveStudent= allStudents?.filter(
//         (student) => student.status === "active"
//       ).length || 0
// const DeactiveStudent= allStudents.length-ActiveStudent || 0
//        const girlsCount = ActiveStudent - boysCount;
//       setChartData({
//         datasets: [
//           {
//             data: [boysCount, girlsCount,ActiveStudent,DeactiveStudent],
//             backgroundColor: [
//               "rgba(41, 182, 246, 0.7)",  // #29b6f6 with opacity
//               "rgba(240, 98, 146, 0.7)", // #f06292 with opacity
//               "rgba(140, 109, 146, 0.9)", // #f06292 with opacity
//               "rgba(0, 0, 0, 0.9)", // #f06292 with opacity
//             ],
//             borderColor: [
//               "rgba(41, 182, 246, 1)",
//               "rgba(240, 98, 146, 1)",
//                "rgba(140, 109, 146, 0.9)",
//                "rgba(0, 0, 0, 0.9)",
//             ],
//             borderWidth: 1,
     
//           },
//         ],
//         labels: [`Boys: ${boysCount}`, `Girls: ${girlsCount}`,`Active Student:${ActiveStudent}`, `Deactive Student:${DeactiveStudent}`,],
//       });
//     } else {
//       // Handle case with no students, e.g., set empty data
//       setChartData({
//         datasets: [
//           {
//             data: [0, 0],
//             backgroundColor: [
//               "rgba(41, 182, 246, 0.7)",
//               "rgba(240, 98, 146, 0.7)",
//               "rgba(240, 98, 146, 0.7)",
//               "rgba(340, 98, 146, 0.7)",
//             ],
//             borderColor: [
//               "rgba(41, 182, 246, 1)",
//               "rgba(240, 98, 146, 1)",
//               "rgba(140, 109, 146, 1)",
//               "rgba(340, 109, 146, 1)",
//             ],
//             borderWidth: 1,
//           },
//         ],
//         labels: ["Boys: 0", "Girls: 0","ActiveStudent:0"],
//       });
//     }
//   }, [allStudents]);

//   return (
//     <>
//       <h1 className="text-center text-[12px] text-cyan-700 font-semibold">
//         All Students (Gender Distribution)
//       </h1>
//       <div 

//        style={{ height: '400px', width: '400px' }}
//       > 
//         <div style={{ position: 'relative', height: '100%', width: '100%' }}>
//           <PolarArea data={chartData} options={chartOptions} />
//         </div>
//       </div>
//     </>
//   );
// };

// export default PieChart;





// import React, { useEffect, useState } from "react";
// import {
//   Chart as ChartsJS,
//   CategoryScale,
//   LinearScale,
//   BarElement,
//   Title,
//   Tooltip,
//   Legend,
//   ArcElement,
// } from "chart.js";
// import { Pie } from "react-chartjs-2";
// ChartsJS.register(
//   CategoryScale,
//   LinearScale,
//   BarElement,
//   Title,
//   Tooltip,
//   Legend,
//   ArcElement
// );
// const PieChart = ({allStudents}) => {
 
//   const [data, setData] = useState({
//     datasets: [
//       {
//         data: [],
//         backgroundColor: ["#00796b", "#880e4f"],
//       },
//     ],
//     labels: ["Boys", "Girls"],
//     options: {
//       plugins: {
//         legend: {
//           display: true,
//           position: "bottom",
//         },
//       },
//       layout: {
//         padding: {
//           top: 20,
//           bottom: 20,
//           left: 20,
//           right: 20,
//         },
//       },
//       elements: {
//         arc: {
//           borderWidth: 0,
//         },
//       },
//       responsive: true,
//       maintainAspectRatio: false,
//       aspectRatio: 1, // Adjust this value to your desired aspect ratio
//       cutout: "80%", // Adjust the cutout value to change the inner radius of the pie chart
//     },
//   });


//   useEffect(()=>{
//     const boysCount = allStudents.filter(
//       (student) => student.gender === "Male"
//     ).length;
//     const girlsCount = allStudents.length - boysCount;
//     setData({
//       datasets: [
//         {
//           data: [boysCount, girlsCount],
//           backgroundColor: ["#29b6f6", "#f06292"],
//         },
//       ],
//       labels: [`Boys : ${boysCount}`, `Girls : ${girlsCount}`],
//       options: {
//         ...data.options,
//         cutout: "70%", // Adjust the cutout value to change the inner radius of the pie chart
//       },
//     });
//   },[allStudents])

//   return (
//     <>
//       <h1 className="text-center text-[12px] text-cyan-700 font-semibold">
//         All Students
//       </h1>
//       <div className=" rounded-sm flex justify-center items-center ">
//         <div className=" ">
//           <Pie data={data} options={data.options} />
//         </div>
//       </div>
//     </>
//   );
// };

// export default PieChart;
