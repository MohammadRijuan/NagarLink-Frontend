export interface Feedback {
  id: string;
  assignmentId: string;
  citizenId: string;
  rating: number;
  comment: string | null;
  createdAt: string;
}
