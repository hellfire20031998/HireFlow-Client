/** Job Service API types – HireFlow */

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  errorCode: string | null;
  timestamp: string;
  data: T | null;
}

export interface EnumsResponse {
  departments: string[];
  locationTypes: string[];
  jobTypes: string[];
  employmentTypes: string[];
  seniorityLevels: string[];
  industries: string[];
  jobStatuses: string[];
  salaryCurrencies: string[];
  salaryTypes: string[];
}

export interface CreateJobRequest {
  title: string;
  description: string;
  aboutRole?: string;
  department?: string;
  location?: string;
  locationType?: string;
  jobType?: string;
  employmentType?: string;
  seniorityLevel?: string;
  industries?: string[];
  minExperience?: number;
  maxExperience?: number;
  minSalary?: number;
  maxSalary?: number;
  openings?: number;
  /** ISO-8601 UTC string for Java Instant (e.g. "2025-03-13T18:30:00.000Z") */
  deadlineTime?: string;
  salaryCurrency?: string;
  salaryType?: string;
}

export interface UpdateJobRequest {
  title?: string;
  description?: string;
  aboutRole?: string;
  department?: string;
  location?: string;
  locationType?: string;
  jobType?: string;
  employmentType?: string;
  seniorityLevel?: string;
  industries?: string[];
  minExperience?: number;
  maxExperience?: number;
  minSalary?: number;
  maxSalary?: number;
  openings?: number;
  /** ISO-8601 UTC string for Java Instant (e.g. "2025-03-13T18:30:00.000Z") */
  deadlineTime?: string;
  status?: string;
  salaryCurrency?: string;
  salaryType?: string;
}

export interface SkillDto {
  id: number;
  createdAt?: string;
  created_at?: string;
  updatedAt?: string;
  updated_at?: string;
  active: boolean;
  deleted: boolean;
  name: string;
}

export interface JobDto {
  id: number;
  createdAt?: string;
  created_at?: string;
  updatedAt?: string;
  updated_at?: string;
  active: boolean;
  deleted: boolean;
  title: string;
  description: string;
  aboutRole?: string;
  department?: string;
  location?: string;
  locationType?: string;
  jobType?: string;
  employmentType?: string;
  seniorityLevel?: string;
  industries?: string[];
  minExperience?: number;
  maxExperience?: number;
  minSalary?: number;
  maxSalary?: number;
  openings?: number;
  deadlineTime?: string;
  deadline_time?: string;
   salaryCurrency?: string;
   salary_currency?: string;
   salaryType?: string;
   salary_type?: string;
  status?: string;
  createdBy?: number;
  created_by?: number;
  createdByName?: string;
  created_by_name?: string;
  tenantId?: number;
  tenant_id?: number;
  tenantName?: string;
  tenant_name?: string;
  lastUpdatedBy?: number | null;
  last_updated_by?: number | null;
  lastUpdatedByName?: string | null;
  last_updated_by_name?: string | null;
}

export interface JobResponse {
  job: JobDto;
  skills: SkillDto[];
}
