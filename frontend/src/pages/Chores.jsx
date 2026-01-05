import { useState, useEffect, useContext } from 'react';
import api from '../api/axios';
import AuthContext from '../context/AuthContext';

const Chores = () => {
    const [chores, setChores] = useState([]);
    const [groupMembers, setGroupMembers] = useState([]);
    const [loading, setLoading] = useState(true);
    const { user } = useContext(AuthContext);

    // Form states
    const [newChoreTitle, setNewChoreTitle] = useState('');
    const [newChoreDesc, setNewChoreDesc] = useState('');
    const [newChoreAssignee, setNewChoreAssignee] = useState('');
    const [newChoreDate, setNewChoreDate] = useState('');
    const [showCreateForm, setShowCreateForm] = useState(false);

    // Completion state
    const [selectedChore, setSelectedChore] = useState(null);
    const [file, setFile] = useState(null);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const groupRes = await api.get('/groups/mygroup');
            const groupId = groupRes.data._id;
            setGroupMembers(groupRes.data.members);

            const choresRes = await api.get(`/chores/${groupId}`);
            setChores(choresRes.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateChore = async (e) => {
        e.preventDefault();
        try {
            const groupRes = await api.get('/groups/mygroup');
            await api.post('/chores', {
                title: newChoreTitle,
                description: newChoreDesc,
                assignedTo: newChoreAssignee,
                dueDate: newChoreDate,
                groupId: groupRes.data._id
            });
            setShowCreateForm(false);
            setNewChoreTitle('');
            setNewChoreDesc('');
            setNewChoreAssignee('');
            setNewChoreDate('');
            fetchData();
        } catch (err) {
            console.error(err);
            alert('Failed to create chore');
        }
    };

    const handleCompleteChore = async (e) => {
        e.preventDefault();
        if (!file) return alert('Please upload a photo');

        const formData = new FormData();
        formData.append('image', file);

        try {
            await api.put(`/chores/${selectedChore._id}/complete`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            setSelectedChore(null);
            setFile(null);
            fetchData();
        } catch (err) {
            console.error(err);
            alert('Failed to complete chore');
        }
    };

    const isOverdue = (date) => new Date(date) < new Date() && new Date(date).toDateString() !== new Date().toDateString();

    if (loading) return <div className="text-center p-8">Loading...</div>;

    return (
        <div className="space-y-4">
            <div className="flex justify-between items-center bg-white p-3 rounded-lg shadow-sm">
                <div>
                    <h1 className="text-xl font-bold text-gray-900">Chores</h1>
                    <p className="text-xs text-gray-500">Track household tasks</p>
                </div>
                <button
                    onClick={() => setShowCreateForm(!showCreateForm)}
                    className="btn-primary text-xs"
                >
                    {showCreateForm ? 'Cancel' : '+ New Chore'}
                </button>
            </div>

            {/* Create Chore Form */}
            {showCreateForm && (
                <div className="card p-4 animate-fade-in-down">
                    <h3 className="text-base font-bold mb-3 text-gray-900">Add New Chore</h3>
                    <form onSubmit={handleCreateChore} className="space-y-3">
                        <div>
                            <label className="block text-xs font-medium text-gray-700">Title</label>
                            <input
                                type="text"
                                placeholder="e.g. Wash Dishes"
                                value={newChoreTitle}
                                onChange={(e) => setNewChoreTitle(e.target.value)}
                                className="input-field mt-1"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-gray-700">Description</label>
                            <textarea
                                placeholder="Details..."
                                value={newChoreDesc}
                                onChange={(e) => setNewChoreDesc(e.target.value)}
                                className="input-field mt-1"
                                rows="2"
                            />
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            <div>
                                <label className="block text-xs font-medium text-gray-700">Assign To</label>
                                <select
                                    value={newChoreAssignee}
                                    onChange={(e) => setNewChoreAssignee(e.target.value)}
                                    className="input-field mt-1"
                                    required
                                >
                                    <option value="">Select Member...</option>
                                    {groupMembers.map(m => (
                                        <option key={m._id} value={m._id}>{m.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-700">Due Date</label>
                                <input
                                    type="date"
                                    value={newChoreDate}
                                    onChange={(e) => setNewChoreDate(e.target.value)}
                                    className="input-field mt-1"
                                    required
                                />
                            </div>
                        </div>
                        <div className="pt-2">
                            <button type="submit" className="btn-primary w-full md:w-auto text-xs">Save Chore</button>
                        </div>
                    </form>
                </div>
            )}

            {/* Chores List */}
            <div className="space-y-3">
                {chores.length === 0 ? (
                    <div className="text-center py-8 bg-white rounded-lg border border-dashed border-gray-300">
                        <p className="text-gray-500 text-sm">No chores found. Great job!</p>
                    </div>
                ) : chores.map(chore => (
                    <div key={chore._id} className={`card p-4 border-l-4 transition-all hover:shadow-md ${chore.status === 'Completed' ? 'border-green-500 bg-gray-50' : isOverdue(chore.dueDate) ? 'border-red-500' : 'border-yellow-500'}`}>
                        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
                            <div className="flex-1">
                                <div className="flex items-center gap-2 mb-1">
                                    <h3 className={`font-bold text-base ${chore.status === 'Completed' ? 'line-through text-gray-500' : 'text-gray-900'}`}>
                                        {chore.title}
                                    </h3>
                                    {chore.status === 'Pending' && isOverdue(chore.dueDate) && (
                                        <span className="text-[10px] uppercase tracking-wider font-bold bg-red-100 text-red-600 px-1.5 py-0.5 rounded">Overdue</span>
                                    )}
                                    <span className={`text-[10px] uppercase tracking-wider font-bold px-1.5 py-0.5 rounded ${chore.status === 'Completed' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                                        }`}>
                                        {chore.status}
                                    </span>
                                </div>

                                {chore.description && <p className="text-gray-600 text-xs mb-2">{chore.description}</p>}

                                <div className="flex items-center gap-3 text-xs text-gray-500">
                                    <div className="flex items-center gap-1">
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                        </svg>
                                        <span>{chore.assignedTo?.name}</span>
                                    </div>
                                    <div className="flex items-center gap-1">
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                        </svg>
                                        <span>{new Date(chore.dueDate).toLocaleDateString()}</span>
                                    </div>
                                </div>

                                {chore.status === 'Completed' && (
                                    <div className="mt-2 bg-green-50 p-2 rounded inline-block">
                                        <p className="text-xs text-green-800 font-medium mb-1">Done by {chore.completedBy?.name}</p>
                                        {chore.completionImage && (
                                            <a
                                                href={`http://localhost:5001${chore.completionImage}`}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="inline-flex items-center text-xs text-green-700 hover:text-green-900 font-semibold underline"
                                            >
                                                <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                                </svg>
                                                Proof
                                            </a>
                                        )}
                                    </div>
                                )}
                            </div>

                            {chore.status === 'Pending' && (
                                <div className="w-full md:w-auto mt-2 md:mt-0">
                                    {selectedChore?._id === chore._id ? (
                                        <form onSubmit={handleCompleteChore} className="bg-gray-100 p-2 rounded border border-gray-200">
                                            <label className="block text-[10px] font-bold text-gray-700 mb-1">Upload Proof</label>
                                            <input
                                                type="file"
                                                accept="image/*"
                                                onChange={(e) => setFile(e.target.files[0])}
                                                required
                                                className="block w-full text-xs text-gray-500 file:mr-2 file:py-0.5 file:px-2 file:rounded-full file:border-0 file:text-[10px] file:font-semibold file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100 mb-2"
                                            />
                                            <div className="flex gap-2">
                                                <button type="submit" className="bg-primary-600 text-white px-2 py-1 rounded text-xs font-medium hover:bg-primary-700 transition">Complete</button>
                                                <button type="button" onClick={() => { setSelectedChore(null); setFile(null); }} className="bg-white text-gray-700 border border-gray-300 px-2 py-1 rounded text-xs font-medium hover:bg-gray-50 transition">Cancel</button>
                                            </div>
                                        </form>
                                    ) : (
                                        <button
                                            onClick={() => setSelectedChore(chore)}
                                            className="w-full md:w-auto btn-primary bg-white text-primary-600 border-primary-200 hover:bg-primary-50 text-xs px-3 py-1.5"
                                        >
                                            Mark as Done
                                        </button>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Chores;
