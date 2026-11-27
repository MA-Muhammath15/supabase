import { useEffect, useState } from "react";
import { supabase } from "./supabaseClient";

export default function StudentForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [course, setCourse] = useState("");
  const [age, setAge] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [students, setStudents] = useState([]);
  const [studentsLoading, setStudentsLoading] = useState(true);
  const [studentsError, setStudentsError] = useState("");

  useEffect(() => {
    async function loadStudents() {
      const { data, error } = await supabase
        .from("students")
        .select("id, name, email, course, age");

      if (error) {
        setStudentsError(error.message);
      } else {
        setStudents(data);
      }

      setStudentsLoading(false);
    }

    loadStudents();
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setMessage("");

    if (!name || !email || !course || !age) {
      setIsError(true);
      setMessage("Please fill in all the fields.");
      return;
    }

    setLoading(true);

    try {
      const { data, error } = await supabase
        .from("students")
        .insert([{ name, email, course, age: Number(age) }])
        .select("id, name, email, course, age")
        .single();

      if (error) {
        setIsError(true);
        setMessage(error.message);
      } else {
        setIsError(false);
        setMessage("Student registered successfully.");
        setStudentsError("");
        setStudents((currentStudents) => [data, ...currentStudents]);
        setName("");
        setEmail("");
        setCourse("");
        setAge("");
      }
    } catch (error) {
      setIsError(true);
      setMessage(error.message || "Unable to register student.");
    } finally {
      setLoading(false);
    }
  }

  const inputClass =
    "w-full border border-slate-300 rounded-lg px-3 py-2 mb-4 focus:outline-none focus:ring-2 focus:ring-indigo-500";

  return (
    <div className="min-h-screen bg-slate-100 px-4 py-8">
      <main className="mx-auto flex w-full max-w-2xl flex-col items-center gap-6">
        <form
          onSubmit={handleSubmit}
          className="w-full max-w-md rounded-xl bg-white p-8 shadow"
        >
          <h1 className="mb-1 text-2xl font-bold text-slate-800">
            Student Registration
          </h1>
          <p className="mb-6 text-slate-500">Fill in the details below.</p>

          <label className="mb-1 block text-sm font-medium text-slate-700">
            Full name
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Kumar Raj"
            className={inputClass}
          />

          <label className="mb-1 block text-sm font-medium text-slate-700">
            Email
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="kumar@example.com"
            className={inputClass}
          />

          <label className="mb-1 block text-sm font-medium text-slate-700">
            Course
          </label>
          <select
            value={course}
            onChange={(e) => setCourse(e.target.value)}
            className={inputClass}
          >
            <option value="">Select a course</option>
            <option value="Computer Science">Computer Science</option>
            <option value="Engineering">Engineering</option>
            <option value="Business">Business</option>
            <option value="Arts">Arts</option>
          </select>

          <label className="mb-1 block text-sm font-medium text-slate-700">
            Age
          </label>
          <input
            type="number"
            min="1"
            value={age}
            onChange={(e) => setAge(e.target.value)}
            placeholder="18"
            className={inputClass}
          />

          {message && (
            <p
              role="status"
              className={`mb-4 text-sm ${
                isError ? "text-red-600" : "text-green-600"
              }`}
            >
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-indigo-600 py-2 font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {loading ? "Saving..." : "Register student"}
          </button>
        </form>

        <section
          aria-labelledby="registered-students-heading"
          className="w-full rounded-xl bg-white p-6 shadow"
        >
          <h2
            id="registered-students-heading"
            className="mb-4 text-xl font-bold text-slate-800"
          >
            Registered students
          </h2>
          {studentsLoading ? (
            <p className="text-slate-500">Loading registrations...</p>
          ) : studentsError ? (
            <p role="alert" className="text-red-600">
              Could not load registrations: {studentsError}
            </p>
          ) : students.length === 0 ? (
            <p className="text-slate-500">No students registered yet.</p>
          ) : (
            <ul className="divide-y divide-slate-200">
              {students.map((student) => (
                <li
                  key={student.id}
                  className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <p className="font-medium text-slate-800">{student.name}</p>
                    <p className="text-sm text-slate-500">{student.email}</p>
                  </div>
                  <p className="text-sm text-slate-600">
                    {student.course} · Age {student.age}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </div>
  );
}