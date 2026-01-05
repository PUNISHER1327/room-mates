import { useEffect, useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import AuthContext from '../context/AuthContext';

const Dashboard = () => {
    const [group, setGroup] = useState(null);
    const [loading, setLoading] = useState(true);
    const { user } = useContext(AuthContext);

    useEffect(() => {
        const fetchGroup = async () => {
            try {
                const res = await api.get('/groups/mygroup');
                setGroup(res.data);
            } catch (err) {
                setGroup(null);
            } finally {
                setLoading(false);
            }
        };

        fetchGroup();
    }, []);

    if (loading) return <div className="p-8 text-center text-gray-500">Loading...</div>;

    if (!group) {
        return (
            <div className="min-h-[80vh] flex flex-col items-center justify-center text-center px-4">
                <div className="bg-white p-6 rounded-lg shadow max-w-md w-full">
                    <div className="mb-4 bg-primary-100 w-12 h-12 rounded-full flex items-center justify-center mx-auto text-primary-600">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                        </svg>
                    </div>
                    <h1 className="text-2xl font-bold mb-2">Welcome, {user.name}!</h1>
                    <p className="text-gray-600 text-sm mb-6">You haven't joined a flat yet. Create a new group or join an existing one to get started.</p>
                    <div className="space-y-3 sm:space-y-0 sm:space-x-4 flex flex-col sm:flex-row justify-center">
                        <Link to="/create-group" className="btn-primary">Create Group</Link>
                        <Link to="/join-group" className="btn-secondary">Join Group</Link>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {/* Header Card */}
            <div className="card p-4 border-l-4 border-primary-500">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center">
                    <div>
                        <h1 className="text-xl font-bold text-gray-900">{group.name}</h1>
                        <p className="text-gray-500 text-sm mt-1">Group Code: <span className="font-mono bg-gray-100 px-2 py-0.5 rounded text-primary-700 font-bold select-all">{group.code}</span></p>
                    </div>
                    <div className="mt-4 md:mt-0 flex -space-x-2">
                        {group.members.map((member, idx) => (
                            <div key={member._id} className="w-8 h-8 rounded-full bg-primary-100 border-2 border-white flex items-center justify-center text-primary-700 font-semibold text-xs relative group" title={member.name}>
                                {member.name.charAt(0).toUpperCase()}
                            </div>
                        ))}
                        <div className="w-8 h-8 rounded-full bg-gray-100 border-2 border-white flex items-center justify-center text-gray-500 text-xs">
                            +{group.members.length}
                        </div>
                    </div>
                </div>
            </div>

            {/* Action Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Link to="/chores" className="card p-4 hover:shadow-md transition-shadow cursor-pointer group">
                    <div className="flex items-center justify-between mb-2">
                        <div className="bg-indigo-100 p-2 rounded-lg text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                            </svg>
                        </div>
                        <span className="text-gray-400">→</span>
                    </div>
                    <h2 className="text-lg font-bold text-gray-900 mb-1">Chores</h2>
                    <p className="text-gray-500 text-xs">Manage tasks, assign duties, and track completion with photo proof.</p>
                </Link>

                <Link to="/expenses" className="card p-4 hover:shadow-md transition-shadow cursor-pointer group">
                    <div className="flex items-center justify-between mb-2">
                        <div className="bg-green-100 p-2 rounded-lg text-green-600 group-hover:bg-green-600 group-hover:text-white transition-colors">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </div>
                        <span className="text-gray-400">→</span>
                    </div>
                    <h2 className="text-lg font-bold text-gray-900 mb-1">Expenses</h2>
                    <p className="text-gray-500 text-xs">Track shared costs, split bills, and settle balances easily.</p>
                </Link>
            </div>
        </div>
    );
};

export default Dashboard;
