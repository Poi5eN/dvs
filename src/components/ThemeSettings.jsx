import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MdOutlineCancel,
  MdPalette,
  MdBrightness6,
  MdSettings,
  MdColorLens,
  MdAutoAwesome,
  MdRefresh
} from 'react-icons/md';
import {
  BsCheck,
  BsSun,
  BsMoon,
  BsStars,
  BsEyeFill,
  BsDisplay
} from 'react-icons/bs';
import {
  FiSun,
  FiMoon,
  FiMonitor,
  FiEye,
  FiSettings as FiSettingsIcon
} from 'react-icons/fi';
import { TooltipComponent } from '@syncfusion/ej2-react-popups';
import { themeColors } from '../data/dummy';
import { useStateContext } from '../contexts/ContextProvider';
import { LAYOUT_CONSTANTS } from '../utils/layoutConstants';

const ThemeSettings = () => {
  const { setColor, setMode, currentMode, currentColor, setThemeSettings } = useStateContext();
  const [activeTab, setActiveTab] = useState('appearance');
  const [customColor, setCustomColor] = useState(currentColor);
  const [fontSize, setFontSize] = useState('medium');
  const [borderRadius, setBorderRadius] = useState('medium');
  const [animations, setAnimations] = useState(true);
  const [layoutDensity, setLayoutDensity] = useState('comfortable');
  const [accentColor, setAccentColor] = useState('#3b82f6');
  const [sidebarStyle, setSidebarStyle] = useState('modern');
  const [cardStyle, setCardStyle] = useState('elevated');
  const [navigationStyle, setNavigationStyle] = useState('floating');
  const [backgroundPattern, setBackgroundPattern] = useState('none');

  // Enhanced theme colors with gradients
  const enhancedThemeColors = [
    ...themeColors,
    { name: 'sunset-gradient', color: 'linear-gradient(135deg, #ff6b6b, #ffa500)', isGradient: true },
    { name: 'ocean-gradient', color: 'linear-gradient(135deg, #667eea, #764ba2)', isGradient: true },
    { name: 'forest-gradient', color: 'linear-gradient(135deg, #11998e, #38ef7d)', isGradient: true },
    { name: 'royal-gradient', color: 'linear-gradient(135deg, #667eea, #764ba2)', isGradient: true },
  ];

  const themePresets = [
    { name: 'Professional', mode: 'Light', color: '#01579b', description: 'Clean and professional', accent: '#3b82f6' },
    { name: 'Dark Pro', mode: 'Dark', color: '#1c2541', description: 'Dark and elegant', accent: '#6366f1' },
    { name: 'Vibrant', mode: 'Light', color: '#7352FF', description: 'Colorful and energetic', accent: '#8b5cf6' },
    { name: 'Nature', mode: 'Light', color: '#2E765E', description: 'Natural and calming', accent: '#10b981' },
    { name: 'Sunset', mode: 'Light', color: '#f59e0b', description: 'Warm and inviting', accent: '#f97316' },
    { name: 'Ocean', mode: 'Dark', color: '#0891b2', description: 'Deep and mysterious', accent: '#06b6d4' },
    { name: 'Rose Gold', mode: 'Light', color: '#e11d48', description: 'Elegant and modern', accent: '#f43f5e' },
    { name: 'Midnight', mode: 'Dark', color: '#1e1b4b', description: 'Ultra dark theme', accent: '#4f46e5' },
  ];

  const layoutDensityOptions = [
    { value: 'compact', label: 'Compact', description: 'More content, less spacing' },
    { value: 'comfortable', label: 'Comfortable', description: 'Balanced spacing' },
    { value: 'spacious', label: 'Spacious', description: 'More breathing room' },
  ];

  const cardStyleOptions = [
    { value: 'flat', label: 'Flat', description: 'Minimal design' },
    { value: 'elevated', label: 'Elevated', description: 'Subtle shadows' },
    { value: 'outlined', label: 'Outlined', description: 'Border emphasis' },
    { value: 'glass', label: 'Glass', description: 'Glassmorphism effect' },
  ];

  const backgroundPatterns = [
    { value: 'none', label: 'None', description: 'Solid background' },
    { value: 'dots', label: 'Dots', description: 'Subtle dot pattern' },
    { value: 'grid', label: 'Grid', description: 'Grid pattern' },
    { value: 'waves', label: 'Waves', description: 'Flowing waves' },
    { value: 'geometric', label: 'Geometric', description: 'Modern shapes' },
  ];

  useEffect(() => {
    // Load saved preferences
    const savedFontSize = localStorage.getItem('fontSize') || 'medium';
    const savedBorderRadius = localStorage.getItem('borderRadius') || 'medium';
    const savedAnimations = localStorage.getItem('animations') !== 'false';
    const savedLayoutDensity = localStorage.getItem('layoutDensity') || 'comfortable';
    const savedAccentColor = localStorage.getItem('accentColor') || '#3b82f6';
    const savedSidebarStyle = localStorage.getItem('sidebarStyle') || 'modern';
    const savedCardStyle = localStorage.getItem('cardStyle') || 'elevated';
    const savedNavigationStyle = localStorage.getItem('navigationStyle') || 'floating';
    const savedBackgroundPattern = localStorage.getItem('backgroundPattern') || 'none';

    setFontSize(savedFontSize);
    setBorderRadius(savedBorderRadius);
    setAnimations(savedAnimations);
    setLayoutDensity(savedLayoutDensity);
    setAccentColor(savedAccentColor);
    setSidebarStyle(savedSidebarStyle);
    setCardStyle(savedCardStyle);
    setNavigationStyle(savedNavigationStyle);
    setBackgroundPattern(savedBackgroundPattern);

    // Apply saved settings to document
    applyLayoutDensity(savedLayoutDensity);
    applyAccentColor(savedAccentColor);
    applyCardStyle(savedCardStyle);
    applyBackgroundPattern(savedBackgroundPattern);
  }, []);

  // Apply functions
  const applyLayoutDensity = (density) => {
    const densityValues = {
      compact: { spacing: '0.5rem', padding: '0.75rem' },
      comfortable: { spacing: '1rem', padding: '1rem' },
      spacious: { spacing: '1.5rem', padding: '1.5rem' }
    };
    const values = densityValues[density];
    document.documentElement.style.setProperty('--layout-spacing', values.spacing);
    document.documentElement.style.setProperty('--layout-padding', values.padding);
  };

  const applyAccentColor = (color) => {
    document.documentElement.style.setProperty('--accent-color', color);
    document.documentElement.style.setProperty('--accent-color-rgb', hexToRgb(color));
  };

  const applyCardStyle = (style) => {
    const styleValues = {
      flat: { shadow: 'none', border: '1px solid var(--border-color)' },
      elevated: { shadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)', border: 'none' },
      outlined: { shadow: 'none', border: '2px solid var(--accent-color)' },
      glass: { shadow: '0 8px 32px rgba(0, 0, 0, 0.1)', border: '1px solid rgba(255, 255, 255, 0.2)', backdrop: 'blur(10px)' }
    };
    const values = styleValues[style];
    document.documentElement.style.setProperty('--card-shadow', values.shadow);
    document.documentElement.style.setProperty('--card-border', values.border);
    if (values.backdrop) {
      document.documentElement.style.setProperty('--card-backdrop', values.backdrop);
    }
  };

  const applyBackgroundPattern = (pattern) => {
    const patterns = {
      none: 'none',
      dots: 'radial-gradient(circle, rgba(0,0,0,0.1) 1px, transparent 1px)',
      grid: 'linear-gradient(rgba(0,0,0,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(0,0,0,0.05) 1px, transparent 1px)',
      waves: 'url("data:image/svg+xml,%3Csvg width="60" height="60" viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg"%3E%3Cg fill="none" fill-rule="evenodd"%3E%3Cg fill="%23000" fill-opacity="0.05"%3E%3Cpath d="M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z"/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")',
      geometric: 'url("data:image/svg+xml,%3Csvg width="40" height="40" viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg"%3E%3Cg fill="none" fill-rule="evenodd"%3E%3Cg fill="%23000" fill-opacity="0.05"%3E%3Cpolygon points="20 20 40 0 20 0"/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")'
    };
    document.documentElement.style.setProperty('--background-pattern', patterns[pattern]);
  };

  const hexToRgb = (hex) => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? `${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)}` : '0, 0, 0';
  };

  const handlePresetApply = (preset) => {
    setMode({ target: { value: preset.mode } });
    setColor(preset.color);
    if (preset.accent) {
      setAccentColor(preset.accent);
      applyAccentColor(preset.accent);
      localStorage.setItem('accentColor', preset.accent);
    }
  };

  const handleCustomColorApply = () => {
    setColor(customColor);
  };

  const handleFontSizeChange = (size) => {
    setFontSize(size);
    localStorage.setItem('fontSize', size);
    // Apply font size to document root
    document.documentElement.style.setProperty('--font-size-scale',
      size === 'small' ? '0.875' : size === 'large' ? '1.125' : '1'
    );
  };

  const handleBorderRadiusChange = (radius) => {
    setBorderRadius(radius);
    localStorage.setItem('borderRadius', radius);
    // Apply border radius to document root
    document.documentElement.style.setProperty('--border-radius-scale',
      radius === 'small' ? '0.5' : radius === 'large' ? '1.5' : '1'
    );
  };

  const handleAnimationsToggle = () => {
    const newValue = !animations;
    setAnimations(newValue);
    localStorage.setItem('animations', newValue.toString());
    // Apply animations preference
    document.documentElement.style.setProperty('--animation-duration',
      newValue ? '0.3s' : '0s'
    );
  };

  // New handlers for advanced settings
  const handleLayoutDensityChange = (density) => {
    setLayoutDensity(density);
    localStorage.setItem('layoutDensity', density);
    applyLayoutDensity(density);
  };

  const handleAccentColorChange = (color) => {
    setAccentColor(color);
    localStorage.setItem('accentColor', color);
    applyAccentColor(color);
  };

  const handleCardStyleChange = (style) => {
    setCardStyle(style);
    localStorage.setItem('cardStyle', style);
    applyCardStyle(style);
  };

  const handleNavigationStyleChange = (style) => {
    setNavigationStyle(style);
    localStorage.setItem('navigationStyle', style);
  };

  const handleBackgroundPatternChange = (pattern) => {
    setBackgroundPattern(pattern);
    localStorage.setItem('backgroundPattern', pattern);
    applyBackgroundPattern(pattern);
  };

  const resetToDefaults = () => {
    setMode({ target: { value: 'Light' } });
    setColor('#01579b');
    setCustomColor('#01579b');
    handleFontSizeChange('medium');
    handleBorderRadiusChange('medium');
    setAnimations(true);
    handleLayoutDensityChange('comfortable');
    handleAccentColorChange('#3b82f6');
    handleCardStyleChange('elevated');
    handleNavigationStyleChange('floating');
    handleBackgroundPatternChange('none');
  };

  return (
    <div
      className={`bg-black/50 backdrop-blur-sm w-screen fixed nav-item top-0 right-0 inset-0 z-[${LAYOUT_CONSTANTS.Z_INDEX.THEME_SETTINGS}]`}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          setThemeSettings(false);
        }
      }}
      style={{ zIndex: LAYOUT_CONSTANTS.Z_INDEX.THEME_SETTINGS }}
    >
      <motion.div
        initial={{ x: 400, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: 400, opacity: 0 }}
        transition={{ type: "spring", damping: 25, stiffness: 200 }}
        className="float-right h-screen dark:text-gray-200 bg-white dark:bg-gray-900 w-96 shadow-2xl border-l border-gray-200 dark:border-gray-700 flex flex-col"
      >
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-gray-800 dark:to-gray-700">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-white dark:bg-gray-800 rounded-xl shadow-sm">
              <MdSettings className="text-xl text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <h2 className="font-bold text-lg text-gray-900 dark:text-white">Theme Settings</h2>
              <p className="text-sm text-gray-500 dark:text-gray-400">Customize your experience</p>
            </div>
          </div>
          <motion.button
            whileHover={{ scale: 1.1, rotate: 90 }}
            whileTap={{ scale: 0.9 }}
            type="button"
            onClick={() => setThemeSettings(false)}
            className="p-2 rounded-xl bg-red-50 hover:bg-red-100 dark:bg-red-900/20 dark:hover:bg-red-900/40 transition-all duration-200 text-red-500 dark:text-red-400 border border-red-200 dark:border-red-700 shadow-sm hover:shadow-md"
            title="Close Theme Settings"
          >
            <MdOutlineCancel className="text-xl" />
          </motion.button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800">
          {[
            { id: 'appearance', label: 'Appearance', icon: MdPalette },
            { id: 'colors', label: 'Colors', icon: MdColorLens },
            { id: 'advanced', label: 'Advanced', icon: FiSettingsIcon }
          ].map((tab) => (
            <motion.button
              key={tab.id}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 flex items-center justify-center space-x-2 py-3 px-4 text-sm font-medium transition-all duration-200 ${
                activeTab === tab.id
                  ? 'text-blue-600 dark:text-blue-400 border-b-2 border-blue-600 dark:border-blue-400 bg-white dark:bg-gray-900'
                  : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
              }`}
            >
              <tab.icon className="text-lg" />
              <span className="hidden sm:block">{tab.label}</span>
            </motion.button>
          ))}
        </div>

        {/* Content - Enhanced Scrolling */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden p-6 space-y-6 scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-gray-600 scrollbar-track-gray-100 dark:scrollbar-track-gray-800">
          <AnimatePresence mode="wait">
            {activeTab === 'appearance' && (
              <motion.div
                key="appearance"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-6"
              >
                {/* Theme Mode */}
                <div className="space-y-3">
                  <h3 className="font-semibold text-gray-900 dark:text-white flex items-center space-x-2">
                    <MdBrightness6 className="text-lg" />
                    <span>Theme Mode</span>
                  </h3>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { value: 'Light', icon: FiSun, label: 'Light', desc: 'Clean and bright' },
                      { value: 'Dark', icon: FiMoon, label: 'Dark', desc: 'Easy on the eyes' }
                    ].map((mode) => (
                      <motion.label
                        key={mode.value}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        className={`relative flex flex-col items-center p-4 rounded-xl border-2 cursor-pointer transition-all duration-200 ${
                          currentMode === mode.value
                            ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                            : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                        }`}
                      >
                        <input
                          type="radio"
                          name="theme"
                          value={mode.value}
                          onChange={setMode}
                          checked={currentMode === mode.value}
                          className="sr-only"
                        />
                        <mode.icon className={`text-2xl mb-2 ${
                          currentMode === mode.value ? 'text-blue-600 dark:text-blue-400' : 'text-gray-400'
                        }`} />
                        <span className="font-medium text-sm">{mode.label}</span>
                        <span className="text-xs text-gray-500 dark:text-gray-400 text-center">{mode.desc}</span>
                        {currentMode === mode.value && (
                          <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            className="absolute top-2 right-2 w-5 h-5 bg-blue-600 rounded-full flex items-center justify-center"
                          >
                            <BsCheck className="text-white text-sm" />
                          </motion.div>
                        )}
                      </motion.label>
                    ))}
                  </div>
                </div>

                {/* Quick Presets */}
                <div className="space-y-3">
                  <h3 className="font-semibold text-gray-900 dark:text-white flex items-center space-x-2">
                    <BsStars className="text-lg" />
                    <span>Quick Presets</span>
                  </h3>
                  <div className="grid grid-cols-2 gap-3">
                    {themePresets.map((preset, index) => (
                      <motion.button
                        key={preset.name}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => handlePresetApply(preset)}
                        className="p-3 rounded-xl border border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 transition-all duration-200 text-left"
                      >
                        <div className="flex items-center space-x-3 mb-2">
                          <div
                            className="w-4 h-4 rounded-full border-2 border-white shadow-sm"
                            style={{ backgroundColor: preset.color }}
                          />
                          <span className="font-medium text-sm">{preset.name}</span>
                        </div>
                        <p className="text-xs text-gray-500 dark:text-gray-400">{preset.description}</p>
                      </motion.button>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'colors' && (
              <motion.div
                key="colors"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-6"
              >
                {/* Theme Colors */}
                <div className="space-y-3">
                  <h3 className="font-semibold text-gray-900 dark:text-white">Primary Colors</h3>
                  <div className="grid grid-cols-6 gap-3">
                    {enhancedThemeColors.filter(item => !item.isGradient).map((item, index) => (
                      <TooltipComponent key={index} content={item.name || 'Custom Color'} position="TopCenter">
                        <motion.button
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                          type="button"
                          className={`relative w-10 h-10 rounded-xl shadow-md transition-all duration-200 ${
                            item.color === currentColor ? 'ring-2 ring-offset-2 ring-blue-500' : ''
                          }`}
                          style={{ backgroundColor: item.color }}
                          onClick={() => setColor(item.color)}
                        >
                          {item.color === currentColor && (
                            <motion.div
                              initial={{ scale: 0 }}
                              animate={{ scale: 1 }}
                              className="absolute inset-0 flex items-center justify-center"
                            >
                              <BsCheck className="text-white text-lg font-bold drop-shadow-lg" />
                            </motion.div>
                          )}
                        </motion.button>
                      </TooltipComponent>
                    ))}
                  </div>
                </div>

                {/* Custom Color */}
                <div className="space-y-3">
                  <h3 className="font-semibold text-gray-900 dark:text-white">Custom Color</h3>
                  <div className="flex items-center space-x-3">
                    <input
                      type="color"
                      value={customColor}
                      onChange={(e) => setCustomColor(e.target.value)}
                      className="w-12 h-12 rounded-xl border-2 border-gray-200 dark:border-gray-700 cursor-pointer"
                    />
                    <div className="flex-1">
                      <input
                        type="text"
                        value={customColor}
                        onChange={(e) => setCustomColor(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-800 dark:text-white"
                        placeholder="#000000"
                      />
                    </div>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={handleCustomColorApply}
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      Apply
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'advanced' && (
              <motion.div
                key="advanced"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-6"
              >
                {/* Font Size */}
                <div className="space-y-3">
                  <h3 className="font-semibold text-gray-900 dark:text-white flex items-center space-x-2">
                    <BsEyeFill className="text-lg" />
                    <span>Font Size</span>
                  </h3>
                  <div className="grid grid-cols-3 gap-3">
                    {[
                      { value: 'small', label: 'Small', desc: 'Compact' },
                      { value: 'medium', label: 'Medium', desc: 'Default' },
                      { value: 'large', label: 'Large', desc: 'Comfortable' }
                    ].map((size) => (
                      <motion.button
                        key={size.value}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => handleFontSizeChange(size.value)}
                        className={`p-3 rounded-xl border-2 transition-all duration-200 text-center ${
                          fontSize === size.value
                            ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400'
                            : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                        }`}
                      >
                        <div className={`font-medium ${
                          size.value === 'small' ? 'text-sm' :
                          size.value === 'large' ? 'text-lg' : 'text-base'
                        }`}>
                          {size.label}
                        </div>
                        <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">{size.desc}</div>
                      </motion.button>
                    ))}
                  </div>
                </div>

                {/* Border Radius */}
                <div className="space-y-3">
                  <h3 className="font-semibold text-gray-900 dark:text-white flex items-center space-x-2">
                    <BsDisplay className="text-lg" />
                    <span>Border Radius</span>
                  </h3>
                  <div className="grid grid-cols-3 gap-3">
                    {[
                      { value: 'small', label: 'Sharp', desc: 'Minimal curves' },
                      { value: 'medium', label: 'Rounded', desc: 'Balanced' },
                      { value: 'large', label: 'Smooth', desc: 'Very rounded' }
                    ].map((radius) => (
                      <motion.button
                        key={radius.value}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => handleBorderRadiusChange(radius.value)}
                        className={`p-3 border-2 transition-all duration-200 text-center ${
                          radius.value === 'small' ? 'rounded-sm' :
                          radius.value === 'large' ? 'rounded-2xl' : 'rounded-xl'
                        } ${
                          borderRadius === radius.value
                            ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400'
                            : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                        }`}
                      >
                        <div className="font-medium text-sm">{radius.label}</div>
                        <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">{radius.desc}</div>
                      </motion.button>
                    ))}
                  </div>
                </div>

                {/* Layout Density */}
                <div className="space-y-3">
                  <h3 className="font-semibold text-gray-900 dark:text-white flex items-center space-x-2">
                    <FiMonitor className="text-lg" />
                    <span>Layout Density</span>
                  </h3>
                  <div className="grid grid-cols-3 gap-3">
                    {layoutDensityOptions.map((density) => (
                      <motion.button
                        key={density.value}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => handleLayoutDensityChange(density.value)}
                        className={`p-3 rounded-xl border-2 transition-all duration-200 text-center ${
                          layoutDensity === density.value
                            ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400'
                            : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                        }`}
                      >
                        <div className="font-medium text-sm">{density.label}</div>
                        <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">{density.description}</div>
                      </motion.button>
                    ))}
                  </div>
                </div>

                {/* Accent Color */}
                <div className="space-y-3">
                  <h3 className="font-semibold text-gray-900 dark:text-white flex items-center space-x-2">
                    <MdColorLens className="text-lg" />
                    <span>Accent Color</span>
                  </h3>
                  <div className="flex items-center space-x-3">
                    <input
                      type="color"
                      value={accentColor}
                      onChange={(e) => handleAccentColorChange(e.target.value)}
                      className="w-12 h-12 rounded-xl border-2 border-gray-200 dark:border-gray-700 cursor-pointer"
                    />
                    <div className="flex-1">
                      <div className="text-sm font-medium text-gray-900 dark:text-white">Custom Accent</div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">Choose your preferred accent color</div>
                    </div>
                  </div>
                </div>

                {/* Card Style */}
                <div className="space-y-3">
                  <h3 className="font-semibold text-gray-900 dark:text-white flex items-center space-x-2">
                    <BsDisplay className="text-lg" />
                    <span>Card Style</span>
                  </h3>
                  <div className="grid grid-cols-2 gap-3">
                    {cardStyleOptions.map((style) => (
                      <motion.button
                        key={style.value}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => handleCardStyleChange(style.value)}
                        className={`p-3 rounded-xl border-2 transition-all duration-200 text-center ${
                          cardStyle === style.value
                            ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400'
                            : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                        }`}
                      >
                        <div className="font-medium text-sm">{style.label}</div>
                        <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">{style.description}</div>
                      </motion.button>
                    ))}
                  </div>
                </div>

                {/* Background Pattern */}
                <div className="space-y-3">
                  <h3 className="font-semibold text-gray-900 dark:text-white flex items-center space-x-2">
                    <MdAutoAwesome className="text-lg" />
                    <span>Background Pattern</span>
                  </h3>
                  <div className="grid grid-cols-2 gap-3">
                    {backgroundPatterns.map((pattern) => (
                      <motion.button
                        key={pattern.value}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => handleBackgroundPatternChange(pattern.value)}
                        className={`p-3 rounded-xl border-2 transition-all duration-200 text-center ${
                          backgroundPattern === pattern.value
                            ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400'
                            : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                        }`}
                      >
                        <div className="font-medium text-sm">{pattern.label}</div>
                        <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">{pattern.description}</div>
                      </motion.button>
                    ))}
                  </div>
                </div>

                {/* Animations */}
                <div className="space-y-3">
                  <h3 className="font-semibold text-gray-900 dark:text-white flex items-center space-x-2">
                    <MdAutoAwesome className="text-lg" />
                    <span>Animations</span>
                  </h3>
                  <motion.label
                    whileHover={{ scale: 1.01 }}
                    className="flex items-center justify-between p-4 rounded-xl border border-gray-200 dark:border-gray-700 cursor-pointer hover:border-gray-300 dark:hover:border-gray-600 transition-all duration-200"
                  >
                    <div>
                      <div className="font-medium text-gray-900 dark:text-white">Enable Animations</div>
                      <div className="text-sm text-gray-500 dark:text-gray-400">Smooth transitions and effects</div>
                    </div>
                    <div className="relative">
                      <input
                        type="checkbox"
                        checked={animations}
                        onChange={handleAnimationsToggle}
                        className="sr-only"
                      />
                      <div className={`w-12 h-6 rounded-full transition-colors duration-200 ${
                        animations ? 'bg-blue-600' : 'bg-gray-300 dark:bg-gray-600'
                      }`}>
                        <motion.div
                          animate={{ x: animations ? 24 : 2 }}
                          transition={{ type: "spring", stiffness: 500, damping: 30 }}
                          className="w-5 h-5 bg-white rounded-full shadow-md mt-0.5"
                        />
                      </div>
                    </div>
                  </motion.label>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800">
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-500 dark:text-gray-400">
              Theme: {currentMode} • Color: {currentColor}
            </div>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={resetToDefaults}
              className="flex items-center space-x-2 px-4 py-2 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 transition-colors"
            >
              <MdRefresh className="text-lg" />
              <span>Reset to Defaults</span>
            </motion.button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default ThemeSettings;