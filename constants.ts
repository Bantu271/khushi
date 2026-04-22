export const SEMESTERS = [2, 4, 6];

export const SUBJECTS_DATA: Record<number, { id: string; name: string; teacher: string }[]> = {
  6: [
    { id: 'se', name: 'Software Engineering', teacher: 'Sunil Nagpal' },
    { id: 'dsa', name: 'DSA TT', teacher: 'Nancy Taneja' },
    { id: 'nlp', name: 'NLP', teacher: 'Dr. Amanpreet Kaur' },
    { id: 'ipr', name: 'IPR', teacher: 'Dr. Parvinkle Maan' },
    { id: 'pj1', name: 'PJ-I Lab', teacher: 'Er. Rajveer Kaur' },
    { id: 'dvai', name: 'D&VAI', teacher: 'Er. Ankit Sharma' },
    { id: 'dl', name: 'DL', teacher: 'Dr. Amanpreet Kaur' },
  ],
  4: [
    { id: 'ob', name: 'OB', teacher: 'Ms. Amanpreet Kaur' },
    { id: 'oop', name: 'OOP', teacher: 'Er. Simran Arora' },
    { id: 'dm', name: 'DM', teacher: 'Ms. Gurmeet Singh' },
    { id: 'os', name: 'OS', teacher: 'Er. Sonia' },
    { id: 'uhv2', name: 'UHV-II', teacher: 'Er. Kamal' },
    { id: 'cc', name: 'CC-CISCO', teacher: 'Er. Sonia' },
  ],
  2: [
    { id: 'm2', name: 'M-II', teacher: 'Dr. Harbhajan Singh' },
    { id: 'eng', name: 'ENG', teacher: 'Ms. Pawandeep Kaur' },
    { id: 'mp', name: 'MP Idea Lab', teacher: 'Lakhwinder' },
    { id: 'pps', name: 'PPS', teacher: 'Er. Richa' },
    { id: 'chem', name: 'CHEM', teacher: 'Ms. Guurjinder Kaur' },
    { id: 'wp', name: 'WP', teacher: 'Dr. Manpreet Singh' },
    { id: 'dl', name: 'DL', teacher: 'Dr. Amanpreet Kaur' },
  ],
};

export const RATING_PARAMS = [
  { key: 'subjectKnowledge', label: 'Subject Knowledge' },
  { key: 'teachingMethod', label: 'Teaching Method' },
  { key: 'technicalSkills', label: 'Technical Skills' },
  { key: 'interaction', label: 'Interaction with Students' },
  { key: 'doubtSolving', label: 'Doubt Solving Ability' },
  { key: 'classroomBehavior', label: 'Classroom Behavior' },
];

export const getGrade = (score: number) => {
  if (score >= 4.5) return { grade: 'A+', label: 'Excellent 🏆' };
  if (score >= 4.0) return { grade: 'A', label: 'Very Good' };
  if (score >= 3.5) return { grade: 'B+', label: 'Good' };
  if (score >= 3.0) return { grade: 'B', label: 'Satisfactory' };
  return { grade: 'Needs Improvement', label: 'Needs Improvement' };
};
