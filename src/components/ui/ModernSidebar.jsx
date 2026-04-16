import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { cn } from '../../utils/cn';
import {
  ChevronDownIcon,
  ChevronRightIcon,
  HomeIcon,
  UserGroupIcon,
  AcademicCapIcon,
  CurrencyDollarIcon,
  DocumentTextIcon,
  ChartBarIcon,
  CogIcon,
  XMarkIcon,
  Bars3Icon
} from '@heroicons/react/24/outline';

const ModernSidebar = ({ isOpen, onToggle, userRole = 'admin' }) => {
  const location = useLocation();
  const [expandedItems, setExpandedItems] = useState(new Set());

  const toggleExpanded = (itemId) => {
    const newExpanded = new Set(expandedItems);
    if (newExpanded.has(itemId)) {
      newExpanded.delete(itemId);
    } else {
      newExpanded.add(itemId);
    }
    setExpandedItems(newExpanded);
  };

  // Define navigation items based on user role
  const getNavigationItems = () => {
    const baseItems = [
      {
        id: 'dashboard',
        label: 'Dashboard',
        icon: HomeIcon,
        path: '/dashboard',
        roles: ['admin', 'teacher', 'student', 'parent']
      }
    ];

    const adminItems = [
      {
        id: 'students',
        label: 'Students',
        icon: UserGroupIcon,
        children: [
          { label: 'All Students', path: '/students' },
          { label: 'Add Student', path: '/students/add' },
          { label: 'Bulk Import', path: '/students/bulk-import' },
          { label: 'Deactive Students', path: '/students/deactive' }
        ]
      },
      {
        id: 'teachers',
        label: 'Teachers',
        icon: AcademicCapIcon,
        children: [
          { label: 'All Teachers', path: '/teachers' },
          { label: 'Add Teacher', path: '/teachers/add' },
          { label: 'Teacher Attendance', path: '/teachers/attendance' }
        ]
      },
      {
        id: 'academics',
        label: 'Academics',
        icon: DocumentTextIcon,
        children: [
          { label: 'Classes', path: '/classes' },
          { label: 'Subjects', path: '/subjects' },
          { label: 'Curriculum', path: '/curriculum' },
          { label: 'Time Table', path: '/timetable' }
        ]
      },
      {
        id: 'exams',
        label: 'Examinations',
        icon: ChartBarIcon,
        children: [
          { label: 'All Exams', path: '/exams' },
          { label: 'Create Exam', path: '/exams/create' },
          { label: 'Results', path: '/exams/results' },
          { label: 'Report Cards', path: '/exams/report-cards' },
          { label: 'Admit Cards', path: '/exams/admit-cards' }
        ]
      },
      {
        id: 'fees',
        label: 'Fee Management',
        icon: CurrencyDollarIcon,
        children: [
          { label: 'Fee Collection', path: '/fees' },
          { label: 'Fee Structure', path: '/fees/structure' },
          { label: 'Dues Management', path: '/fees/dues' },
          { label: 'Fee Reports', path: '/fees/reports' }
        ]
      },
      {
        id: 'settings',
        label: 'Settings',
        icon: CogIcon,
        children: [
          { label: 'School Settings', path: '/settings/school' },
          { label: 'User Management', path: '/settings/users' },
          { label: 'Backup & Restore', path: '/settings/backup' }
        ]
      }
    ];

    const teacherItems = [
      {
        id: 'my-classes',
        label: 'My Classes',
        icon: UserGroupIcon,
        path: '/teacher/classes'
      },
      {
        id: 'attendance',
        label: 'Attendance',
        icon: DocumentTextIcon,
        path: '/teacher/attendance'
      },
      {
        id: 'assignments',
        label: 'Assignments',
        icon: DocumentTextIcon,
        path: '/teacher/assignments'
      }
    ];

    const studentItems = [
      {
        id: 'my-profile',
        label: 'My Profile',
        icon: UserGroupIcon,
        path: '/student/profile'
      },
      {
        id: 'my-results',
        label: 'My Results',
        icon: ChartBarIcon,
        path: '/student/results'
      },
      {
        id: 'assignments',
        label: 'Assignments',
        icon: DocumentTextIcon,
        path: '/student/assignments'
      }
    ];

    switch (userRole) {
      case 'admin':
        return [...baseItems, ...adminItems];
      case 'teacher':
        return [...baseItems, ...teacherItems];
      case 'student':
        return [...baseItems, ...studentItems];
      default:
        return baseItems;
    }
  };

  const navigationItems = getNavigationItems();

  const isActiveItem = (item) => {
    if (item.path) {
      return location.pathname === item.path;
    }
    if (item.children) {
      return item.children.some(child => location.pathname === child.path);
    }
    return false;
  };

  const SidebarItem = ({ item, level = 0 }) => {
    const hasChildren = item.children && item.children.length > 0;
    const isExpanded = expandedItems.has(item.id);
    const isActive = isActiveItem(item);

    if (hasChildren) {
      return (
        <div className="mb-1">
          <button
            onClick={() => toggleExpanded(item.id)}
            className={cn(
              'w-full flex items-center justify-between px-3 py-2 text-sm font-medium rounded-lg transition-colors',
              'hover:bg-neutral-100 dark:hover:bg-neutral-800',
              isActive && 'bg-primary-50 text-primary-700 dark:bg-primary-900/20 dark:text-primary-400',
              !isActive && 'text-neutral-700 dark:text-neutral-300'
            )}
          >
            <div className="flex items-center">
              <item.icon className="w-5 h-5 mr-3" />
              <span>{item.label}</span>
            </div>
            {isExpanded ? (
              <ChevronDownIcon className="w-4 h-4" />
            ) : (
              <ChevronRightIcon className="w-4 h-4" />
            )}
          </button>
          {isExpanded && (
            <div className="ml-6 mt-1 space-y-1">
              {item.children.map((child, index) => (
                <Link
                  key={index}
                  to={child.path}
                  className={cn(
                    'block px-3 py-2 text-sm rounded-lg transition-colors',
                    'hover:bg-neutral-100 dark:hover:bg-neutral-800',
                    location.pathname === child.path
                      ? 'bg-primary-50 text-primary-700 dark:bg-primary-900/20 dark:text-primary-400'
                      : 'text-neutral-600 dark:text-neutral-400'
                  )}
                >
                  {child.label}
                </Link>
              ))}
            </div>
          )}
        </div>
      );
    }

    return (
      <Link
        to={item.path}
        className={cn(
          'flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors mb-1',
          'hover:bg-neutral-100 dark:hover:bg-neutral-800',
          isActive
            ? 'bg-primary-50 text-primary-700 dark:bg-primary-900/20 dark:text-primary-400'
            : 'text-neutral-700 dark:text-neutral-300'
        )}
      >
        <item.icon className="w-5 h-5 mr-3" />
        <span>{item.label}</span>
      </Link>
    );
  };

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={onToggle}
        />
      )}

      {/* Sidebar */}
      <div
        className={cn(
          'fixed inset-y-0 left-0 z-50 w-64 bg-white dark:bg-neutral-900 border-r border-neutral-200 dark:border-neutral-800 transform transition-transform duration-200 ease-in-out lg:translate-x-0 lg:static lg:inset-0',
          isOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        {/* Header */}
        <div className="flex items-center justify-between h-16 px-4 border-b border-neutral-200 dark:border-neutral-800">
          <div className="flex items-center">
            <img
              src="/logo.png"
              alt="DigitalVidyaSaarthi"
              className="w-8 h-8 mr-2"
            />
            <span className="text-lg font-semibold text-primary">
              DVS
            </span>
          </div>
          <button
            onClick={onToggle}
            className="lg:hidden p-1 rounded-md hover:bg-neutral-100 dark:hover:bg-neutral-800"
          >
            <XMarkIcon className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto">
          {navigationItems.map((item) => (
            <SidebarItem key={item.id} item={item} />
          ))}
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-neutral-200 dark:border-neutral-800">
          <div className="flex items-center">
            <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
              <span className="text-sm font-medium text-primary-700">
                {userRole.charAt(0).toUpperCase()}
              </span>
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-primary capitalize">
                {userRole}
              </p>
              <p className="text-xs text-tertiary">
                Digital Vidya Saarthi
              </p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default ModernSidebar;
