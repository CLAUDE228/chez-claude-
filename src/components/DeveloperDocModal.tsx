import React from "react";
import { X, BookOpen, Terminal, FolderGit2, CheckCircle2, ChevronRight } from "lucide-react";

interface DeveloperDocModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function DeveloperDocModal({ isOpen, onClose }: DeveloperDocModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in" id="dev-doc-modal">
      <div 
        className="relative w-full max-w-4xl max-h-[85vh] overflow-y-auto bg-[#121214] border border-gold/20 text-[#E2E2E2] rounded-xl shadow-2xl p-6 md:p-8 font-sans scrollbar-thin scrollbar-thumb-stone-800 scrollbar-track-transparent"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-stone-400 hover:text-gold hover:bg-gold/10 rounded-full transition-colors"
          aria-label="Close documentation"
          id="close-doc-btn"
        >
          <X className="w-6 h-6" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-3 mb-8 border-b border-gold/10 pb-5">
          <div className="p-3 bg-gold/10 text-gold rounded-lg border border-gold/15">
            <BookOpen className="w-8 h-8" />
          </div>
          <div>
            <h2 className="text-xl font-serif italic font-bold text-gold">Guide d'Intégration de Composants</h2>
            <p className="text-stone-400 text-xs mt-1">Comment configurer Shadcn, Tailwind CSS et TypeScript sur votre projet</p>
          </div>
        </div>

        {/* Content Tabs / Sections */}
        <div className="space-y-8">
          {/* Section 0: Path Determination and UI Folder importance */}
          <section className="bg-gold/[0.02] border border-gold/10 rounded-lg p-5">
            <div className="flex items-center gap-2 mb-3 text-gold font-serif italic font-semibold text-lg">
              <FolderGit2 className="w-5 h-5 flex-shrink-0" />
              <h3>1. Importance du dossier <code className="bg-[#0A0A0B] px-2 py-0.5 rounded text-gold font-mono">/src/components/ui</code></h3>
            </div>
            <p className="text-stone-300 text-xs leading-relaxed mb-4">
              Dans l'architecture moderne préconisée par <strong>Shadcn UI</strong>, la distinction des chemins est cruciale pour préserver la modularité :
            </p>
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-4 text-[11px] text-stone-400">
              <li className="flex gap-2">
                <ChevronRight className="w-4 h-4 text-gold flex-shrink-0" />
                <span>
                  <strong className="text-stone-200">Standardisation CLI :</strong> Le CLI de shadcn s'appuie sur le fichier de configuration <code className="text-gold font-mono">components.json</code> pour injecter automatiquement des composants. Par défaut, il cible <code className="text-gold font-mono">@/components/ui</code>.
                </span>
              </li>
              <li className="flex gap-2">
                <ChevronRight className="w-4 h-4 text-gold flex-shrink-0" />
                <span>
                  <strong className="text-stone-200">Approche Atomique :</strong> Isoler les composants de base (boutons, inputs, carrousels comme <code className="text-gold font-mono">card-fan-carousel.tsx</code>) dans <code className="text-stone-200">/ui</code> les sépare distinctement des composants composites applicatifs de plus haut niveau.
                </span>
              </li>
            </ul>
          </section>

          {/* Section 1: Shadcn CLI Setup */}
          <section>
            <div className="flex items-center gap-2 mb-3 text-stone-200 font-serif font-bold text-base">
              <Terminal className="w-5 h-5 text-gold" />
              <h3>2. Initialisation Rapide via Shadcn CLI</h3>
            </div>
            <p className="text-stone-300 text-xs leading-relaxed mb-4">
              Pour migrer une arborescence brute ou démarrer une nouvelle base intégrant la structure requise, lancez l'outil d'initialisation interactive :
            </p>
            <div className="relative">
              <pre className="bg-[#0A0A0B] p-4 rounded text-xs font-mono text-stone-300 overflow-x-auto border border-gold/10">
                {`# Installez et configurez shadcn de manière interactive\nnpx shadcn@latest init`}
              </pre>
            </div>
            <p className="text-stone-400 text-[11px] mt-3 leading-relaxed">
              Le CLI créera un fichier <code className="text-gold font-mono">components.json</code> et configurera vos alias de chemins (par défaut <code className="text-gold font-mono">@/*</code> ciblant la racine ou <code className="text-gold font-mono">src</code>).
            </p>
          </section>

          {/* Section 2: Installing Tailwind CSS */}
          <section>
            <div className="flex items-center gap-2 mb-3 text-stone-200 font-serif font-bold text-base">
              <CheckCircle2 className="w-5 h-5 text-gold" />
              <h3>3. Configuration de Tailwind CSS (v4)</h3>
            </div>
            <p className="text-stone-300 text-xs leading-relaxed mb-3">
              Ce projet utilise la nouvelle architecture simplifiée <strong>Tailwind CSS v4</strong> avec l'intégration directe du plugin Vite. Voici les prérequis d'installation si vous partez de zéro :
            </p>
            <pre className="bg-[#0A0A0B] p-4 rounded text-xs font-mono text-stone-300 overflow-x-auto border border-gold/10">
                {`# Étape 1 : Installer Tailwind et son package Vite\nnpm install tailwindcss @tailwindcss/vite\n\n# Étape 2 : Configurer le plugin dans votre vite.config.ts\nimport tailwindcss from '@tailwindcss/vite';`}
            </pre>
            <p className="text-stone-400 text-[11px] mt-3 leading-relaxed">
              Puis, importez simplement Tailwind dans le fichier CSS principal (<code className="text-gold font-mono">index.css</code>) sans autre intermédiaire :
            </p>
            <pre className="bg-[#0A0A0B] p-3 rounded text-xs font-mono text-gold border border-gold/10 mt-2">
              @import "tailwindcss";
            </pre>
          </section>

          {/* Section 3: TypeScript Setup */}
          <section className="border-t border-gold/10 pt-6">
            <div className="flex items-center gap-2 mb-3 text-stone-200 font-serif font-bold text-base">
              <FolderGit2 className="w-5 h-5 text-gold" />
              <h3>4. Configuration TypeScript et Alias de Chemins</h3>
            </div>
            <p className="text-stone-300 text-xs leading-relaxed mb-3">
              Pour résoudre l'import de composants via l'alias de chemin standard de shadcn, ajustez votre fichier <code className="text-gold font-mono">tsconfig.json</code> pour mapper convenablement l'asterisque :
            </p>
            <pre className="bg-[#0A0A0B] p-4 rounded text-xs font-mono text-emerald-400 overflow-x-auto border border-gold/10">
{`{
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]   // Mappe l'alias @/components au dossier réel
    }
  }
}`}
            </pre>
          </section>
        </div>

        {/* Footer info banner */}
        <div className="mt-8 pt-5 border-t border-gold/10 text-center">
          <button 
            onClick={onClose}
            className="px-6 py-2.5 bg-gold hover:bg-gold/90 text-royal-dark font-mono tracking-widest text-xs font-bold uppercase rounded transition-all shadow-md shadow-gold/10"
            id="close-doc-panel-btn text-base"
          >
            Fermer le Guide d'Intégration
          </button>
        </div>
      </div>
    </div>
  );
}
