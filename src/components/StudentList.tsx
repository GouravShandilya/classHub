import React, { useState, useEffect } from "react";
import {
  collection,
  query,
  where,
  getDocs,
  deleteDoc,
  doc,
} from "firebase/firestore";
import { db, auth } from "../firebase";
import { Student } from "../types";
import {
  Search,
  Plus,
  MessageSquare,
  Trash2,
  ChevronRight,
  User,
  Phone,
  BookOpen,
  Users,
} from "lucide-react";
import { Link } from "react-router-dom";
import { cn } from "../lib/utils";

export default function StudentList() {
  const [students, setStudents] = useState<Student[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStudents = async () => {
      if (!auth.currentUser) return;
      try {
        const q = query(
          collection(db, "students"),
          where("teacherUid", "==", auth.currentUser.uid),
        );
        const snap = await getDocs(q);
        const list = snap.docs.map(
          (doc) => ({ id: doc.id, ...doc.data() }) as Student,
        );
        setStudents(list);
      } catch (error) {
        console.error("Error fetching students:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchStudents();
  }, []);

  const filteredStudents = students.filter(
    (s) =>
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.class.toLowerCase().includes(search.toLowerCase()) ||
      s.subject.toLowerCase().includes(search.toLowerCase()),
  );

  const handleDelete = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this student?"))
      return;
    try {
      await deleteDoc(doc(db, "students", id));
      setStudents(students.filter((s) => s.id !== id));
    } catch (error) {
      console.error("Error deleting student:", error);
    }
  };

  const sendWhatsApp = (student: Student) => {
    const message = `Hello, this is a reminder from your tuition teacher regarding ${student.name}'s fees. Please let me know if you have any questions. Thank you!`;
    const encodedMessage = encodeURIComponent(message);
    window.open(
      `https://wa.me/+91${student.parentPhone}?text=${encodedMessage}`,
      "_blank",
    );
  };

  if (loading) {
    return (
      <div className="animate-pulse space-y-4">
        <div className="h-12 bg-gray-200 rounded-xl w-full"></div>
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="h-20 bg-gray-200 rounded-xl"></div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-black tracking-tight mb-1">
            Student List
          </h2>
          <p className="text-gray-500">Manage and track your students</p>
        </div>
        <Link
          to="/add-student"
          className="bg-primary text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-primary/20 hover:bg-primary/90 transition-all"
        >
          <Plus size={20} />
          Add Student
        </Link>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search
          className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
          size={20}
        />
        <input
          type="text"
          placeholder="Search by name, class, or subject..."
          className="w-full bg-white text-black border-none rounded-2xl py-4 pl-12 pr-4 shadow-sm focus:ring-2 focus:ring-primary transition-all"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Student List */}
      <div className="space-y-4">
        {filteredStudents.length > 0 ? (
          filteredStudents.map((student) => (
            <div
              key={student.id}
              className="group bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between hover:border-primary/20 hover:shadow-md transition-all"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-lg">
                  {student.name.charAt(0)}
                </div>
                <div>
                  <h4 className="font-bold text-lg text-primary/80 group-hover:text-primary transition-colors">
                    {student.name}
                  </h4>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-gray-500">
                    <span className="flex items-center gap-1">
                      <BookOpen size={14} /> {student.class} • {student.subject}
                    </span>
                    <span className="flex items-center gap-1">
                      <Phone size={14} /> {student.parentPhone}
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => sendWhatsApp(student)}
                  className="p-3 bg-[#25D366]/10 cursor-pointer text-[#25D366] rounded-xl hover:bg-[#25D366] hover:text-white transition-all"
                  title="Send WhatsApp Reminder"
                >
                  <MessageSquare size={20} />
                </button>
                <button
                  onClick={() => handleDelete(student.id)}
                  className="p-3 bg-red-50 text-red-500 cursor-pointer rounded-xl hover:bg-red-500 hover:text-white transition-all"
                  title="Delete Student"
                >
                  <Trash2 size={20} />
                </button>
                <ChevronRight className="text-gray-300 ml-2" size={20} />
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-gray-300">
            <Users className="mx-auto text-gray-300 mb-4" size={48} />
            <p className="text-gray-500 font-bold">No students found</p>
            <Link
              to="/add-student"
              className="text-primary font-bold text-sm mt-2 inline-block"
            >
              Add your first student
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
