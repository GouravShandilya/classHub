import React, { useState } from "react";
import { collection, addDoc } from "firebase/firestore";
import { db, auth } from "../firebase";
import { useNavigate } from "react-router-dom";
import {
  User,
  Phone,
  IndianRupee,
  BookOpen,
  Save,
  ArrowLeft,
  Lock,
} from "lucide-react";
import { handleFirestoreError } from "../lib/error-handler";

export default function AddStudent() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    parentPhone: "",
    monthlyFee: "",
    class: "",
    subject: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser) return;

    setLoading(true);
    try {
      const studentData = {
        teacherUid: auth.currentUser.uid,
        name: formData.name,
        parentPhone: formData.parentPhone,
        monthlyFee: Number(formData.monthlyFee),
        class: formData.class,
        subject: formData.subject,
        active: true,
        createdAt: new Date().toISOString(),
      };

      await addDoc(collection(db, "students"), studentData);
      navigate("/students");
    } catch (error) {
      handleFirestoreError(error, "create", "students");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div className="flex items-center gap-4">
        <button
          onClick={() => navigate(-1)}
          className="p-2 hover:bg-gray-100 rounded-full transition-all text-gray-500"
        >
          <ArrowLeft size={24} />
        </button>
        <div>
          <h2 className="text-3xl font-bold text-black tracking-tight mb-1">
            Add New Student
          </h2>
          <p className="text-gray-500">Digitize your paper register entry.</p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white p-8 rounded-2xl border border-gray-200 shadow-sm space-y-6"
      >
        <div className="space-y-4">
          <div className="flex flex-col gap-2">
            <label className="text-sm font-bold text-gray-700 px-1">
              Student Name
            </label>
            <div className="relative">
              <User
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                size={20}
              />
              <input
                required
                type="text"
                placeholder="e.g. Rahul Sharma"
                className="w-full bg-gray-50 text-black border-none rounded-xl py-4 pl-12 pr-4 focus:ring-2 focus:ring-primary transition-all"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
              />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-sm font-bold text-gray-700 px-1">
              Parent's Phone
            </label>
            <div className="relative">
              <Phone
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                size={20}
              />
              <input
                required
                type="tel"
                placeholder="10-digit mobile number"
                className="w-full bg-gray-50 text-black border-none rounded-xl py-4 pl-12 pr-4 focus:ring-2 focus:ring-primary transition-all"
                value={formData.parentPhone}
                onChange={(e) =>
                  setFormData({ ...formData, parentPhone: e.target.value })
                }
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <label className="text-sm font-bold text-gray-700 px-1">
                Monthly Fee (₹)
              </label>
              <div className="relative">
                <IndianRupee
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                  size={20}
                />
                <input
                  required
                  type="number"
                  placeholder="0.00"
                  className="w-full bg-gray-50 text-black border-none rounded-xl py-4 pl-12 pr-4 focus:ring-2 focus:ring-primary transition-all"
                  value={formData.monthlyFee}
                  onChange={(e) =>
                    setFormData({ ...formData, monthlyFee: e.target.value })
                  }
                />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-sm font-bold text-gray-700 px-1">
                Class & Subject
              </label>
              <div className="relative">
                <BookOpen
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                  size={20}
                />
                <input
                  required
                  type="text"
                  placeholder="e.g. Class 10 - Maths"
                  className="w-full bg-gray-50 text-black border-none rounded-xl py-4 pl-12 pr-4 focus:ring-2 focus:ring-primary transition-all"
                  value={formData.class}
                  onChange={(e) =>
                    setFormData({ ...formData, class: e.target.value })
                  }
                />
              </div>
            </div>
          </div>
        </div>

        <button
          disabled={loading}
          type="submit"
          className="w-full bg-green-500 text-white py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-2 shadow-lg shadow-green-500/20 hover:bg-green-600 transition-all disabled:opacity-50"
        >
          {loading ? (
            <div className="animate-spin rounded-full h-6 w-6 border-t-2 border-b-2 border-white"></div>
          ) : (
            <Save size={24} />
          )}
          Save Student
        </button>

        <div className="pt-6 border-t border-gray-100 flex items-center justify-center gap-2 text-gray-400 text-xs">
          <Lock size={14} />
          Data is stored securely in your private register
        </div>
      </form>
    </div>
  );
}
