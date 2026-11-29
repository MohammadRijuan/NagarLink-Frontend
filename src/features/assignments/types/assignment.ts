export type AssignmentStatus =
  | "ONGOING"
  | "COMPLETION_SUBMITTED"
  | "COMPLETED"
  | "CANCELLED";

export interface WorkAttachment {
  id: string;
  assignmentId: string;
  fileUrl: string;
  fileName: string | null;
  fileType: string | null;
  createdAt: string;
}

export interface AssignmentPerson {
  id: string;
  name: string;
  email: string;
  phone?: string;
}

export interface AssignmentRequest {
  id: string;
  title: string;
  description: string;
  division: string;
  city: string;
  address: string;
  postalCode: string;
  phone?: string;
}

export interface Assignment {
  id: string;
  status: AssignmentStatus;
  amount: string;
  advanceAmount: string;
  requestId: string;
  staffId: string;
  citizenId: string;
  createdAt: string;
  staff: AssignmentPerson;
  citizen: AssignmentPerson;
  request: AssignmentRequest;
  attachments: WorkAttachment[];
}
