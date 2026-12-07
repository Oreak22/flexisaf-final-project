import { createContext, useContext, useMemo, useState } from "react";

export const seededStudents = [
  {
    id: "student-001",
    name: "Amina Yusuf",
    gradeLevel: 5,
    readingLevel: "intermediate",
  },
  {
    id: "student-002",
    name: "Leo Martin",
    gradeLevel: 4,
    readingLevel: "developing",
  },
  {
    id: "student-003",
    name: "Nora Okafor",
    gradeLevel: 7,
    readingLevel: "advanced",
  },
  {
    id: "student-004",
    name: "Sam Rivera",
    gradeLevel: 3,
    readingLevel: "beginner",
  },
  {
    id: "student-005",
    name: "Maya Chen",
    gradeLevel: 6,
    readingLevel: "intermediate",
  },
  {
    id: "student-006",
    name: "Omar Bello",
    gradeLevel: 8,
    readingLevel: "advanced",
  },
  {
    id: "student-007",
    name: "Zoe Patel",
    gradeLevel: 4,
    readingLevel: "developing",
  },
  {
    id: "student-008",
    name: "Eli Thompson",
    gradeLevel: 5,
    readingLevel: "beginner",
  },
];

const AuthContext = createContext(null);

/** Mock student selection for local prototype flows without real authentication. */
export function AuthProvider({ children }) {
  const [student, setStudent] = useState(() => seededStudents[0]);

  const value = useMemo(
    () => ({
      student,
      setStudent,
      selectStudentById: (id) => {
        setStudent(
          seededStudents.find((candidate) => candidate.id === id) || null,
        );
      },
    }),
    [student],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
