// Layout Constants for consistent spacing across all dashboards
// These values ensure content doesn't overlap with fixed Navbar and Topbar

export const LAYOUT_CONSTANTS = {
  // Heights
  NAVBAR_HEIGHT: 64, // h-16 = 64px
  TOPBAR_HEIGHT: 56, // h-14 = 56px
  
  // Total height of fixed header components
  get TOTAL_HEADER_HEIGHT() {
    return this.NAVBAR_HEIGHT + this.TOPBAR_HEIGHT;
  },
  
  // Margin top values for different screen sizes
  get CONTENT_MARGIN_TOP() {
    return `${this.TOTAL_HEADER_HEIGHT}px`; // 120px
  },
  
  // Tailwind classes for consistent spacing
  CONTENT_MARGIN_CLASSES: 'mt-[120px]', // For all screen sizes
  CONTENT_PADDING_CLASSES: 'px-1 sm:px-4 lg:px-6',
  
  // Z-index values for layering
  Z_INDEX: {
    NAVBAR: 50,
    TOPBAR: 40,
    CONTENT: 10,
    MODAL: 1000,
    THEME_SETTINGS: 9999,
    DROPDOWN: 100
  }
};

// Utility function to get consistent content wrapper classes
export const getContentWrapperClasses = (additionalClasses = '') => {
  return `${LAYOUT_CONSTANTS.CONTENT_MARGIN_CLASSES} ${LAYOUT_CONSTANTS.CONTENT_PADDING_CLASSES} relative z-${LAYOUT_CONSTANTS.Z_INDEX.CONTENT} ${additionalClasses}`.trim();
};

// Utility function for fixed header container
export const getFixedHeaderClasses = () => {
  return `fixed top-0 w-full z-${LAYOUT_CONSTANTS.Z_INDEX.NAVBAR} bg-white dark:bg-main-dark-bg shadow-sm`;
};
