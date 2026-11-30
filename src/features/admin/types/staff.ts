export interface StaffCategoryGroup {
  id: string;
  name: string;
  categories: { id: string; name: string }[];
}

export interface StaffMember {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  division: string | null;
  district: string | null;
  staffCategories: {
    category: { id: string; name: string; departmentId: string };
  }[];
}
