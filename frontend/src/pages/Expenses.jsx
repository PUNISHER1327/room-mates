import { useState, useEffect, useContext } from 'react';
import api from '../api/axios';
import AuthContext from '../context/AuthContext';

const Expenses = () => {
    const { user } = useContext(AuthContext);
    const [expenses, setExpenses] = useState([]);
    const [balances, setBalances] = useState(null);
    const [groupMembers, setGroupMembers] = useState([]);
    const [loading, setLoading] = useState(true);

    // Form states
    const [title, setTitle] = useState('');
    const [amount, setAmount] = useState('');
    const [showForm, setShowForm] = useState(false);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const groupRes = await api.get('/groups/mygroup');
            const groupId = groupRes.data._id;
            setGroupMembers(groupRes.data.members);

            const [expensesRes, balanceRes] = await Promise.all([
                api.get(`/expenses/${groupId}`),
                api.get(`/expenses/${groupId}/balances`)
            ]);

            setExpenses(expensesRes.data);
            setBalances(balanceRes.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateExpense = async (e) => {
        e.preventDefault();
        try {
            const groupRes = await api.get('/groups/mygroup');
            await api.post('/expenses', {
                title,
                amount: parseFloat(amount),
                groupId: groupRes.data._id
            });
            setShowForm(false);
            setTitle('');
            setAmount('');
            fetchData();
        } catch (err) {
            console.error(err);
            alert('Failed to create expense');
        }
    };

    const handleToggleSettlement = async (expenseId, userId) => {
        try {
            await api.put(`/expenses/${expenseId}/settle`, { userId });
            fetchData(); // Refresh to update balances and UI
        } catch (err) {
            console.error(err);
            alert('Failed to update settlement');
        }
    };

    if (loading) return <div className="text-center p-8">Loading...</div>;

    return (
        <div className="space-y-4">
            <div className="flex justify-between items-center bg-white p-3 rounded-lg shadow-sm">
                <div>
                    <h1 className="text-xl font-bold text-gray-900">Expenses</h1>
                    <p className="text-xs text-gray-500">Track spending</p>
                </div>
                <button
                    onClick={() => setShowForm(!showForm)}
                    className="btn-primary text-xs"
                >
                    {showForm ? 'Cancel' : '+ New Expense'}
                </button>
            </div>

            {/* Balances Section */}
            {balances && (
                <div className="card p-4 bg-gradient-to-br from-indigo-50 to-white">
                    <h2 className="text-base font-bold mb-3 text-gray-900 flex items-center gap-2">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l-3 9a5.002 5.002 0 006.001 0M18 7l3 9m-3-9l-6-2m0-2v2m0 16V5m0 16H9m3 0h3" />
                        </svg>
                        Group Balances
                    </h2>

                    <div className="mb-4 bg-white p-3 rounded-lg border border-gray-200 shadow-sm inline-block">
                        <p className="text-xs text-gray-500 font-medium uppercase tracking-wide">Your Net Balance</p>
                        <p className={`text-xl font-extrabold ${balances.currentUserBalance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                            {balances.currentUserBalance >= 0 ? '+' : '-'}{' '}₹{Math.abs(balances.currentUserBalance).toFixed(2)}
                        </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                        {balances.details.map(member => (
                            <div key={member.userId} className={`p-3 rounded-lg border ${member.balance >= 0 ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
                                <div className="flex items-center gap-3">
                                    <div className={`w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold ${member.balance >= 0 ? 'bg-green-200 text-green-700' : 'bg-red-200 text-red-700'}`}>
                                        {member.name.charAt(0).toUpperCase()}
                                    </div>
                                    <div>
                                        <p className="font-semibold text-gray-900 text-sm">{member.name}</p>
                                        <p className={`text-xs font-medium ${member.balance >= 0 ? 'text-green-700' : 'text-red-700'}`}>
                                            {member.balance >= 0 ? `Gets back ₹${member.balance.toFixed(2)}` : `Owes ₹${Math.abs(member.balance).toFixed(2)}`}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Create Expense Form */}
            {showForm && (
                <div className="card p-4 animate-fade-in-down">
                    <h3 className="text-base font-bold mb-3 text-gray-900">Add Shared Expense</h3>
                    <form onSubmit={handleCreateExpense} className="space-y-3">
                        <div>
                            <label className="block text-xs font-medium text-gray-700">What was this for?</label>
                            <input
                                type="text"
                                placeholder="e.g. Weekly Groceries"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                className="input-field mt-1"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-gray-700">Amount</label>
                            <div className="relative mt-1 rounded-md shadow-sm">
                                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                                    <span className="text-gray-500 sm:text-xs">₹</span>
                                </div>
                                <input
                                    type="number"
                                    placeholder="0.00"
                                    value={amount}
                                    onChange={(e) => setAmount(e.target.value)}
                                    className="input-field pl-6 block w-full"
                                    required
                                    min="0.01"
                                    step="0.01"
                                />
                            </div>
                        </div>
                        <p className="text-[10px] text-gray-500 bg-gray-50 p-2 rounded">
                            <span className="font-semibold">Note:</span> Split equally among everyone.
                        </p>
                        <div className="pt-2">
                            <button type="submit" className="btn-primary w-full md:w-auto text-xs">Save Expense</button>
                        </div>
                    </form>
                </div>
            )}

            {/* Expenses List */}
            <div className="space-y-3">
                <h3 className="font-bold text-base text-gray-800 ml-1">Recent History</h3>
                {expenses.length === 0 ? (
                    <div className="text-center py-8 bg-white rounded-lg border border-dashed border-gray-300">
                        <p className="text-xs text-gray-500">No expenses recorded yet.</p>
                    </div>
                ) : expenses.map(expense => {
                    // Ensure ID comparison is safe by converting to string
                    // AuthController sends 'id', but database objects usually have '_id'. Handle both.
                    const currentUserId = user.id ? String(user.id) : (user._id ? String(user._id) : '');
                    const payerId = expense.paidBy._id ? String(expense.paidBy._id) : '';
                    const isPayer = payerId === currentUserId;
                    const splitAmount = expense.amount / groupMembers.length;

                    return (
                        <div key={expense._id} className="card p-3 hover:bg-gray-50 transition-colors flex flex-col gap-3">
                            <div className="flex justify-between items-center w-full">
                                <div className="flex items-center gap-3">
                                    <div className="bg-primary-100 p-2 rounded-full text-primary-600">
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                                        </svg>
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-gray-900 text-sm">{expense.title}</h4>
                                        <p className="text-xs text-gray-600">Paid by <span className="font-semibold text-gray-900">{expense.paidBy.name}</span></p>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <div className="text-base font-bold text-gray-900">
                                        ₹{expense.amount.toFixed(2)}
                                    </div>
                                    <p className="text-[10px] text-gray-400">{new Date(expense.createdAt).toLocaleDateString()}</p>
                                </div>
                            </div>

                            {/* Settlement Details */}
                            <div className="border-t border-gray-100 pt-2 grid grid-cols-2 gap-2">
                                {groupMembers.map(member => {
                                    if (String(member._id) === payerId) return null; // Don't show payer in split list

                                    const memberId = String(member._id);
                                    const isSettled = expense.settledMembers.includes(member._id);
                                    // Only I can mark myself as paid. Payer cannot mark me.
                                    const canSettle = memberId === currentUserId;

                                    return (
                                        <div key={member._id} className="flex items-center justify-between bg-gray-50 px-2 py-1 rounded">
                                            <div className="flex items-center gap-2">
                                                <div className="w-4 h-4 rounded-full bg-gray-200 flex items-center justify-center text-[8px] font-bold text-gray-600">
                                                    {member.name.charAt(0).toUpperCase()}
                                                </div>
                                                <span className="text-xs text-gray-700">{member.name}</span>
                                            </div>

                                            {canSettle ? (
                                                isSettled ? (
                                                    <button
                                                        onClick={() => handleToggleSettlement(expense._id, member._id)}
                                                        className="text-[10px] px-2 py-0.5 rounded border bg-green-100 text-green-700 border-green-200 hover:bg-green-200 transition-colors"
                                                        title="Click to undo"
                                                    >
                                                        Paid ✓
                                                    </button>
                                                ) : (
                                                    <button
                                                        onClick={() => handleToggleSettlement(expense._id, member._id)}
                                                        className="text-[10px] px-2 py-0.5 rounded border bg-white text-gray-500 border-gray-300 hover:bg-gray-100 transition-colors"
                                                    >
                                                        Mark Paid
                                                    </button>
                                                )
                                            ) : (
                                                <span className={`text-[10px] font-medium ${isSettled ? 'text-green-600' : 'text-red-500'}`}>
                                                    {isSettled ? 'Paid' : 'Owes'}
                                                </span>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default Expenses;
