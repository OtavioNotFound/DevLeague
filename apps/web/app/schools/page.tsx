import type { Metadata } from 'next';
import { SchoolsShell } from '../../components/schools-shell';
import { SchoolsWorkspace } from '../../components/schools-workspace';
import './schools.css';

export const metadata: Metadata = {
  title: 'Escolas — área do professor',
  description: 'Demonstração de turmas e atividades de programação para professores.',
  robots: { index: false, follow: false }
};

export default function SchoolsPage() {
  return <SchoolsShell><SchoolsWorkspace /></SchoolsShell>;
}
