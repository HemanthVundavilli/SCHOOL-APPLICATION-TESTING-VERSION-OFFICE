import React, { useState, useEffect } from 'react';
import api from './../api/axios';
import LogoutButton from './../backend_web_pages/LogoutButton';
import StudentPage from './StudentPage';
import TeacherPage from './TeacherPage';
import '../stylesheets/AdminPage.css';

const AdminPage = () => {
  const [studentsList, setStudentsList] = useState([]);
  const [teachersList, setTeachersList] = useState([]);
  const [view, setView] = useState(null); // 'students' or 'teachers'

  const [message, setMessage] = useState('');

  useEffect(() => {
    async function fetchLists() {
      try {
        const [studentsRes, teachersRes] = await Promise.all([
          api.get('/admins/students'),
          api.get('/admins/teachers'),
        ]);
        setStudentsList(studentsRes.data);
        setTeachersList(teachersRes.data);
      } catch {
        setMessage('Failed to load students or teachers');
      }
    }
    fetchLists();
  }, []);

  if (view === 'students')
    return <StudentPage studentsList={studentsList} onBack={() => setView(null)} />;
  if (view === 'teachers')
    return <TeacherPage teachersList={teachersList} onBack={() => setView(null)} />;

  return (
    <div className="admin-container">
      <h1>Admin Dashboard</h1>
      <LogoutButton />
      {message && <p className="message">{message}</p>}

      <section>
        <h2>Students</h2>
        <ul className="list">
          {studentsList.map(s => (
            <li key={s._id}>
              {s.name} ({s.admissionNumber})
            </li>
          ))}
        </ul>
        <button onClick={() => setView('students')}>Manage Students</button>
      </section>

      <section>
        <h2>Teachers</h2>
        <ul className="list">
          {teachersList.map(t => (
            <li key={t._id}>{t.name}</li>
          ))}
        </ul>
        <button onClick={() => setView('teachers')}>Manage Teachers</button>
      </section>
    </div>
  );
};

export default AdminPage;