"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { getAllEmployees, type EmployeeItem } from "@/services/employee.service";

function EmployeeDetailContent() {
  const searchParams = useSearchParams();
  const id = searchParams.get("id");
  const router = useRouter();

  const [employee, setEmployee] = useState<EmployeeItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) {
      setError("Không tìm thấy ID nhân viên.");
      setLoading(false);
      return;
    }

    const fetchData = async () => {
      try {
        setLoading(true);
        const res = await getAllEmployees();
        const found = (res.accounts || []).find(
          (emp) => emp.accountId === Number(id),
        );
        if (!found) throw new Error("Không tìm thấy nhân viên.");
        setEmployee(found);
      } catch (err) {
        console.error(err);
        setError(
          err instanceof Error
            ? err.message
            : "Không thể tải thông tin nhân viên. Vui lòng thử lại.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center p-8">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-slate-200 border-t-blue-600" />
          <p className="text-sm text-slate-400">Đang tải...</p>
        </div>
      </div>
    );
  }

  if (error || !employee) {
    return (
      <div className="flex h-64 flex-col items-center justify-center gap-4 p-8">
        <p className="text-base font-semibold text-red-500">
          {error ?? "Không tìm thấy thông tin nhân viên."}
        </p>
        <button
          onClick={() => router.back()}
          className="rounded-lg bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-200"
        >
          ← Quay lại
        </button>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-3xl">
      <h1 className="text-2xl font-bold mb-6">Chi tiết nhân viên</h1>

      <div className="bg-white p-6 rounded-xl shadow space-y-4">
        <div>
          <p className="text-gray-500">Họ tên</p>
          <p className="font-medium">{employee.fullName}</p>
        </div>

        <div>
          <p className="text-gray-500">Email</p>
          <p className="font-medium">{employee.email}</p>
        </div>

        <div>
          <p className="text-gray-500">Chức vụ</p>
          <p className="font-medium">{employee.role?.name ?? "Không rõ"}</p>
        </div>

        <div>
          <p className="text-gray-500">Chi nhánh</p>
          <p className="font-medium">{employee.branchId ?? "Chưa phân công"}</p>
        </div>

        <div>
          <p className="text-gray-500">Trạng thái</p>
          <span
            className={`px-3 py-1 rounded-full text-sm ${
              employee.isActive ? "bg-green-100 text-green-600" : "bg-gray-200 text-gray-600"
            }`}
          >
            {employee.isActive ? "Hoạt động" : "Khóa"}
          </span>
        </div>

        <div className="flex justify-end">
          <button onClick={() => router.back()} className="px-4 py-2 bg-gray-200 rounded-lg">
            Quay lại
          </button>
        </div>
      </div>
    </div>
  );
}

export default function EmployeeDetailPage() {
  return (
    <Suspense fallback={<div className="p-8">Loading...</div>}>
      <EmployeeDetailContent />
    </Suspense>
  );
}
