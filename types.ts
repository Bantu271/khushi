export interface UserProfile {
  uid: string;
  collegeUid: string;
  name: string;
  role: 'student' | 'admin';
  semester?: number;
}

export interface RatingParams {
  subjectKnowledge: number;
  teachingMethod: number;
  technicalSkills: number;
  interaction: number;
  doubtSolving: number;
  classroomBehavior: number;
}

export interface FeedbackSubmission {
  id?: string;
  studentUid: string;
  semester: number;
  subjectId: string;
  subjectName: string;
  teacherName: string;
  ratings: RatingParams;
  caption: string;
  comment?: string;
  timestamp: any; // Firestore Timestamp
}

export interface TeacherStats {
  teacherName: string;
  subjectName: string;
  semester: number;
  avgRatings: RatingParams;
  overallScore: number;
  grade: string;
  totalSubmissions: number;
  captions: string[];
  comments: string[];
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string;
    email?: string | null;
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
