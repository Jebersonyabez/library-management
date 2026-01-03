const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const Book = require("./models/Book");

const app = express();
app.use(express.json());

// Allow frontend requests
app.use(cors({ origin: "http://localhost:3000" }));

// MongoDB connection
mongoose.connect("mongodb://127.0.0.1:27017/libraryDB")
  .then(() => console.log("MongoDB Connected"))
  .catch(err => console.log(err));

/* ------------------ CREATE ------------------ */
app.post("/books", async (req, res) => {
  try {
    const books = await Book.insertMany(req.body);
    res.json(books);
  } catch (err) {
    res.status(500).json({ error: "Failed to add books" });
  }
});

/* ------------------ READ ------------------ */
app.get("/books", async (req, res) => {
  const books = await Book.find();
  res.json(books);
});

app.get("/books/category/:category", async (req, res) => {
  const category = req.params.category;
  if (!category) return res.status(400).json({ error: "Category is required" });

  const books = await Book.find({
    category: { $regex: new RegExp(category, "i") }
  });
  res.json(books);
});

app.get("/books/after/:year", async (req, res) => {
  const year = Number(req.params.year);
  if (isNaN(year)) return res.status(400).json({ error: "Invalid year" });

  const books = await Book.find({ publishedYear: { $gt: year } });
  res.json(books);
});

/* ------------------ UPDATE ------------------ */
app.put("/books/copies/:id", async (req, res) => {
  try {
    const { change } = req.body;
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ error: "Book not found" });

    if (book.availableCopies + change < 0)
      return res.status(400).json({ error: "Negative stock prevention" });

    book.availableCopies += change;
    await book.save();
    res.json(book);
  } catch {
    res.status(500).json({ error: "Invalid update" });
  }
});

app.put("/books/category/:id", async (req, res) => {
  try {
    const { category } = req.body;
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ error: "Book not found" });

    book.category = category;
    await book.save();
    res.json(book);
  } catch {
    res.status(500).json({ error: "Invalid update" });
  }
});

/* ------------------ DELETE ------------------ */
app.delete("/books/:id", async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ error: "Book not found" });

    if (book.availableCopies !== 0)
      return res.status(400).json({ error: "Cannot delete book with copies" });

    await book.deleteOne();
    res.json({ message: "Book deleted" });
  } catch {
    res.status(500).json({ error: "Failed to delete" });
  }
});

app.listen(5000, () => console.log("Backend running on port 5000"));
