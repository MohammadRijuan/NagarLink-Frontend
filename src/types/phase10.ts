export type Feedback = {
  id: string;
  assignmentId: string;
  rating: number;
  comment?: string | null;
  createdAt?: string;
  citizen?: { id?: string; name?: string };
  staff?: { id?: string; name?: string };
  assignment?: {
    id?: string;
    status?: string;
    request?: { id?: string; title?: string };
    staff?: { id?: string; name?: string };
    citizen?: { id?: string; name?: string };
  };
};

export type CreateFeedbackPayload = {
  assignmentId: string;
  rating: number;
  comment?: string;
};
