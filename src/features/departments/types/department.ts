export interface DepartmentCategory {
  id: string;
  name: string;
}

export interface Department {
  id: string;
  name: string;
  categories: DepartmentCategory[];
}
