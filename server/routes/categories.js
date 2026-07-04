import { Router } from 'express';
import Category from '../models/Category.js';
import Task from '../models/Task.js';
import auth from '../middleware/auth.js';

const router = Router();

// All routes require authentication
router.use(auth);

// GET /api/categories — Get all categories for the user
router.get('/', async (req, res) => {
  try {
    const categories = await Category.find({ userId: req.userId }).sort({ createdAt: -1 });
    res.json(categories);
  } catch (error) {
    res.status(500).json({ message: 'Server error fetching categories.', error: error.message });
  }
});

// POST /api/categories — Create a new category
router.post('/', async (req, res) => {
  try {
    const { name, color } = req.body;

    if (!name) {
      return res.status(400).json({ message: 'Category name is required.' });
    }

    const category = new Category({
      name,
      color: color || '#8B5CF6',
      userId: req.userId,
    });

    await category.save();

    res.status(201).json(category);
  } catch (error) {
    res.status(500).json({ message: 'Server error creating category.', error: error.message });
  }
});

// PUT /api/categories/:id — Update a category
router.put('/:id', async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);

    if (!category) {
      return res.status(404).json({ message: 'Category not found.' });
    }

    if (category.userId.toString() !== req.userId) {
      return res.status(403).json({ message: 'Not authorized to update this category.' });
    }

    const updatedCategory = await Category.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    );

    res.json(updatedCategory);
  } catch (error) {
    res.status(500).json({ message: 'Server error updating category.', error: error.message });
  }
});

// DELETE /api/categories/:id — Delete a category and unset from related tasks
router.delete('/:id', async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);

    if (!category) {
      return res.status(404).json({ message: 'Category not found.' });
    }

    if (category.userId.toString() !== req.userId) {
      return res.status(403).json({ message: 'Not authorized to delete this category.' });
    }

    // Unset categoryId from all related tasks
    await Task.updateMany(
      { categoryId: category._id, userId: req.userId },
      { $set: { categoryId: null } }
    );

    await Category.findByIdAndDelete(req.params.id);

    res.json({ message: 'Category deleted successfully.' });
  } catch (error) {
    res.status(500).json({ message: 'Server error deleting category.', error: error.message });
  }
});

export default router;
