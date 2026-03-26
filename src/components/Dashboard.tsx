import React, { useState, useEffect } from "react";
import {
  collection,
  query,
  where,
  getDocs,
  limit,
  orderBy,
} from "firebase/firestore";
import { db, auth } from "../firebase";
import { Student, Payment } from "../types";
import {
  Users,
  IndianRupee,
  Clock,
  TrendingUp,
  CheckCircle,
  AlertCircle,
  Plus,
  CreditCard,
  MessageSquare,
} from "lucide-react";
import { format } from "date-fns";
import { Link } from "react-router-dom";

export default function Dashboard() {
  const [students, setStudents] = useState<Student[]>([]);
  const [recentPayments, setRecentPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      if (!auth.currentUser) return;

      try {
        // Fetch students
        const studentsQuery = query(
          collection(db, "students"),
          where("teacherUid", "==", auth.currentUser.uid),
        );
        const studentsSnap = await getDocs(studentsQuery);
        const studentsList = studentsSnap.docs.map(
          (doc) => ({ id: doc.id, ...doc.data() }) as Student,
        );
        setStudents(studentsList);

        // Fetch recent payments
        const paymentsQuery = query(
          collection(db, "payments"),
          where("teacherUid", "==", auth.currentUser.uid),
          orderBy("date", "desc"),
          limit(5),
        );
        const paymentsSnap = await getDocs(paymentsQuery);
        const paymentsList = paymentsSnap.docs.map(
          (doc) => ({ id: doc.id, ...doc.data() }) as Payment,
        );
        setRecentPayments(paymentsList);
      } catch (error) {
        console.error("Error fetching dashboard data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const currentMonth = format(new Date(), "yyyy-MM");
  const totalFeesCollected = recentPayments
    .filter((p) => p.month === currentMonth)
    .reduce((sum, p) => sum + p.amount, 0);

  const pendingFeesCount =
    students.length -
    recentPayments.filter((p) => p.month === currentMonth).length;

  if (loading) {
    return (
      <div className="animate-pulse space-y-8">
        <div className="h-10 bg-gray-200 rounded-xl w-1/3"></div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-32 bg-gray-200 rounded-xl"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-10">
      <div>
        <h2 className="text-3xl lg:text-4xl font-bold text-black tracking-tight mb-2">
          Welcome back, {auth.currentUser?.displayName?.split(" ")[0]}
        </h2>
        <p className="text-gray-500 text-lg">
          Here's an overview for {format(new Date(), "MMMM yyyy")}
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard
          icon={<Users className="text-primary" />}
          label="Total Students"
          value={students.length.toString()}
          subValue="+2 this month"
          subIcon={<TrendingUp size={14} />}
          subColor="text-green-600"
        />
        <StatCard
          icon={<IndianRupee className="text-green-600" />}
          label="Fees Collected"
          value={`₹${totalFeesCollected.toLocaleString()}`}
          subValue="80% of goal met"
          subIcon={<CheckCircle size={14} />}
          subColor="text-gray-400"
        />
        <StatCard
          icon={<Clock className="text-red-500" />}
          label="Pending Fees"
          value={pendingFeesCount > 0 ? pendingFeesCount.toString() : "0"}
          subValue={`${pendingFeesCount} students unpaid`}
          subIcon={<AlertCircle size={14} />}
          subColor="text-red-500"
        />
      </div>

      {/* Quick Actions */}
      <div>
        <h3 className="text-xl font-bold mb-6">Quick Actions</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <ActionLink
            to="/add-student"
            icon={<Plus size={28} />}
            label="Add Student"
            color="bg-primary"
          />
          <ActionLink
            to="/fees"
            icon={<IndianRupee size={28} />}
            label="Collect Fee"
            color="bg-green-500"
          />
          <ActionLink
            to="/students"
            icon={<MessageSquare size={28} />}
            label="Send Reminders"
            color="bg-[#25D366]"
          />
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center">
          <h3 className="font-bold text-black text-lg">Recent Activity</h3>
          <Link to="/fees" className="text-primary font-bold text-sm">
            View All
          </Link>
        </div>
        <div className="divide-y divide-gray-100">
          {recentPayments.length > 0 ? (
            recentPayments.map((payment) => (
              <ActivityItem
                key={payment.id}
                payment={payment}
                students={students}
              />
            ))
          ) : (
            <div className="p-10 text-center text-gray-400">
              No recent activity
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, subValue, subIcon, subColor }: any) {
  return (
    <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm flex flex-col gap-2">
      <div className="flex items-center gap-3 mb-2">
        <div className="bg-gray-50 p-2 rounded-xl">{icon}</div>
        <p className="font-bold text-gray-500 text-sm">{label}</p>
      </div>
      <p className="text-4xl font-bold text-black tracking-tight">{value}</p>
      <div
        className={`flex items-center gap-1 font-bold text-xs mt-1 ${subColor}`}
      >
        {subIcon}
        <span>{subValue}</span>
      </div>
    </div>
  );
}

function ActionLink({ to, icon, label, color }: any) {
  return (
    <Link
      to={to}
      className={`${color} text-white p-8 rounded-2xl shadow-lg hover:brightness-110 transition-all flex flex-col items-center justify-center gap-3 group`}
    >
      <div className="w-14 h-14 bg-white/20 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
        {icon}
      </div>
      <span className="text-lg font-bold">{label}</span>
    </Link>
  );
}

function ActivityItem({ payment, students }: any) {
  const student = students.find((s) => s.id === payment.studentId);
  return (
    <div className="px-6 py-4 flex items-center justify-between">
      <div className="flex items-center gap-4">
        <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-500 flex items-center justify-center">
          <Users size={18} />
        </div>
        <div>
          <p className="font-bold text-black">
            {student?.name || "Unknown Student"}
          </p>
          <p className="text-sm text-gray-500">
            {student?.class} {student?.subject}
          </p>
        </div>
      </div>
      <div className="text-right">
        <p className="font-bold text-green-600">+ ₹{payment.amount}</p>
        <p className="text-xs text-gray-400">
          {format(new Date(payment.date), "MMM d, h:mm a")}
        </p>
      </div>
    </div>
  );
}
