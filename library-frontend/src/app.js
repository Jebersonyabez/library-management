import { useEffect, useState } from "react";
import "./index.css";

const API_URL = "http://localhost:5000/books";

export default function App() {
  const [books, setBooks] = useState([]);
  const [categoryFilter, setCategoryFilter] = useState("");
  const [yearFilter, setYearFilter] = useState(2015);
  const [form, setForm] = useState({
    title: "",
    author: "",
    category: "",
    publishedYear: "",
    availableCopies: ""
  });

  const getBooks = async () => {
    try {
      const res = await fetch(API_URL);
      const data = await res.json();
      setBooks(data);
    } catch {
      alert("Failed to fetch books. Check backend!");
    }
  };

  useEffect(() => { getBooks(); }, []);

  const addBook = async () => {
    if (!form.title || !form.author || !form.category || !form.publishedYear || !form.availableCopies) {
      alert("Fill all fields");
      return;
    }
    try {
      await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify([{
          title: form.title,
          author: form.author,
          category: form.category,
          publishedYear: Number(form.publishedYear),
          availableCopies: Number(form.availableCopies)
        }])
      });
      setForm({ title: "", author: "", category: "", publishedYear: "", availableCopies: "" });
      getBooks();
    } catch { alert("Failed to add book"); }
  };

  const getBooksByCategory = async () => {
    if (!categoryFilter.trim()) return getBooks();
    try {
      const res = await fetch(`${API_URL}/category/${encodeURIComponent(categoryFilter)}`);
      if (!res.ok) throw new Error("Server error");
      const data = await res.json();
      setBooks(data);
    } catch (err) {
      alert("Failed to fetch books by category: " + err.message);
    }
  };

  const getBooksAfterYear = async () => {
    if (!yearFilter || isNaN(yearFilter)) return getBooks();
    try {
      const res = await fetch(`${API_URL}/after/${yearFilter}`);
      if (!res.ok) throw new Error("Server error");
      const data = await res.json();
      setBooks(data);
    } catch (err) {
      alert("Failed to fetch books after year: " + err.message);
    }
  };

  const updateCopies = async (id, change) => {
    try {
      const res = await fetch(`${API_URL}/copies/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ change })
      });
      const data = await res.json();
      if (data.error) alert(data.error);
      getBooks();
    } catch { alert("Invalid update"); }
  };

  const changeCategory = async (id) => {
    const newCat = prompt("Enter new category:");
    if (!newCat) return;
    try {
      const res = await fetch(`${API_URL}/category/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ category: newCat })
      });
      const data = await res.json();
      if (data.error) alert(data.error);
      getBooks();
    } catch { alert("Invalid update"); }
  };

  const deleteBook = async (id) => {
    try {
      const res = await fetch(`${API_URL}/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (data.error) alert(data.error);
      getBooks();
    } catch { alert("Failed to delete"); }
  };

  return (
    <div className="container">
      <h1>📚 Library Management Dashboard</h1>

      <h2>Add Book</h2>
      <div>
        <input placeholder="Title" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })}/>
        <input placeholder="Author" value={form.author} onChange={e => setForm({ ...form, author: e.target.value })}/>
        <input placeholder="Category" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}/>
        <input type="number" placeholder="Year" value={form.publishedYear} onChange={e => setForm({ ...form, publishedYear: e.target.value })}/>
        <input type="number" placeholder="Copies" value={form.availableCopies} onChange={e => setForm({ ...form, availableCopies: e.target.value })}/>
        <button onClick={addBook}>Add</button>
      </div>

      <div className="filters">
        <h2>Filters</h2>
        <input placeholder="Category" value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)}/>
        <button onClick={getBooksByCategory}>Filter Category</button>
        <input type="number" placeholder="Year" value={yearFilter} onChange={e => setYearFilter(Number(e.target.value))}/>
        <button onClick={getBooksAfterYear}>Books After Year</button>
        <button onClick={getBooks}>All Books</button>
      </div>

      <h2>Books</h2>
      <table>
        <thead>
          <tr>
            <th>Title</th><th>Author</th><th>Category</th><th>Year</th><th>Copies</th><th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {books.length === 0 ? (
            <tr><td colSpan="6">No books</td></tr>
          ) : (
            books.map(book => (
              <tr key={book._id}>
                <td>{book.title}</td>
                <td>{book.author}</td>
                <td>{book.category}</td>
                <td>{book.publishedYear}</td>
                <td>{book.availableCopies}</td>
                <td className="actions">
                  <button onClick={() => updateCopies(book._id, 1)}>+1 Copy</button>
                  <button onClick={() => updateCopies(book._id, -1)}>-1 Copy</button>
                  <button onClick={() => changeCategory(book._id)}>Change Category</button>
                  <button className="delete-btn" onClick={() => deleteBook(book._id)}>Delete</button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
