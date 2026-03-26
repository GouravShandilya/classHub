export interface Teacher {
  uid: string;
  name: string;
  email: string;
  photoURL?: string;
  createdAt: string;
}

export interface Student {
  id: string;
  teacherUid: string;
  name: string;
  parentPhone: string;
  class: string;
  subject: string;
  monthlyFee: number;
  active: boolean;
  createdAt: string;
}

export interface Payment {
  id: string;
  studentId: string;
  teacherUid: string;
  amount: number;
  month: string; // YYYY-MM
  date: string;
  method: 'Cash' | 'UPI' | 'Bank Transfer';
}

export type OperationType = 'create' | 'update' | 'delete' | 'list' | 'get' | 'write';

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string;
    email?: string;
    emailVerified?: boolean;
    isAnonymous?: boolean;
    tenantId?: string | null;
    providerInfo: {
      providerId: string;
      displayName: string | null;
      email: string | null;
      photoUrl: string | null;
    }[];
  }
}
