import { Suspense } from 'react';
import { ProblemCatalog } from '../../../features/problems/problem-catalog';

export default function ProblemsPage() {
  return <Suspense><ProblemCatalog /></Suspense>;
}
