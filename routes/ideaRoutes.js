import express from "express";
import Idea from "../models/Idea.js";
const router = express.Router();
import mongoose from "mongoose";
import { protect } from "../middleware/authMiddleware.js";

// @route GET /api/ideas
// @desc Get all ideas
// @access Public
// @query _limit (optional limit for number of ideas returned)
router.get("/", async (req, res, next) => {
  try {
    const limit = parseInt(req.query._limit);
    const query = Idea.find().sort({ createdAt: -1 });
    if (!isNaN(limit)) {
      query.limit(limit);
    }
    const ideas = await query.exec();
    res.json(ideas);
  } catch (error) {
    console.log(error);
    next(error);
  }
});

// @route GET /api/ideas/:id
// @desc Get single idea
// @access Public
router.get("/:id", async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.status(400);
      throw new Error("ID not found");
    }

    const idea = await Idea.findById(id);
    if (!idea) {
      res.status(404);
      throw new Error("Idea not found");
    }
    res.json(idea);
  } catch (error) {
    console.log(error);
    next(error);
  }
});

// @route POST /api/ideas
// @desc Create a new idea
// @access Public
router.post("/", protect, async (req, res, next) => {
  try {
    const { title, summary, description, tags } = req.body || {};
    if (!title?.trim() || !summary?.trim() || !description?.trim()) {
      res.status(400);
      throw new Error("Title, summary, and description are required");
    }

    const newIdea = new Idea({
      title,
      summary,
      description,
      tags:
        typeof tags === "string"
          ? tags
              .split(",")
              .map((tag) => tag.trim())
              .filter(Boolean)
          : Array.isArray(tags)
          ? tags
          : [],
      user: req.user._id,
    });
    const savedIdea = await newIdea.save();
    res.status(201).json(savedIdea);
  } catch (error) {
    console.log(error);
    next(error);
  }
});

// @route DELETE /api/ideas/:id
// @desc Get single idea
// @access Public
router.delete("/:id", protect, async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.status(400);
      throw new Error("ID not found");
    }

    const idea = await Idea.findById(id);
    if (!idea) {
      res.status(404);
      throw new Error("Idea not found");
    }

    //check if user owns ideas
    if (idea.user.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error("Not authorized to delete this idea");
    }

    await idea.deleteOne();

    // const idea = await Idea.findByIdAndDelete(id);
    // if (!idea) {
    //   res.status(404);
    //   throw new Error("Idea not found");
    // }
    res.json({ message: "Idea deleted successfully" });
  } catch (error) {
    console.log(error);
    next(error);
  }
});

// @route PUT /api/ideas/:id
// @desc Update an idea
// @access Public
router.put("/:id", protect, async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.status(400);
      throw new Error("ID not found");
    }

    const idea = await Idea.findById(id);
    if (!idea) {
      res.status(404);
      throw new Error("Idea not found");
    }

    //check if user owns ideas
    if (idea.user.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error("Not authorized to update this idea");
    }

    const { title, summary, description, tags } = req.body || {};

    //validate request body
    if (!title?.trim() || !summary?.trim() || !description?.trim()) {
      res.status(400);
      throw new Error("Title, summary, and description are required");
    }

    idea.title = title;
    idea.summary = summary;
    idea.description = description;
    idea.tags = Array.isArray(tags)
      ? tags
      : typeof tags === "string"
      ? tags
          .split(",")
          .map((tag) => tag.trim())
          .filter(Boolean)
      : [];

    const updatedIdea = await idea.save();

    // const updatedIdea = await Idea.findByIdAndUpdate(
    //   id,
    //   {
    //     title,
    //     summary,
    //     description,
    //     tags: Array.isArray(tags)
    //       ? tags
    //       : tags.split(",").map((tag) => tag.trim()),
    //   },
    //   { new: true, runValidators: true }
    // );

    // if (!updatedIdea) {
    //   res.status(404);
    //   throw new Error("Idea not found");
    // }

    res.json(updatedIdea);
  } catch (error) {
    console.log(error);
    next(error);
  }
});

export default router;
