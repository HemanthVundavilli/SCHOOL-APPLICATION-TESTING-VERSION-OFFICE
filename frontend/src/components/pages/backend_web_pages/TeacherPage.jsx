import React, { useState, useEffect } from 'react';
import api from './../api/axios';
import Popup from './Popup';
import '../stylesheets/TeacherPage.css';

const TeacherPage = () => {
  const [teachers, setTeachers] = useState([]);
  const [popupMessage, setPopupMessage] = useState('');
  const [attendanceMap, setAttendanceMap] = useState({});
  const [attendanceDate, setAttendanceDate] = useState(new Date().toISOString().substring(0,10));

  const [createMode, setCreateMode] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [editingTeacherId, setEditingTeacherId] = useState(null);

  const initialTeacherData = {
    name: '',
    email: '',
    phone: '',
    subject: '',
  };

  const [newTeacher, setNewTeacher] = useState({...initialTeacherData});
  const [editTeacher, setEditTeacher] = useState({...initialTeacherData});
  const [password, setPassword] = useState('');

  useEffect(() => {
    fetchTeachers();
  }, []);

  async function fetchTeachers() {
    try {
      const res = await api.get('/admins/teachers');
      setTeachers(res.data || []);
      // Optionally initialize attendanceMap here
    } catch {
      setPopupMessage('Failed to load teachers');
    }
  }

  const toggleAttendance = teacherId => {
    setAttendanceMap(prev => ({...prev, [teacherId]: !prev[teacherId]}));
  };

  async function submitAttendance() {
    try {
      const promises = Object.entries(attendanceMap).map(([id, present]) => 
        api.put(`/teachers/attendance/${id}`, {
          date: attendanceDate,
          present,
        })
      );
      await Promise.all(promises);
      setPopupMessage('Teacher attendance uploaded successfully');
      setAttendanceMap({});
    } catch {
      setPopupMessage('Error uploading teacher attendance');
    }
  }

  // Handle input changes for forms
  function handleInputChange(setter, data, field, value) {
    setter({...data, [field]: value});
  }

  // Submit new teacher
  async function submitNewTeacher(e) {
    e.preventDefault();
    try {
      await api.post('/admins/register', {
        email: newTeacher.email,
        password,
        role: 'teacher',
        details: {...newTeacher},
      });
      setPopupMessage('Teacher created successfully');
      setNewTeacher({...initialTeacherData});
      setPassword('');
      setCreateMode(false);
      fetchTeachers();
    } catch {
      setPopupMessage('Error creating teacher');
    }
  }

  // Start editing teacher
  function startEditing(teacher) {
    setEditTeacher({
      name: teacher.name || '',
      email: teacher.email || '',
      phone: teacher.phone || '',
      subject: teacher.subject || '',
    });
    setEditingTeacherId(teacher._id);
    setEditMode(true);
    setCreateMode(false);
  }

  // Submit edited teacher
  async function submitEditTeacher(e) {
    e.preventDefault();
    try {
      await api.put(`/teachers/${editingTeacherId}`, editTeacher);
      setPopupMessage('Teacher updated successfully');
      setEditTeacher({...initialTeacherData});
      setEditingTeacherId(null);
      setEditMode(false);
      fetchTeachers();
    } catch (error) {
      console.error(error);
      setPopupMessage('Error updating teacher');
    }
  }

  // Cancel editing
  function cancelEdit() {
    setEditMode(false);
    setEditingTeacherId(null);
  }

  return (
    <div className="page-container">
      <h1>Teacher Management</h1>
      
      <label>
        Attendance Date:
        <input type="date" value={attendanceDate} onChange={e => setAttendanceDate(e.target.value)} />
      </label>

      {/* Create/Edit form */}
      {(createMode || editMode) && (
        <form onSubmit={editMode ? submitEditTeacher : submitNewTeacher} className="edit-form">
          <h3>{editMode ? 'Update Teacher' : 'Create New Teacher'}</h3>

          <label>Name</label>
          <input
            type="text"
            value={editMode ? editTeacher.name : newTeacher.name}
            onChange={e => editMode
              ? setEditTeacher({...editTeacher, name: e.target.value})
              : setNewTeacher({...newTeacher, name: e.target.value})
            }
            required
          />

          {!editMode && (
            <>
              <label>Email</label>
              <input
                type="email"
                value={newTeacher.email}
                onChange={e => setNewTeacher({...newTeacher, email: e.target.value})}
                required
              />

              <label>Password</label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
              />
            </>
          )}

          {editMode && (
            <>
              <label>Email</label>
              <input
                type="email"
                value={editTeacher.email}
                onChange={e => setEditTeacher({...editTeacher, email: e.target.value})}
                required
              />
            </>
          )}

          <label>Phone</label>
          <input
            type="text"
            value={editMode ? editTeacher.phone : newTeacher.phone}
            onChange={e => editMode
              ? setEditTeacher({...editTeacher, phone: e.target.value})
              : setNewTeacher({...newTeacher, phone: e.target.value})
            }
          />

          <label>Subject</label>
          <input
            type="text"
            value={editMode ? editTeacher.subject : newTeacher.subject}
            onChange={e => editMode
              ? setEditTeacher({...editTeacher, subject: e.target.value})
              : setNewTeacher({...newTeacher, subject: e.target.value})
            }
          />

          <button type="submit">{editMode ? 'Update' : 'Create'}</button>
          <button type="button" onClick={() => { editMode ? cancelEdit() : setCreateMode(false) }}>Cancel</button>
        </form>
      )}

      {!createMode && !editMode && (
        <button className='create-btn' onClick={() => setCreateMode(true)}>Create New Teacher</button>
      )}

      {/* Attendance List */}
      <h2>Mark Attendance</h2>
      <div className="attendance-list">
        {teachers.length === 0 && <p>No teachers available.</p>}
        {teachers.map(teacher => (
          <div key={teacher._id} className="attendance-row">
            <span>{teacher.name}</span>
            <label className="switch">
              <input
                type="checkbox"
                checked={attendanceMap[teacher._id] ?? false}
                onChange={() => toggleAttendance(teacher._id)}
              />
              <span className="slider round"></span>
            </label>
            <span>{attendanceMap[teacher._id] ? 'Present' : 'Absent'}</span>
            <button onClick={() => startEditing(teacher)}>Edit</button>
          </div>
        ))}
      </div>

      {teachers.length > 0 && (
        <button onClick={submitAttendance}>Submit Attendance</button>
      )}

      <Popup message={popupMessage} onClose={() => setPopupMessage('')} />
    </div>
  );
};

export default TeacherPage;