import { Suspense } from 'react';
import { ProblemCatalog } from '../../../../features/problems/problem-catalog';

export default function TeacherProblemsPage() {
  return <Suspense><ProblemCatalog teacher /></Suspense>;
}
