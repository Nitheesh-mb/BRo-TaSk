import { Router } from 'express';
import Task from '../models/Task.js';
import Category from '../models/Category.js';
import auth from '../middleware/auth.js';

const router = Router();

// All routes require authentication
router.use(auth);

// GET /api/tasks/stats — Dashboard statistics (must be before /:id)
router.get('/stats', async (req, res) => {
  try {
    const userId = req.userId;

    const allTasks = await Task.find({ userId });

    const total = allTasks.length;
    const completed = allTasks.filter((t) => t.status === 'completed').length;
    const todo = allTasks.filter((t) => t.status === 'todo').length;
    const inProgress = allTasks.filter((t) => t.status === 'in-progress').length;

    // Overdue: tasks not completed with dueDate in the past
    const now = new Date();
    const overdue = allTasks.filter(
      (t) => t.status !== 'completed' && t.dueDate && new Date(t.dueDate) < now
    ).length;

    // Completed today
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const endOfToday = new Date();
    endOfToday.setHours(23, 59, 59, 999);

    const completedToday = allTasks.filter(
      (t) =>
        t.status === 'completed' &&
        t.updatedAt >= startOfToday &&
        t.updatedAt <= endOfToday
    ).length;

    // Weekly data — last 7 days
    const weeklyData = [];
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dayStart = new Date(date);
      dayStart.setHours(0, 0, 0, 0);
      const dayEnd = new Date(date);
      dayEnd.setHours(23, 59, 59, 999);

      const completedCount = allTasks.filter(
        (t) =>
          t.status === 'completed' &&
          t.updatedAt >= dayStart &&
          t.updatedAt <= dayEnd
      ).length;

      const createdCount = allTasks.filter(
        (t) => t.createdAt >= dayStart && t.createdAt <= dayEnd
      ).length;

      weeklyData.push({
        day: dayNames[date.getDay()],
        completed: completedCount,
        created: createdCount,
      });
    }

    // Category breakdown
    const categories = await Category.find({ userId });
    const categoryBreakdown = [];

    for (const category of categories) {
      const count = allTasks.filter(
        (t) => t.categoryId && t.categoryId.toString() === category._id.toString()
      ).length;

      categoryBreakdown.push({
        categoryName: category.name,
        categoryColor: category.color,
        count,
      });
    }

    // Include uncategorized tasks
    const uncategorizedCount = allTasks.filter((t) => !t.categoryId).length;
    if (uncategorizedCount > 0) {
      categoryBreakdown.push({
        categoryName: 'Uncategorized',
        categoryColor: '#6B7280',
        count: uncategorizedCount,
      });
    }

    res.json({
      total,
      completed,
      todo,
      inProgress,
      overdue,
      completedToday,
      weeklyData,
      categoryBreakdown,
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error fetching stats.', error: error.message });
  }
});

// GET /api/tasks — Get all tasks for the user
router.get('/', async (req, res) => {
  try {
    const { status, priority, categoryId, search, sortBy } = req.query;

    const filter = { userId: req.userId };

    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (categoryId) filter.categoryId = categoryId;
    if (search) filter.title = { $regex: search, $options: 'i' };

    // Determine sort
    let sort = { order: 1 };
    if (sortBy === 'dueDate') sort = { dueDate: 1 };
    else if (sortBy === 'createdAt') sort = { createdAt: -1 };
    else if (sortBy === 'priority') {
      // Custom priority ordering: high > medium > low
      sort = { priority: -1 };
    } else if (sortBy === 'order') sort = { order: 1 };

    const tasks = await Task.find(filter).populate('categoryId').sort(sort);

    res.json(tasks);
  } catch (error) {
    res.status(500).json({ message: 'Server error fetching tasks.', error: error.message });
  }
});

// POST /api/tasks — Create a new task
router.post('/', async (req, res) => {
  try {
    // Auto-set order to count of existing tasks
    const taskCount = await Task.countDocuments({ userId: req.userId });

    const task = new Task({
      ...req.body,
      userId: req.userId,
      order: req.body.order !== undefined ? req.body.order : taskCount,
    });

    await task.save();

    const populatedTask = await Task.findById(task._id).populate('categoryId');

    res.status(201).json(populatedTask);
  } catch (error) {
    res.status(500).json({ message: 'Server error creating task.', error: error.message });
  }
});

// PUT /api/tasks/:id — Update a task
router.put('/:id', async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ message: 'Task not found.' });
    }

    // Verify ownership
    if (task.userId.toString() !== req.userId) {
      return res.status(403).json({ message: 'Not authorized to update this task.' });
    }

    const updatedTask = await Task.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    ).populate('categoryId');

    res.json(updatedTask);
  } catch (error) {
    res.status(500).json({ message: 'Server error updating task.', error: error.message });
  }
});

// DELETE /api/tasks/:id — Delete a task
router.delete('/:id', async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ message: 'Task not found.' });
    }

    // Verify ownership
    if (task.userId.toString() !== req.userId) {
      return res.status(403).json({ message: 'Not authorized to delete this task.' });
    }

    await Task.findByIdAndDelete(req.params.id);

    res.json({ message: 'Task deleted successfully.' });
  } catch (error) {
    res.status(500).json({ message: 'Server error deleting task.', error: error.message });
  }
});

// PATCH /api/tasks/:id/reorder — Reorder a task
router.patch('/:id/reorder', async (req, res) => {
  try {
    const { order: newOrder } = req.body;

    if (newOrder === undefined || typeof newOrder !== 'number') {
      return res.status(400).json({ message: 'Order (number) is required.' });
    }

    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ message: 'Task not found.' });
    }

    if (task.userId.toString() !== req.userId) {
      return res.status(403).json({ message: 'Not authorized to reorder this task.' });
    }

    const oldOrder = task.order;

    if (oldOrder === newOrder) {
      return res.json(task);
    }

    // Shift other tasks' orders accordingly
    if (newOrder < oldOrder) {
      // Moving up: increment order of tasks between newOrder and oldOrder - 1
      await Task.updateMany(
        {
          userId: req.userId,
          order: { $gte: newOrder, $lt: oldOrder },
          _id: { $ne: task._id },
        },
        { $inc: { order: 1 } }
      );
    } else {
      // Moving down: decrement order of tasks between oldOrder + 1 and newOrder
      await Task.updateMany(
        {
          userId: req.userId,
          order: { $gt: oldOrder, $lte: newOrder },
          _id: { $ne: task._id },
        },
        { $inc: { order: -1 } }
      );
    }

    // Update the task's own order
    task.order = newOrder;
    await task.save();

    const updatedTask = await Task.findById(task._id).populate('categoryId');

    res.json(updatedTask);
  } catch (error) {
    res.status(500).json({ message: 'Server error reordering task.', error: error.message });
  }
});

export default router;
