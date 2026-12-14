import { motion } from 'framer-motion';
import { Home, Syringe, Bug, Users } from 'lucide-react';
import { cn } from '../lib/utils';
import type { Tab } from '../hooks/useNavigation';

interface BottomNavProps {
  currentTab: Tab;
  onNavigate: (tab: Tab) => void;
}

const tabs: { id: Tab; label: string; icon: typeof Home }[] = [
  { id: 'home', label: 'Início', icon: Home },
  { id: 'vacinas', label: 'Vacinas', icon: Syringe },
  { id: 'sobre', label: 'Dengue', icon: Bug },
  { id: 'devs', label: 'Devs', icon: Users },
];

export default function BottomNav({ currentTab, onNavigate }: BottomNavProps) {
  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-50 bg-white/90 backdrop-blur-xl border-t border-slate-200/80 shadow-2xl pb-safe"
      aria-label="Navegação Principal"
    >
      <div className="mx-auto flex max-w-lg items-center justify-around px-3 py-2">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = currentTab === tab.id;

          return (
            <motion.button
              key={tab.id}
              type="button"
              onClick={() => onNavigate(tab.id)}
              whileTap={{ scale: 0.92 }}
              transition={{ type: 'spring', stiffness: 500, damping: 30 }}
              className={cn(
                'relative flex flex-1 flex-col items-center justify-center gap-1.5 rounded-2xl py-2 px-1 outline-none focus-visible:ring-2 focus-visible:ring-blue-500',
                active ? 'text-blue-600 font-extrabold' : 'text-slate-400 hover:text-slate-600 font-medium'
              )}
              aria-label={`Navegar para ${tab.label}`}
              aria-current={active ? 'page' : undefined}
            >
              {/* Pílula azul que desliza fisicamente entre as abas (layoutId compartilhado) */}
              {active && (
                <motion.span
                  layoutId="activeTabPill"
                  className="absolute inset-0 rounded-2xl border border-blue-400/20 bg-blue-500/10 shadow-xs"
                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                />
              )}

              <motion.span
                className="relative z-10 flex items-center justify-center"
                animate={{ scale: active ? 1.12 : 1, y: active ? -1 : 0 }}
                transition={{ type: 'spring', stiffness: 400, damping: 22 }}
              >
                <Icon
                  size={22}
                  className={cn('transition-colors duration-200', active ? 'text-blue-600' : 'text-slate-400')}
                />
              </motion.span>

              <span
                className={cn(
                  'relative z-10 text-[11px] leading-none tracking-tight transition-colors duration-200',
                  active ? 'text-blue-600 font-extrabold' : 'text-slate-500 font-semibold'
                )}
              >
                {tab.label}
              </span>
            </motion.button>
          );
        })}
      </div>
    </nav>
  );
}
