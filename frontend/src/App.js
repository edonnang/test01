import React, { useState, useEffect } from 'react';
import DatePicker from 'react-datepicker';
import "react-datepicker/dist/react-datepicker.css";

function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState(''); // Stores date as 'YYYY-MM-DD' string
  const [editingId, setEditingId] = useState(null);

  // Fetch tasks from backend
  useEffect(() => {
    fetch('/api/tasks')
      .then(response => response.json())
      .then(data => setTasks(data));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const taskData = {
      title,
      description,
      due_date: dueDate
    };
    
    try {
      let response;
      if (editingId) {
        // Update existing task
        response = await fetch(`/api/tasks/${editingId}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(taskData),
        });
      } else {
        // Create new task
        response = await fetch('/api/tasks', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(taskData),
        });
      }
      
      if (!response.ok) {
        throw new Error('Network response was not ok');
      }
      
      // Refresh tasks
      const tasksResponse = await fetch('/api/tasks');
      const tasksData = await tasksResponse.json();
      setTasks(tasksData);
      
      // Reset form
      setTitle('');
      setDescription('');
      setDueDate('');
      setEditingId(null);
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const handleDelete = async (id) => {
    try {
      const response = await fetch(`/api/tasks/${id}`, {
        method: 'DELETE',
      });
      
      if (!response.ok) {
        throw new Error('Network response was not ok');
      }
      
      // Refresh tasks
      const tasksResponse = await fetch('/api/tasks');
      const tasksData = await tasksResponse.json();
      setTasks(tasksData);
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const startEditing = (task) => {
    setTitle(task.title);
    setDescription(task.description);
    setDueDate(task.due_date);
    setEditingId(task.id);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-12">
      <div className="container mx-auto px-4 max-w-4xl">
        <div className="bg-white rounded-2xl shadow-xl p-6 mb-8">
          <h1 className="text-4xl font-bold text-center text-indigo-700 mb-2">Todo List</h1>
          <p className="text-center text-gray-600 mb-8">Gérez vos tâches efficacement</p>
          
          <form onSubmit={handleSubmit} className="mb-10 p-6 bg-indigo-50 rounded-xl">
            <h2 className="text-xl font-semibold text-indigo-800 mb-4">
              {editingId ? '✏️ Modifier Tâche' : '➕ Ajouter Tâche'}
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div>
                <label className="block text-gray-700 mb-2">Titre:</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  required
                  placeholder="Nom de la tâche"
                />
              </div>
              
              <div>
                <label className="block text-gray-700 mb-2">Date d'échéance:</label>
                <DatePicker
                  selected={dueDate ? new Date(dueDate) : null}
                  onChange={(date) => setDueDate(date ? date.toISOString().split('T')[0] : '')}
                  dateFormat="dd/MM/yyyy"
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  placeholderText="Sélectionner une date"
                  isClearable
                />
              </div>
            </div>
            
            <div className="mb-6">
              <label className="block text-gray-700 mb-2">Description:</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                placeholder="Détails de la tâche..."
                rows="3"
              />
            </div>
            
            <div className="flex justify-center">
              <button
                type="submit"
                className="btn-submit px-6 py-3 text-lg"
              >
                {editingId ? 'Mettre à jour' : 'Ajouter la tâche'}
              </button>
            </div>
          </form>

          <div className="p-6 bg-white rounded-xl">
            <h2 className="text-2xl font-semibold text-indigo-800 mb-6">📋 Liste des Tâches</h2>
            
            {tasks.length === 0 ? (
              <div className="text-center py-10">
                <p className="text-gray-500 text-lg">Aucune tâche pour le moment</p>
                <p className="text-gray-400 mt-2">Commencez par ajouter votre première tâche</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {tasks.map(task => (
                  <div
                    key={task.id}
                    className="bg-gradient-to-br from-white to-blue-50 border border-indigo-100 rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="text-xl font-bold text-gray-800">{task.title}</h3>
                        <div className="flex items-center mt-1">
                          <span className="text-sm text-gray-500">Échéance:</span>
                          <span className="ml-2 text-indigo-600 font-medium">
                            {task.due_date}
                          </span>
                        </div>
                      </div>
                      <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                        new Date(task.due_date) < new Date()
                          ? 'bg-red-100 text-red-800'
                          : 'bg-green-100 text-green-800'
                      }`}>
                        {new Date(task.due_date) < new Date() ? 'En retard' : 'En cours'}
                      </span>
                    </div>
                    
                    {task.description && (
                      <p className="mt-3 text-gray-600 bg-gray-50 p-3 rounded-lg">
                        {task.description}
                      </p>
                    )}
                    
                    <div className="flex justify-end mt-4 space-x-2">
                      <button
                        onClick={() => startEditing(task)}
                        className="btn-edit px-4 py-2"
                      >
                        Modifier
                      </button>
                      <button
                        onClick={() => handleDelete(task.id)}
                        className="btn-delete px-4 py-2"
                      >
                        Supprimer
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;