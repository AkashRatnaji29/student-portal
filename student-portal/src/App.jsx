import React, { useState, useEffect } from 'react';
import * as XLSX from 'xlsx';
import { Trash2, Edit, Plus, Download, Loader2, Save, X, Search } from 'lucide-react';

const InitialData = [
  { id: 1, name: 'Arjun Mehta', email: 'arjun@example.com', age: 21 },
  { id: 2, name: 'Sania Khan', email: 'sania@example.com', age: 22 },
  { id: 3, name: 'Rahul Verma', email: 'rahul@example.com', age: 23 },
];

export default function App() {
  const [students, setStudents] = useState(InitialData);
  const [loading, setLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [formData, setFormData] = useState({ id: null, name: '', email: '', age: '' });

  // --- 1. SEARCH LOGIC (Derived State) ---
  const filteredStudents = students.filter(s => 
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    s.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // --- 2. CRUD: ADD & UPDATE ---
  const handleSubmit = (e) => {
    e.preventDefault();
    setLoading(true);
    
    // Simulate API delay per requirements
    setTimeout(() => {
      if (isEditing) {
        setStudents(students.map(s => s.id === formData.id ? formData : s));
      } else {
        setStudents([...students, { ...formData, id: Date.now() }]);
      }
      resetForm();
      setLoading(false);
    }, 600);
  };

  // --- 3. CRUD: DELETE ---
  const deleteStudent = (id) => {
    if (window.confirm("Are you sure you want to delete this student?")) {
      setStudents(students.filter(s => s.id !== id));
    }
  };

  const resetForm = () => {
    setFormData({ id: null, name: '', email: '', age: '' });
    setIsEditing(false);
  };

  const startEdit = (student) => {
    setFormData(student);
    setIsEditing(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // --- 4. EXCEL EXPORT (Filtered Data) ---
  const exportToExcel = () => {
    const dataToExport = filteredStudents.length > 0 ? filteredStudents : students;
    const worksheet = XLSX.utils.json_to_sheet(dataToExport);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Students");
    XLSX.writeFile(workbook, "Student_Directory.xlsx");
  };

  return (
    <div className="container">
      <h1>Student Directory</h1>

      {/* ADD / EDIT FORM SECTION */}
      <div className="card">
        <form onSubmit={handleSubmit} className="form-grid">
          <input 
            type="text" placeholder="Full Name" required 
            value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} 
          />
          <input 
            type="email" placeholder="Email Address" required 
            value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} 
          />
          <input 
            type="number" placeholder="Age" required min="1" max="100"
            value={formData.age} onChange={e => setFormData({...formData, age: e.target.value})} 
          />
          <div style={{ display: 'flex', gap: '8px' }}>
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? <Loader2 className="animate-spin" size={18} /> : (isEditing ? <Save size={18}/> : <Plus size={18}/>)}
              {isEditing ? 'Update' : 'Add'}
            </button>
            {isEditing && (
              <button type="button" onClick={resetForm} className="btn-secondary">
                <X size={18}/>
              </button>
            )}
          </div>
        </form>
      </div>

      {/* SEARCH & EXCEL TOOLS */}
      <div className="tools-row">
        <div className="search-container">
          <Search size={18} className="search-icon" />
          <input 
            type="text" 
            placeholder="Search by name or email..." 
            className="search-input"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <button onClick={exportToExcel} className="btn-export">
          <Download size={18} /> Export Excel
        </button>
      </div>

      {/* TABLE SECTION */}
      <div className="table-container">
        {loading && !isEditing ? (
          <div className="loading-overlay"><Loader2 className="animate-spin" size={40} /></div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Age</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredStudents.length > 0 ? (
                filteredStudents.map((student) => (
                  <tr key={student.id}>
                    <td><strong>{student.name}</strong></td>
                    <td>{student.email}</td>
                    <td>{student.age}</td>
                    <td className="actions-cell">
                      <button className="btn-edit" onClick={() => startEdit(student)} title="Edit">
                        <Edit size={16} />
                      </button>
                      <button className="btn-danger" onClick={() => deleteStudent(student.id)} title="Delete">
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" style={{ textAlign: 'center', padding: '40px', color: '#6b7280' }}>
                    No students found matching your search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}