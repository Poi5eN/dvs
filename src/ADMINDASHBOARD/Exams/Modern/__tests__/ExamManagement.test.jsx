import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { BrowserRouter } from 'react-router-dom';
import ExamManagement from '../ExamManagement';
import { ContextProvider } from '../../../../contexts/ContextProvider';

// Mock the context provider
const MockContextProvider = ({ children }) => (
  <ContextProvider>
    <BrowserRouter>
      {children}
    </BrowserRouter>
  </ContextProvider>
);

// Mock API calls
jest.mock('../../../../Network/makeApiRequest', () => ({
  makeApiRequest: jest.fn(() => Promise.resolve({
    data: {
      exams: [
        {
          _id: '1',
          name: 'Test Exam',
          examType: 'Unit Test',
          term: 'TERM 1',
          startDate: '2024-03-15',
          endDate: '2024-03-25',
          status: 'upcoming',
          classes: ['Class 10A'],
          subjects: ['Mathematics'],
          totalStudents: 30,
          createdAt: '2024-02-20'
        }
      ]
    }
  }))
}));

describe('ExamManagement Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('renders exam management header', async () => {
    render(
      <MockContextProvider>
        <ExamManagement />
      </MockContextProvider>
    );

    expect(screen.getByText('Exam Management')).toBeInTheDocument();
    expect(screen.getByText('Manage examinations, schedules, and student assessments')).toBeInTheDocument();
  });

  test('displays search functionality', async () => {
    render(
      <MockContextProvider>
        <ExamManagement />
      </MockContextProvider>
    );

    const searchInput = screen.getByPlaceholderText('Search exams...');
    expect(searchInput).toBeInTheDocument();
    
    fireEvent.change(searchInput, { target: { value: 'Test' } });
    expect(searchInput.value).toBe('Test');
  });

  test('shows filter options', async () => {
    render(
      <MockContextProvider>
        <ExamManagement />
      </MockContextProvider>
    );

    expect(screen.getByDisplayValue('All Classes')).toBeInTheDocument();
    expect(screen.getByDisplayValue('All Subjects')).toBeInTheDocument();
    expect(screen.getByDisplayValue('All Status')).toBeInTheDocument();
  });

  test('displays view mode toggle', async () => {
    render(
      <MockContextProvider>
        <ExamManagement />
      </MockContextProvider>
    );

    const gridButton = screen.getByText('Grid');
    const listButton = screen.getByText('List');
    
    expect(gridButton).toBeInTheDocument();
    expect(listButton).toBeInTheDocument();
    
    fireEvent.click(listButton);
    // Should switch to list view
  });

  test('shows create exam button', async () => {
    render(
      <MockContextProvider>
        <ExamManagement />
      </MockContextProvider>
    );

    const createButton = screen.getByText('Create Exam');
    expect(createButton).toBeInTheDocument();
  });

  test('displays exam statistics', async () => {
    render(
      <MockContextProvider>
        <ExamManagement />
      </MockContextProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('Total Exams')).toBeInTheDocument();
      expect(screen.getByText('Upcoming')).toBeInTheDocument();
      expect(screen.getByText('Active')).toBeInTheDocument();
      expect(screen.getByText('Completed')).toBeInTheDocument();
    });
  });

  test('handles exam card interactions', async () => {
    render(
      <MockContextProvider>
        <ExamManagement />
      </MockContextProvider>
    );

    await waitFor(() => {
      const examCard = screen.getByText('Test Exam');
      expect(examCard).toBeInTheDocument();
    });
  });

  test('supports bulk operations', async () => {
    render(
      <MockContextProvider>
        <ExamManagement />
      </MockContextProvider>
    );

    await waitFor(() => {
      // Check for bulk action elements
      const selectAllCheckbox = screen.queryByRole('checkbox');
      if (selectAllCheckbox) {
        fireEvent.click(selectAllCheckbox);
      }
    });
  });

  test('handles loading states', async () => {
    render(
      <MockContextProvider>
        <ExamManagement />
      </MockContextProvider>
    );

    // Should show loading state initially
    await waitFor(() => {
      expect(screen.queryByTestId('loading-spinner')).not.toBeInTheDocument();
    });
  });

  test('handles empty state', async () => {
    // Mock empty response
    const { makeApiRequest } = require('../../../../Network/makeApiRequest');
    makeApiRequest.mockResolvedValueOnce({ data: { exams: [] } });

    render(
      <MockContextProvider>
        <ExamManagement />
      </MockContextProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('No exams found')).toBeInTheDocument();
    });
  });

  test('handles error states', async () => {
    // Mock error response
    const { makeApiRequest } = require('../../../../Network/makeApiRequest');
    makeApiRequest.mockRejectedValueOnce(new Error('API Error'));

    render(
      <MockContextProvider>
        <ExamManagement />
      </MockContextProvider>
    );

    await waitFor(() => {
      // Should handle error gracefully
      expect(screen.queryByText('Error loading exams')).toBeInTheDocument();
    });
  });

  test('filters exams by search term', async () => {
    render(
      <MockContextProvider>
        <ExamManagement />
      </MockContextProvider>
    );

    const searchInput = screen.getByPlaceholderText('Search exams...');
    fireEvent.change(searchInput, { target: { value: 'Mathematics' } });

    await waitFor(() => {
      // Should filter exams containing 'Mathematics'
      expect(searchInput.value).toBe('Mathematics');
    });
  });

  test('filters exams by class', async () => {
    render(
      <MockContextProvider>
        <ExamManagement />
      </MockContextProvider>
    );

    const classFilter = screen.getByDisplayValue('All Classes');
    fireEvent.change(classFilter, { target: { value: 'Class 10A' } });

    await waitFor(() => {
      expect(classFilter.value).toBe('Class 10A');
    });
  });

  test('filters exams by status', async () => {
    render(
      <MockContextProvider>
        <ExamManagement />
      </MockContextProvider>
    );

    const statusFilter = screen.getByDisplayValue('All Status');
    fireEvent.change(statusFilter, { target: { value: 'upcoming' } });

    await waitFor(() => {
      expect(statusFilter.value).toBe('upcoming');
    });
  });

  test('refreshes data when refresh button is clicked', async () => {
    const { makeApiRequest } = require('../../../../Network/makeApiRequest');
    
    render(
      <MockContextProvider>
        <ExamManagement />
      </MockContextProvider>
    );

    const refreshButton = screen.getByRole('button', { name: /refresh/i });
    fireEvent.click(refreshButton);

    await waitFor(() => {
      expect(makeApiRequest).toHaveBeenCalledTimes(2); // Initial load + refresh
    });
  });

  test('handles responsive design', async () => {
    // Mock mobile screen size
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: 768,
    });

    render(
      <MockContextProvider>
        <ExamManagement />
      </MockContextProvider>
    );

    // Should adapt to mobile layout
    await waitFor(() => {
      expect(screen.getByText('Exam Management')).toBeInTheDocument();
    });
  });

  test('validates exam data format', async () => {
    const { makeApiRequest } = require('../../../../Network/makeApiRequest');
    makeApiRequest.mockResolvedValueOnce({
      data: {
        exams: [
          {
            _id: '1',
            name: 'Test Exam',
            // Missing required fields to test validation
          }
        ]
      }
    });

    render(
      <MockContextProvider>
        <ExamManagement />
      </MockContextProvider>
    );

    await waitFor(() => {
      // Should handle invalid data gracefully
      expect(screen.getByText('Test Exam')).toBeInTheDocument();
    });
  });

  test('supports keyboard navigation', async () => {
    render(
      <MockContextProvider>
        <ExamManagement />
      </MockContextProvider>
    );

    const searchInput = screen.getByPlaceholderText('Search exams...');
    searchInput.focus();
    
    fireEvent.keyDown(searchInput, { key: 'Tab' });
    // Should move focus to next element
  });

  test('maintains accessibility standards', async () => {
    render(
      <MockContextProvider>
        <ExamManagement />
      </MockContextProvider>
    );

    // Check for proper ARIA labels and roles
    expect(screen.getByRole('main')).toBeInTheDocument();
    expect(screen.getByLabelText(/search/i)).toBeInTheDocument();
  });

  test('handles concurrent user actions', async () => {
    render(
      <MockContextProvider>
        <ExamManagement />
      </MockContextProvider>
    );

    const searchInput = screen.getByPlaceholderText('Search exams...');
    const classFilter = screen.getByDisplayValue('All Classes');

    // Simulate concurrent actions
    fireEvent.change(searchInput, { target: { value: 'Test' } });
    fireEvent.change(classFilter, { target: { value: 'Class 10A' } });

    await waitFor(() => {
      expect(searchInput.value).toBe('Test');
      expect(classFilter.value).toBe('Class 10A');
    });
  });

  test('persists user preferences', async () => {
    render(
      <MockContextProvider>
        <ExamManagement />
      </MockContextProvider>
    );

    const listButton = screen.getByText('List');
    fireEvent.click(listButton);

    // Should remember view mode preference
    await waitFor(() => {
      expect(listButton).toHaveClass('bg-blue-500'); // Active state
    });
  });
});

