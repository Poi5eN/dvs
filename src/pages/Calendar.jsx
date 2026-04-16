import React, { useState, useEffect } from 'react';
import { useStateContext } from '../contexts/ContextProvider';
import { toast } from 'react-toastify';

const Calendar = () => {
  const { currentColor } = useStateContext();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [events, setEvents] = useState([]);
  const [todos, setTodos] = useState([]);
  const [showEventModal, setShowEventModal] = useState(false);
  const [showTodoModal, setShowTodoModal] = useState(false);
  const [newEvent, setNewEvent] = useState({
    title: '',
    description: '',
    type: 'meeting',
    time: '09:00'
  });
  const [newTodo, setNewTodo] = useState({
    title: '',
    description: '',
    priority: 'medium',
    completed: false
  });

  // Load data from localStorage on component mount
  useEffect(() => {
    const savedEvents = localStorage.getItem('teacher_calendar_events');
    const savedTodos = localStorage.getItem('teacher_calendar_todos');

    if (savedEvents) {
      const parsedEvents = JSON.parse(savedEvents).map(event => ({
        ...event,
        date: new Date(event.date)
      }));
      setEvents(parsedEvents);
    } else {
      // Sample events for first time users
      const sampleEvents = [
        {
          id: Date.now() + 1,
          title: 'Math Exam',
          description: 'Final mathematics examination',
          date: new Date(2024, 11, 15),
          type: 'exam',
          time: '10:00'
        },
        {
          id: Date.now() + 2,
          title: 'Science Project Due',
          description: 'Students submit science projects',
          date: new Date(2024, 11, 20),
          type: 'assignment',
          time: '14:00'
        },
        {
          id: Date.now() + 3,
          title: 'Parent-Teacher Meeting',
          description: 'Monthly parent-teacher conference',
          date: new Date(2024, 11, 25),
          type: 'meeting',
          time: '16:00'
        }
      ];
      setEvents(sampleEvents);
      localStorage.setItem('teacher_calendar_events', JSON.stringify(sampleEvents));
    }

    if (savedTodos) {
      setTodos(JSON.parse(savedTodos));
    } else {
      // Sample todos for first time users
      const sampleTodos = [
        {
          id: Date.now() + 10,
          title: 'Prepare lesson plans',
          description: 'Create lesson plans for next week',
          date: new Date(),
          priority: 'high',
          completed: false
        },
        {
          id: Date.now() + 11,
          title: 'Grade assignments',
          description: 'Grade pending math assignments',
          date: new Date(),
          priority: 'medium',
          completed: false
        }
      ];
      setTodos(sampleTodos);
      localStorage.setItem('teacher_calendar_todos', JSON.stringify(sampleTodos));
    }
  }, []);

  const getDaysInMonth = (date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  };

  const getMonthName = (date) => {
    return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  };

  const navigateMonth = (direction) => {
    const newDate = new Date(currentDate);
    newDate.setMonth(currentDate.getMonth() + direction);
    setCurrentDate(newDate);
  };

  const isToday = (day) => {
    const today = new Date();
    return (
      day === today.getDate() &&
      currentDate.getMonth() === today.getMonth() &&
      currentDate.getFullYear() === today.getFullYear()
    );
  };

  const hasEvent = (day) => {
    return events.some(event => {
      const eventDate = new Date(event.date);
      return (
        eventDate.getDate() === day &&
        eventDate.getMonth() === currentDate.getMonth() &&
        eventDate.getFullYear() === currentDate.getFullYear()
      );
    });
  };

  const getEventsForDay = (day) => {
    return events.filter(event => {
      const eventDate = new Date(event.date);
      return (
        eventDate.getDate() === day &&
        eventDate.getMonth() === currentDate.getMonth() &&
        eventDate.getFullYear() === currentDate.getFullYear()
      );
    });
  };

  const getTodosForDay = (day) => {
    return todos.filter(todo => {
      const todoDate = new Date(todo.date);
      return (
        todoDate.getDate() === day &&
        todoDate.getMonth() === currentDate.getMonth() &&
        todoDate.getFullYear() === currentDate.getFullYear()
      );
    });
  };

  const addEvent = () => {
    if (!newEvent.title.trim()) {
      toast.error('Please enter an event title');
      return;
    }

    const event = {
      id: Date.now(),
      ...newEvent,
      date: new Date(selectedDate)
    };

    const updatedEvents = [...events, event];
    setEvents(updatedEvents);
    localStorage.setItem('teacher_calendar_events', JSON.stringify(updatedEvents));

    setNewEvent({ title: '', description: '', type: 'meeting', time: '09:00' });
    setShowEventModal(false);
    toast.success('Event added successfully!');
  };

  const addTodo = () => {
    if (!newTodo.title.trim()) {
      toast.error('Please enter a todo title');
      return;
    }

    const todo = {
      id: Date.now(),
      ...newTodo,
      date: new Date(selectedDate)
    };

    const updatedTodos = [...todos, todo];
    setTodos(updatedTodos);
    localStorage.setItem('teacher_calendar_todos', JSON.stringify(updatedTodos));

    setNewTodo({ title: '', description: '', priority: 'medium', completed: false });
    setShowTodoModal(false);
    toast.success('Todo added successfully!');
  };

  const toggleTodo = (todoId) => {
    const updatedTodos = todos.map(todo =>
      todo.id === todoId ? { ...todo, completed: !todo.completed } : todo
    );
    setTodos(updatedTodos);
    localStorage.setItem('teacher_calendar_todos', JSON.stringify(updatedTodos));
  };

  const deleteEvent = (eventId) => {
    const updatedEvents = events.filter(event => event.id !== eventId);
    setEvents(updatedEvents);
    localStorage.setItem('teacher_calendar_events', JSON.stringify(updatedEvents));
    toast.success('Event deleted successfully!');
  };

  const deleteTodo = (todoId) => {
    const updatedTodos = todos.filter(todo => todo.id !== todoId);
    setTodos(updatedTodos);
    localStorage.setItem('teacher_calendar_todos', JSON.stringify(updatedTodos));
    toast.success('Todo deleted successfully!');
  };

  const renderCalendarDays = () => {
    const daysInMonth = getDaysInMonth(currentDate);
    const firstDay = getFirstDayOfMonth(currentDate);
    const days = [];

    // Empty cells for days before the first day of the month
    for (let i = 0; i < firstDay; i++) {
      days.push(
        <div key={`empty-${i}`} className="h-20 sm:h-24 bg-gray-50 dark:bg-gray-700 rounded-lg"></div>
      );
    }

    // Days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      const dayEvents = getEventsForDay(day);
      const dayTodos = getTodosForDay(day);
      const hasItems = dayEvents.length > 0 || dayTodos.length > 0;

      days.push(
        <div
          key={day}
          onClick={() => {
            setSelectedDate(new Date(currentDate.getFullYear(), currentDate.getMonth(), day));
          }}
          className={`h-20 sm:h-24 p-2 cursor-pointer rounded-lg transition-all duration-200 hover:shadow-md ${
            isToday(day)
              ? 'bg-gradient-to-br from-blue-500 to-purple-600 text-white shadow-lg'
              : hasItems
                ? 'bg-white dark:bg-gray-800 border-2 border-blue-200 dark:border-blue-700 hover:border-blue-400 dark:hover:border-blue-500'
                : 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700'
          }`}
        >
          <div className="flex justify-between items-start mb-1">
            <span className={`text-sm font-bold ${
              isToday(day) ? 'text-white' : 'text-gray-900 dark:text-white'
            }`}>
              {day}
            </span>
            {hasItems && !isToday(day) && (
              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
            )}
          </div>

          <div className="space-y-1 overflow-hidden">
            {dayEvents.slice(0, 2).map(event => (
              <div key={event.id} className={`text-xs px-1 py-0.5 rounded truncate ${
                isToday(day) ? 'bg-white/20 text-white' :
                event.type === 'exam' ? 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400' :
                event.type === 'assignment' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400' :
                event.type === 'meeting' ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' :
                'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400'
              }`}>
                {event.type === 'exam' ? '📝' :
                 event.type === 'assignment' ? '📚' :
                 event.type === 'meeting' ? '👥' : '📅'} {event.title}
              </div>
            ))}

            {dayTodos.slice(0, 1).map(todo => (
              <div key={todo.id} className={`text-xs px-1 py-0.5 rounded truncate ${
                isToday(day) ? 'bg-white/20 text-white' :
                todo.completed ? 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400 line-through' :
                todo.priority === 'high' ? 'bg-red-50 text-red-700 dark:bg-red-900/20 dark:text-red-400' :
                todo.priority === 'medium' ? 'bg-yellow-50 text-yellow-700 dark:bg-yellow-900/20 dark:text-yellow-400' :
                'bg-green-50 text-green-700 dark:bg-green-900/20 dark:text-green-400'
              }`}>
                ✅ {todo.title}
              </div>
            ))}

            {(dayEvents.length + dayTodos.length) > 3 && (
              <div className={`text-xs ${isToday(day) ? 'text-white/70' : 'text-gray-500 dark:text-gray-400'}`}>
                +{(dayEvents.length + dayTodos.length) - 3} more
              </div>
            )}
          </div>
        </div>
      );
    }

    return days;
  };

  return (
    <div className="p-6">
      {/* Calendar Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 space-y-4 sm:space-y-0">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center">
            📅 Teacher Calendar
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mt-1">Manage your schedule, events, and todos</p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={() => {
              setSelectedDate(new Date());
              setShowEventModal(true);
            }}
            className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-4 py-2 rounded-lg font-medium transition-all duration-200 transform hover:scale-105 shadow-lg flex items-center space-x-2"
          >
            <span>➕</span>
            <span>Add Event</span>
          </button>

          <button
            onClick={() => {
              setSelectedDate(new Date());
              setShowTodoModal(true);
            }}
            className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white px-4 py-2 rounded-lg font-medium transition-all duration-200 transform hover:scale-105 shadow-lg flex items-center space-x-2"
          >
            <span>✅</span>
            <span>Add Todo</span>
          </button>
        </div>
      </div>

      {/* Calendar Navigation */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mb-6 border border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between mb-4">
          <button
            onClick={() => navigateMonth(-1)}
            className="p-3 rounded-lg bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
          >
            <svg className="w-5 h-5 text-gray-600 dark:text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>

          <h3 className="text-xl font-bold text-gray-900 dark:text-white">
            {getMonthName(currentDate)}
          </h3>

          <button
            onClick={() => navigateMonth(1)}
            className="p-3 rounded-lg bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
          >
            <svg className="w-5 h-5 text-gray-600 dark:text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>

        {/* Days of Week Header */}
        <div className="grid grid-cols-7 gap-1 mb-2">
          {['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].map(day => (
            <div key={day} className="h-12 flex items-center justify-center font-semibold text-gray-700 dark:text-gray-300 bg-gray-50 dark:bg-gray-700 rounded-lg">
              <span className="hidden sm:block">{day}</span>
              <span className="sm:hidden">{day.slice(0, 3)}</span>
            </div>
          ))}
        </div>

        {/* Calendar Grid */}
        <div className="grid grid-cols-7 gap-1">
          {renderCalendarDays()}
        </div>
      </div>

      {/* Today's Schedule */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
        {/* Today's Events */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
            🎯 Today's Events
          </h3>
          <div className="space-y-3">
            {getEventsForDay(new Date().getDate()).length > 0 ? (
              getEventsForDay(new Date().getDate()).map(event => (
                <div key={event.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className={`w-3 h-3 rounded-full ${
                      event.type === 'exam' ? 'bg-red-500' :
                      event.type === 'assignment' ? 'bg-yellow-500' : 'bg-green-500'
                    }`}></div>
                    <div>
                      <p className="font-medium text-gray-900 dark:text-white">{event.title}</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">{event.time}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => deleteEvent(event.id)}
                    className="text-red-500 hover:text-red-700 p-1"
                  >
                    🗑️
                  </button>
                </div>
              ))
            ) : (
              <p className="text-gray-500 dark:text-gray-400 text-center py-4">No events today</p>
            )}
          </div>
        </div>

        {/* Today's Todos */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
            ✅ Today's Todos
          </h3>
          <div className="space-y-3">
            {getTodosForDay(new Date().getDate()).length > 0 ? (
              getTodosForDay(new Date().getDate()).map(todo => (
                <div key={todo.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <input
                      type="checkbox"
                      checked={todo.completed}
                      onChange={() => toggleTodo(todo.id)}
                      className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                    />
                    <div>
                      <p className={`font-medium ${todo.completed ? 'line-through text-gray-500' : 'text-gray-900 dark:text-white'}`}>
                        {todo.title}
                      </p>
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        todo.priority === 'high' ? 'bg-red-100 text-red-800' :
                        todo.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' : 'bg-green-100 text-green-800'
                      }`}>
                        {todo.priority}
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={() => deleteTodo(todo.id)}
                    className="text-red-500 hover:text-red-700 p-1"
                  >
                    🗑️
                  </button>
                </div>
              ))
            ) : (
              <p className="text-gray-500 dark:text-gray-400 text-center py-4">No todos today</p>
            )}
          </div>
        </div>
      </div>

      {/* Event Legend */}
      <div className="mt-6 bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
        <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">Legend</h4>
        <div className="flex flex-wrap gap-6">
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-red-500 rounded-full"></div>
            <span className="text-sm text-gray-600 dark:text-gray-400">📝 Exams</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-yellow-500 rounded-full"></div>
            <span className="text-sm text-gray-600 dark:text-gray-400">📚 Assignments</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-green-500 rounded-full"></div>
            <span className="text-sm text-gray-600 dark:text-gray-400">👥 Meetings</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-blue-500 rounded-full"></div>
            <span className="text-sm text-gray-600 dark:text-gray-400">📅 Other Events</span>
          </div>
        </div>
      </div>

      {/* Event Modal */}
      {showEventModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Add New Event</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Title</label>
                <input
                  type="text"
                  value={newEvent.title}
                  onChange={(e) => setNewEvent({...newEvent, title: e.target.value})}
                  className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  placeholder="Enter event title"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Description</label>
                <textarea
                  value={newEvent.description}
                  onChange={(e) => setNewEvent({...newEvent, description: e.target.value})}
                  className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  placeholder="Enter event description"
                  rows="3"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Type</label>
                  <select
                    value={newEvent.type}
                    onChange={(e) => setNewEvent({...newEvent, type: e.target.value})}
                    className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  >
                    <option value="meeting">Meeting</option>
                    <option value="exam">Exam</option>
                    <option value="assignment">Assignment</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Time</label>
                  <input
                    type="time"
                    value={newEvent.time}
                    onChange={(e) => setNewEvent({...newEvent, time: e.target.value})}
                    className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  />
                </div>
              </div>
            </div>
            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => setShowEventModal(false)}
                className="px-4 py-2 text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200"
              >
                Cancel
              </button>
              <button
                onClick={addEvent}
                className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-6 py-2 rounded-lg font-medium transition-all duration-200"
              >
                Add Event
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Todo Modal */}
      {showTodoModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Add New Todo</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Title</label>
                <input
                  type="text"
                  value={newTodo.title}
                  onChange={(e) => setNewTodo({...newTodo, title: e.target.value})}
                  className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  placeholder="Enter todo title"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Description</label>
                <textarea
                  value={newTodo.description}
                  onChange={(e) => setNewTodo({...newTodo, description: e.target.value})}
                  className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  placeholder="Enter todo description"
                  rows="3"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Priority</label>
                <select
                  value={newTodo.priority}
                  onChange={(e) => setNewTodo({...newTodo, priority: e.target.value})}
                  className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                >
                  <option value="low">Low Priority</option>
                  <option value="medium">Medium Priority</option>
                  <option value="high">High Priority</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => setShowTodoModal(false)}
                className="px-4 py-2 text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200"
              >
                Cancel
              </button>
              <button
                onClick={addTodo}
                className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white px-6 py-2 rounded-lg font-medium transition-all duration-200"
              >
                Add Todo
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Calendar;

