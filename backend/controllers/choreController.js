const Chore = require('../models/Chore');

exports.createChore = async (req, res) => {
    try {
        const { title, description, assignedTo, dueDate, groupId } = req.body;

        const chore = new Chore({
            title,
            description,
            assignedTo,
            dueDate,
            groupId,
            status: 'Pending',
        });

        await chore.save();
        res.status(201).json(chore);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server Error' });
    }
};

exports.getChoresByGroup = async (req, res) => {
    try {
        const { groupId } = req.params;
        const chores = await Chore.find({ groupId })
            .populate('assignedTo', 'name')
            .populate('completedBy', 'name')
            .sort({ dueDate: 1 }); // Sort by due date ascending

        res.json(chores);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server Error' });
    }
};

exports.completeChore = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.userId;

        // Check if file is uploaded
        if (!req.file) {
            return res.status(400).json({ message: 'Photo proof is required' });
        }

        const imagePath = `/uploads/${req.file.filename}`;

        const chore = await Chore.findById(id);
        if (!chore) {
            return res.status(404).json({ message: 'Chore not found' });
        }

        chore.status = 'Completed';
        chore.completedBy = userId;
        chore.completionImage = imagePath;

        await chore.save();
        res.json(chore);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server Error' });
    }
};