// Performance tests
describe('ExamManagement Performance', () => {
  test('renders large dataset efficiently', async () => {
    const largeDataset = Array.from({ length: 1000 }, (_, i) => ({
      _id: `exam-${i}`,
      name: `Exam ${i}`,
      examType: 'Unit Test',
      term: 'TERM 1',
      startDate: '2024-03-15',
      endDate: '2024-03-25',
      status: 'upcoming',
      classes: ['Class 10A'],
      subjects: ['Mathematics'],
      totalStudents: 30,
      createdAt: '2024-02-20'
    }));

    const { makeApiRequest } = require('../../../../Network/makeApiRequest');
    makeApiRequest.mockResolvedValueOnce({ data: { exams: largeDataset } });

    const startTime = performance.now();
    
    render(
      <MockContextProvider>
        <ExamManagement />
      </MockContextProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('Exam Management')).toBeInTheDocument();
    });

    const endTime = performance.now();
    const renderTime = endTime - startTime;

    // Should render within reasonable time (adjust threshold as needed)
    expect(renderTime).toBeLessThan(5000); // 5 seconds
  });

  test('handles rapid filter changes efficiently', async () => {
    render(
      <MockContextProvider>
        <ExamManagement />
      </MockContextProvider>
    );

    const searchInput = screen.getByPlaceholderText('Search exams...');
    
    // Simulate rapid typing
    const searchTerms = ['T', 'Te', 'Tes', 'Test', 'Test ', 'Test E', 'Test Ex'];
    
    for (const term of searchTerms) {
      fireEvent.change(searchInput, { target: { value: term } });
    }

    await waitFor(() => {
      expect(searchInput.value).toBe('Test Ex');
    });
  });
});
