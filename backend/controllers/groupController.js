const Group = require('../models/Group');
const User = require('../models/User');

// Helper to generate unique code
const generateGroupCode = () => {
    return Math.random().toString(36).substring(2, 8).toUpperCase();
};

exports.createGroup = async (req, res) => {
    try {
        const { name } = req.body;
        const userId = req.user.userId;

        const code = generateGroupCode();

        const group = new Group({
            name,
            code,
            members: [userId]
        });

        await group.save();
        res.status(201).json(group);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server Error' });
    }
};

exports.joinGroup = async (req, res) => {
    try {
        const { code } = req.body;
        const userId = req.user.userId;

        const group = await Group.findOne({ code });

        if (!group) {
            return res.status(404).json({ message: 'Group not found' });
        }

        if (group.members.includes(userId)) {
            return res.status(400).json({ message: 'User already in group' });
        }

        group.members.push(userId);
        await group.save();

        res.json(group);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server Error' });
    }
};

exports.getGroup = async (req, res) => {
    try {
        const userId = req.user.userId;
        // Find group where user is a member
        const group = await Group.findOne({ members: userId }).populate('members', 'name email');

        if (!group) {
            return res.status(404).json({ message: 'User does not belong to any group' });
        }
        res.json(group);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server Error' });
    }
};

exports.getGroupById = async (req, res) => {
    try {
        const group = await Group.findById(req.params.id).populate('members', 'name email');
        if (!group) return res.status(404).json({ message: 'Group not found' });
        res.json(group);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server Error' });
    }
}
