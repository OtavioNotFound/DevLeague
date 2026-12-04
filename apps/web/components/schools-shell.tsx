import type { ReactNode } from 'react';
import { ArrowLeft, ArrowUpRight, BookOpen, GraduationCap } from 'lucide-react';
import Link from 'next/link';
import { Brand } from './brand';

/** Public prototype shell: never impersonates an authenticated school account. */
export function SchoolsShell({ children }: { children: ReactNode }) {
  return (
    <div className="app-frame school-shell">
      <a className="school-skip-link" href="#school-content">Pular para o conteúdo</a>
      <aside className="app-sidebar">
        <Brand href="/" />
        <nav className="topnav" aria-label="Navegação de escolas">
          <Link className="nav-link active" href="/schools" aria-current="page"><GraduationCap size={18} aria-hidden="true" /> Turmas e atividades</Link>
          <Link className="nav-link" href="/demo"><BookOpen size={18} aria-hidden="true" /> Treino aberto</Link>
        </nav>
        <div className="sidebar-bottom"><p>Área do professor<br />Prévia demonstrativa</p><Link className="nav-link" href="/"><ArrowLeft size={17} aria-hidden="true" /> Voltar ao site</Link></div>
      </aside>
      <header className="topbar">
        <Brand compact href="/" />
        <span className="app-breadcrumb">Escolas <span>/</span> Professor</span>
        <Link className="school-return-link" href="/">Voltar ao site <ArrowUpRight size={16} aria-hidden="true" /></Link>
      </header>
      <main id="school-content" className="app-main">{children}</main>
      <nav className="mobile-nav school-mobile-nav" aria-label="Navegação de escolas no celular">
        <Link href="/schools" aria-current="page"><GraduationCap size={20} aria-hidden="true" /><span>Escolas</span></Link>
        <Link href="/demo"><BookOpen size={20} aria-hidden="true" /><span>Treino aberto</span></Link>
        <Link href="/"><ArrowLeft size={20} aria-hidden="true" /><span>Voltar ao site</span></Link>
      </nav>
    </div>
  );
}
