const Expense = require('../models/Expense');
const Group = require('../models/Group');

exports.createExpense = async (req, res) => {
    try {
        const { title, amount, groupId } = req.body;
        const paidBy = req.user.userId;

        const expense = new Expense({
            title,
            amount,
            paidBy,
            groupId,
        });

        await expense.save();
        res.status(201).json(expense);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server Error' });
    }
};

exports.getExpensesByGroup = async (req, res) => {
    try {
        const { groupId } = req.params;
        const expenses = await Expense.find({ groupId })
            .populate('paidBy', 'name')
            .sort({ createdAt: -1 });

        res.json(expenses);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server Error' });
    }
};

exports.toggleExpenseSettlement = async (req, res) => {
    try {
        const { expenseId } = req.params;
        const { userId } = req.body; // User being toggled
        const currentUser = req.user.userId;

        const expense = await Expense.findById(expenseId);
        if (!expense) return res.status(404).json({ message: 'Expense not found' });

        // Allow ONLY if currentUser is settling themselves
        if (userId !== currentUser) {
            return res.status(403).json({ message: 'Only the member themselves can mark their share as paid' });
        }

        // Check if user is already settled
        const isSettled = expense.settledMembers.some(id => id.toString() === userId);

        if (isSettled) {
            // Un-settle: Filter out the user
            expense.settledMembers = expense.settledMembers.filter(id => id.toString() !== userId);
        } else {
            // Settle: Add user
            expense.settledMembers.push(userId);
        }

        await expense.save();
        res.json(expense);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server Error' });
    }
};

exports.getGroupBalances = async (req, res) => {
    try {
        const { groupId } = req.params;
        const currentUserId = req.user.userId;

        const group = await Group.findById(groupId).populate('members', 'name');
        if (!group) return res.status(404).json({ message: 'Group not found' });

        const expenses = await Expense.find({ groupId });

        const balances = {};
        group.members.forEach(member => {
            balances[member._id.toString()] = 0;
        });

        expenses.forEach(expense => {
            const paidBy = expense.paidBy.toString();
            const amount = expense.amount;
            const splitAmount = amount / group.members.length;

            group.members.forEach(member => {
                const memberId = member._id.toString();
                // If member has settled or is the payer, do nothing for debt calculation
                // Debt exists if (not payer) AND (not settled)

                if (memberId === paidBy) {
                    // The payer is owed by everyone who hasn't settled (excluding themselves)
                    const owedByCount = group.members.filter(m =>
                        m._id.toString() !== paidBy &&
                        !expense.settledMembers.map(id => id.toString()).includes(m._id.toString())
                    ).length;

                    balances[memberId] += (splitAmount * owedByCount);
                } else {
                    // If I am not the payer...
                    const isSettled = expense.settledMembers.some(id => id.toString() === memberId);
                    if (!isSettled) {
                        balances[memberId] -= splitAmount;
                    }
                }
            });
        });

        // Format for the current user
        const myBalance = balances[currentUserId];
        const result = {
            currentUserBalance: myBalance,
            details: group.members.map(m => ({
                userId: m._id,
                name: m.name,
                balance: balances[m._id.toString()]
            }))
        };

        res.json(result);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server Error' });
    }
};
