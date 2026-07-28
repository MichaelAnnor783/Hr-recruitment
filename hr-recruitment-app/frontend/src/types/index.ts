export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: 'ADMIN' | 'APPLICANT';
  status: string;
  profile?: ApplicantProfile | AdminProfile;
}

export interface ApplicantProfile {
  id: string;
  resumeUrl?: string;
  skills: string[];
  education?: any[];
  experience?: any[];
  bio?: string;
}

export interface AdminProfile {
  id: string;
  permissionLevel: 'SUPER_ADMIN' | 'HR_STAFF';
  department?: string;
}

export interface Job {
  id: string;
  title: string;
  description: string;
  requirements: string;
  department: string;
  location: string;
  salaryMin?: number;
  salaryMax?: number;
  employmentType: string;
  deadline?: string;
  status: 'DRAFT' | 'PUBLISHED' | 'CLOSED';
  postedById: string;
  createdAt: string;
  postedBy?: { name: string };
  _count?: { applications: number };
}

export interface Application {
  id: string;
  jobId: string;
  applicantId: string;
  coverLetter?: string;
  resumeUrl: string;
  status: ApplicationStatus;
  appliedAt: string;
  updatedAt: string;
  job?: Job;
  interview?: Interview;
  applicant?: { name: string; email: string; phone?: string; applicantProfile?: ApplicantProfile };
}

export type ApplicationStatus = 
  | 'APPLIED' 
  | 'UNDER_REVIEW' 
  | 'SHORTLISTED' 
  | 'INTERVIEW_SCHEDULED' 
  | 'REJECTED' 
  | 'HIRED';

export interface Interview {
  id: string;
  applicationId: string;
  scheduledDate: string;
  scheduledTime: string;
  mode: 'IN_PERSON' | 'VIRTUAL' | 'PHONE';
  locationOrLink: string;
  interviewerId: string;
  outcome: 'PENDING' | 'PASSED' | 'FAILED' | 'HIRED';
  notes?: string;
  interviewer?: { name: string };
}

export interface Notification {
  id: string;
  userId: string;
  message: string;
  type: string;
  readStatus: boolean;
  createdAt: string;
}

export interface DashboardStats {
  totalJobs: number;
  totalApplicants: number;
  totalApplications: number;
  totalInterviews: number;
  shortlistingRate: string;
  jobsByStatus: Record<string, number>;
  applicationsByStatus: Record<string, number>;
  recentApplications: Application[];
  hiresByMonth: any[];
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
