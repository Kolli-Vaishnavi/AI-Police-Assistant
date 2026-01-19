import React, { useState, useEffect } from 'react';
import { Calendar, Plus, Trash2, Loader } from 'lucide-react';
import { motion } from 'framer-motion';
import { scheduleAPI } from '../services/api';

const DutyScheduler = () => {
  const [numberOfPeople, setNumberOfPeople] = useState(1);
  const [numberOfDays, setNumberOfDays] = useState(7);
  const [officers, setOfficers] = useState([{ name: '', position: 'Constable' }]);
  const [holidays, setHolidays] = useState(['']);
  const [workload, setWorkload] = useState('medium');
  const [startDate, setStartDate] = useState('');
  const [schedule, setSchedule] = useState(null);
  const [loading, setLoading] = useState(false);

  const positions = ['Constable', 'Head Constable', 'Assistant Sub-Inspector', 'Sub-Inspector', 'Inspector', 'Traffic Police', 'Senior Inspector', 'Deputy Superintendent'];

  // Update officers array when number of people changes
  useEffect(() => {
    const newOfficers = [];
    for (let i = 0; i < numberOfPeople; i++) {
      if (officers[i]) {
        newOfficers.push(officers[i]);
      } else {
        newOfficers.push({ name: '', position: 'Constable' });
      }
    }
    setOfficers(newOfficers);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [numberOfPeople]);

  const updateOfficer = (index, field, value) => {
    const updated = [...officers];
    updated[index] = { ...updated[index], [field]: value };
    setOfficers(updated);
  };

  const addHoliday = () => setHolidays([...holidays, '']);
  const removeHoliday = (index) => setHolidays(holidays.filter((_, i) => i !== index));
  const updateHoliday = (index, value) => {
    const updated = [...holidays];
    updated[index] = value;
    setHolidays(updated);
  };

  const handleGenerate = async () => {
    const validOfficers = officers.filter(o => o.name && o.name.trim());
    const validHolidays = holidays.filter(h => h.trim());

    if (validOfficers.length === 0 || !startDate) {
      alert('Please provide at least one officer with a name and a start date');
      return;
    }

    if (numberOfDays < 1) {
      alert('Number of days must be at least 1');
      return;
    }

    setLoading(true);
    try {
      // Format officers as "Name (Position)" for the API
      const formattedOfficers = validOfficers.map(o => `${o.name} (${o.position})`);
      
      const response = await scheduleAPI.generate({
        officers: formattedOfficers,
        holidays: validHolidays,
        workload,
        startDate,
        duration: numberOfDays,
      });
      setSchedule(response.data);
    } catch (error) {
      alert('Error generating schedule: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-4xl font-bold mb-4">Police Duty Scheduler</h1>
        <p className="text-gray-600">Generate AI-optimized duty schedules for your team</p>
      </motion.div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Input Form */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="card"
        >
          <h2 className="text-2xl font-bold mb-6">Schedule Parameters</h2>

          {/* Number of People */}
          <div className="mb-6">
            <label className="block text-sm font-medium mb-2">Number of People</label>
            <input
              type="number"
              value={numberOfPeople}
              onChange={(e) => {
                const value = parseInt(e.target.value) || 1;
                setNumberOfPeople(Math.max(1, Math.min(50, value)));
              }}
              min="1"
              max="50"
              className="input-field"
            />
          </div>

          {/* Number of Days */}
          <div className="mb-6">
            <label className="block text-sm font-medium mb-2">Number of Days</label>
            <input
              type="number"
              value={numberOfDays}
              onChange={(e) => {
                const value = parseInt(e.target.value) || 1;
                setNumberOfDays(Math.max(1, Math.min(365, value)));
              }}
              min="1"
              max="365"
              className="input-field"
            />
          </div>

          {/* Officer Details */}
          <div className="mb-6">
            <label className="block text-sm font-medium mb-2">Officer Details</label>
            {officers.map((officer, index) => (
              <div key={index} className="mb-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
                <p className="text-xs font-medium text-gray-600 mb-3">Officer {index + 1}</p>
                <div className="space-y-3">
                  <input
                    type="text"
                    value={officer.name}
                    onChange={(e) => updateOfficer(index, 'name', e.target.value)}
                    placeholder="Officer name"
                    className="input-field w-full"
                  />
                  <select
                    value={officer.position}
                    onChange={(e) => updateOfficer(index, 'position', e.target.value)}
                    className="input-field w-full"
                  >
                    {positions.map((pos) => (
                      <option key={pos} value={pos}>{pos}</option>
                    ))}
                  </select>
                </div>
              </div>
            ))}
          </div>

          {/* Holidays */}
          <div className="mb-6">
            <label className="block text-sm font-medium mb-2">Holidays (Optional)</label>
            {holidays.map((holiday, index) => (
              <div key={index} className="flex space-x-2 mb-2">
                <input
                  type="date"
                  value={holiday}
                  onChange={(e) => updateHoliday(index, e.target.value)}
                  className="input-field flex-1"
                />
                {holidays.length > 1 && (
                  <button
                    onClick={() => removeHoliday(index)}
                    className="p-3 text-red-600 hover:bg-red-50 rounded-lg"
                    aria-label="Remove holiday"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                )}
              </div>
            ))}
            <button onClick={addHoliday} className="btn-secondary w-full mt-2">
              <Plus className="w-4 h-4 inline mr-2" />
              Add Holiday
            </button>
          </div>

          {/* Workload */}
          <div className="mb-6">
            <label className="block text-sm font-medium mb-2">Workload Level</label>
            <select
              value={workload}
              onChange={(e) => setWorkload(e.target.value)}
              className="input-field"
            >
              <option value="light">Light</option>
              <option value="medium">Medium</option>
              <option value="heavy">Heavy</option>
            </select>
          </div>

          {/* Start Date */}
          <div className="mb-6">
            <label className="block text-sm font-medium mb-2">Start Date</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="input-field"
            />
          </div>


          <button
            onClick={handleGenerate}
            disabled={loading}
            className="btn-primary w-full"
          >
            {loading ? (
              <span className="flex items-center justify-center">
                <Loader className="animate-spin mr-2" />
                Generating Schedule...
              </span>
            ) : (
              <span className="flex items-center justify-center">
                <Calendar className="mr-2" />
                Generate Schedule
              </span>
            )}
          </button>
        </motion.div>

        {/* Schedule Display */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
          className="card"
        >
          <h2 className="text-2xl font-bold mb-6">Generated Schedule</h2>

          {schedule ? (
            <div className="space-y-4">
              {schedule.summary && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <p className="text-sm text-blue-900">{schedule.summary}</p>
                </div>
              )}

              <div className="max-h-[500px] overflow-y-auto space-y-3">
                {schedule.schedule && schedule.schedule.length > 0 ? (
                  schedule.schedule.map((day, index) => (
                    <div key={index} className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                      <p className="font-semibold text-gray-900 mb-3">
                        {new Date(day.date).toLocaleDateString('en-IN', {
                          weekday: 'long',
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                        })}
                      </p>
                      <div className="space-y-2">
                        {day.shifts && day.shifts.map((shift, idx) => (
                          <div key={idx} className="flex justify-between items-center bg-white p-3 rounded">
                            <span className="font-medium">{shift.officer}</span>
                            <div className="text-right">
                              <span className="text-sm text-gray-600 capitalize">{shift.shift}</span>
                              <span className="text-xs text-gray-500 ml-2">({shift.hours}h)</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center text-gray-600 py-8">
                    <p>{schedule.summary || 'Schedule generated successfully'}</p>
                  </div>
                )}
              </div>

              <button
                onClick={() => {
                  const scheduleText = JSON.stringify(schedule, null, 2);
                  const blob = new Blob([scheduleText], { type: 'application/json' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = `duty-schedule-${Date.now()}.json`;
                  a.click();
                }}
                className="btn-secondary w-full"
              >
                Download Schedule
              </button>
            </div>
          ) : (
            <div className="flex items-center justify-center h-[400px] bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
              <div className="text-center text-gray-500">
                <Calendar className="w-16 h-16 mx-auto mb-4 opacity-50" />
                <p>Schedule will appear here</p>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default DutyScheduler;
