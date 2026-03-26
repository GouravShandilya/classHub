import React, { useState, useEffect } from "react";
import {
  collection,
  query,
  where,
  getDocs,
  addDoc,
  orderBy,
  limit,
} from "firebase/firestore";
import { db, auth } from "../firebase";
import { Student, Payment } from "../types";
import {
  IndianRupee,
  Calendar,
  CheckCircle,
  Search,
  Clock,
  CreditCard,
  User,
  MessageSquare,
} from "lucide-react";
import { format } from "date-fns";
import { handleFirestoreError } from "../lib/error-handler";
import { cn } from "../lib/utils";

export default function FeeManagement() {
  const [students, setStudents] = useState<Student[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState<"Cash" | "UPI" | "Bank Transfer">(
    "Cash",
  );
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      if (!auth.currentUser) return;
      try {
        const studentsQ = query(
          collection(db, "students"),
          where("teacherUid", "==", auth.currentUser.uid),
        );
        const studentsSnap = await getDocs(studentsQ);
        const studentsList = studentsSnap.docs.map(
          (doc) => ({ id: doc.id, ...doc.data() }) as Student,
        );
        setStudents(studentsList);

        const paymentsQ = query(
          collection(db, "payments"),
          where("teacherUid", "==", auth.currentUser.uid),
          orderBy("date", "desc"),
          limit(20),
        );
        const paymentsSnap = await getDocs(paymentsQ);
        const paymentsList = paymentsSnap.docs.map(
          (doc) => ({ id: doc.id, ...doc.data() }) as Payment,
        );
        setPayments(paymentsList);
      } catch (error) {
        console.error("Error fetching fee data:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleCollectFee = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser || !selectedStudent) return;

    setSubmitting(true);
    try {
      const paymentData = {
        studentId: selectedStudent.id,
        teacherUid: auth.currentUser.uid,
        amount: Number(amount),
        month: format(new Date(), "yyyy-MM"),
        date: new Date().toISOString(),
        method,
        feeCollectedAt: new Date().toISOString(),
      };

      const docRef = await addDoc(collection(db, "payments"), paymentData);
      setPayments([{ id: docRef.id, ...paymentData } as Payment, ...payments]);
      setSelectedStudent(null);
      setAmount("");
    } catch (error) {
      handleFirestoreError(error, "create", "payments");
    } finally {
      setSubmitting(false);
    }
  };

  const currentMonth = format(new Date(), "yyyy-MM");
  const paidStudentIds = new Set(
    payments.filter((p) => p.month === currentMonth).map((p) => p.studentId),
  );

  const filteredStudents = students.filter(
    (s) =>
      !paidStudentIds.has(s.id) &&
      s.name.toLowerCase().includes(search.toLowerCase()),
  );

  if (loading) {
    return (
      <div className="animate-pulse space-y-8">
        <div className="h-10 bg-gray-200 rounded-xl w-1/3"></div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="h-96 bg-gray-200 rounded-xl"></div>
          <div className="h-96 bg-gray-200 rounded-xl"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-10">
      <div>
        <h2 className="text-3xl font-bold text-black tracking-tight mb-1">
          Fee Management
        </h2>
        <p className="text-gray-500">Track and collect tuition fees</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        {/* Collect Fee Section */}
        <div className="space-y-6">
          <h3 className="text-xl font-bold text-black flex items-center gap-2">
            <CreditCard className="text-primary" />
            Collect New Fee
          </h3>

          {!selectedStudent ? (
            <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-4">
              <div className="relative">
                <Search
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                  size={18}
                />
                <input
                  type="text"
                  placeholder="Select student..."
                  className="w-full bg-gray-50 text-black border-none rounded-xl py-3 pl-12 pr-4 focus:ring-2 focus:ring-primary transition-all"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <div className="max-h-60 overflow-y-auto divide-y divide-gray-100">
                {filteredStudents.map((student) => (
                  <button
                    key={student.id}
                    onClick={() => {
                      setSelectedStudent(student);
                      setAmount(student.monthlyFee.toString());
                    }}
                    className="w-full flex items-center cursor-pointer justify-between p-4 hover:bg-gray-50 transition-all text-left"
                  >
                    <div>
                      <p className="font-bold text-black">{student.name}</p>
                      <p className="text-xs text-gray-500">
                        {student.class} • {student.subject}
                      </p>
                    </div>
                    <p className="font-bold text-primary">
                      ₹{student.monthlyFee}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <form
              onSubmit={handleCollectFee}
              className="bg-white p-8 rounded-2xl border border-primary/20 shadow-xl space-y-6 animate-in fade-in zoom-in duration-300"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold">
                    {selectedStudent.name.charAt(0)}
                  </div>
                  <div>
                    <p className="font-bold text-black">
                      {selectedStudent.name}
                    </p>
                    <p className="text-xs text-gray-500">
                      {selectedStudent.class} • {selectedStudent.subject}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedStudent(null)}
                  className="text-gray-400 hover:text-gray-600 text-sm font-bold"
                >
                  Change
                </button>
              </div>

              <div className="space-y-4">
                <div className="flex flex-col gap-2">
                  <label className="text-sm font-bold text-gray-700 px-1">
                    Amount (₹)
                  </label>
                  <div className="relative">
                    <IndianRupee
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                      size={20}
                    />
                    <input
                      required
                      type="number"
                      className="w-full text-black bg-gray-50 border-none rounded-xl py-4 pl-12 pr-4 focus:ring-2 focus:ring-primary transition-all text-xl font-bold"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-sm font-bold text-gray-700 px-1">
                    Payment Method
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {["Cash", "UPI", "Bank Transfer"].map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setMethod(m as any)}
                        className={cn(
                          "py-3 rounded-xl text-sm font-bold border-2 transition-all",
                          method === m
                            ? "border-primary bg-primary/5 text-primary"
                            : "border-gray-100 text-gray-500 hover:border-gray-200",
                        )}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <button
                disabled={submitting}
                type="submit"
                className="w-full bg-primary text-white py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-2 shadow-lg shadow-primary/20 hover:bg-primary/90 transition-all disabled:opacity-50"
              >
                {submitting ? (
                  <div className="animate-spin rounded-full h-6 w-6 border-t-2 border-b-2 border-white"></div>
                ) : (
                  <CheckCircle size={24} />
                )}
                Collect Fee
              </button>
            </form>
          )}
        </div>

        {/* History Section */}
        <div className="space-y-6">
          <h3 className="text-xl font-bold text-black flex items-center gap-2">
            <Clock className="text-gray-400" />
            Recent Payments
          </h3>
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="divide-y divide-gray-100">
              {payments.length > 0 ? (
                payments.map((payment) => {
                  const student = students.find(
                    (s) => s.id === payment.studentId,
                  );
                  return (
                    <div
                      key={payment.id}
                      className="p-4 flex items-center justify-between"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-full bg-green-50 text-green-500 flex items-center justify-center">
                          <CheckCircle size={18} />
                        </div>
                        <div>
                          <p className="font-bold text-black">
                            {student?.name || "Unknown"}
                          </p>
                          <p className="text-xs text-gray-500">
                            {payment.month} • {payment.method}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-green-600">
                          ₹{payment.amount}
                        </p>
                        <p className="text-[10px] text-gray-400">
                          {format(new Date(payment.date), "MMM d, yyyy")}
                        </p>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="p-10 text-center text-gray-400">
                  No payments recorded yet
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
