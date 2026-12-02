export interface CourseRow {
  _id: string;
  courseTitle: string;
  totalInscribed: number;
  paidInscribed: number;
}

export interface CoursesTableProps {
  courses: CourseRow[];
  isLoading: boolean;
}
