import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Code2,
  Globe,
  Linkedin,
  Github,
  ExternalLink,
  Sparkles,
  Award,
  CheckCircle2,
  ShieldCheck,
  UserCheck,
  Server,
  Layout,
  Lock,
} from 'lucide-react';
import Header from '../components/Header';
import {
  FadeInUp,
  Float,
  ScaleOnHover,
  StaggerContainer,
  StaggerItem,
} from '../components/MotionPrimitives';
import { hoverTapProps } from '../components/motionPresets';

interface DevsProps {
  onBack: () => void;
}

const soloDev = {
  fullName: 'Victor Gonçalves Volpi',
  role: 'Desenvolvedor Full Stack & Criador do Projeto',
  nickname: '@VictorVolpi',
  avatarUrl: '/perfil.webp',
  website: 'https://www.volpidev.com.br/',
  linkedin: 'https://www.linkedin.com/in/victor-volpi/',
  github: 'https://github.com/victorvolpi',
  aboutMe:
    'Desenvolvedor apaixonado por tecnologia, inovação e pela criação de soluções digitais que realmente geram resultados. Desenvolvo sites, sistemas web e aplicações personalizadas, unindo design moderno, performance, segurança e uma excelente experiência para o usuário.',
  securityFocus:
    'Além do desenvolvimento, tenho grande interesse em Segurança da Informação, aplicando boas práticas para construir aplicações mais seguras, confiáveis e eficientes.',
  expertise: [
    {
      title: 'Desenvolvimento Web & Mobile',
      desc: 'Sistemas escaláveis, responsivos e otimizados para alta performance e SEO.',
      icon: Layout,
      color: 'bg-blue-50 text-blue-600 border-blue-200',
    },
    {
      title: 'Segurança da Informação',
      desc: 'Aplicação de boas práticas e arquitetura segura na concepção de software.',
      icon: Lock,
      color: 'bg-indigo-50 text-indigo-600 border-indigo-200',
    },
    {
      title: 'Arquitetura & Banco de Dados',
      desc: 'Desenvolvimento de APIs robustas e gerenciamento de bancos relacionais.',
      icon: Server,
      color: 'bg-emerald-50 text-emerald-600 border-emerald-200',
    },
  ],
  skills: [
    'React',
    'Next.js',
    'TypeScript',
    'Node.js',
    'PostgreSQL',
    'Tailwind CSS',
    'Vite',
    'Geolocalização (GIS)',
    'Segurança da Informação',
    'Otimização SEO',
    'UI/UX Design',
  ],
};

const initials = soloDev.fullName
  .split(' ')
  .filter((_, i, arr) => i === 0 || i === arr.length - 1)
  .map((part) => part[0])
  .join('');

export default function Devs({ onBack }: DevsProps) {
  const [avatarFailed, setAvatarFailed] = useState(false);

  return (
    <div className="min-h-screen bg-slate-100 text-slate-800 pb-28">
      <Header title="Desenvolvimento & Autoria" onBack={onBack} />

      {/* Banner Principal */}
      <div className="relative bg-gradient-to-br from-blue-950 via-indigo-900 to-slate-900 text-white px-5 pt-8 pb-20 shadow-xl overflow-hidden">
        <Float y={8} duration={7} className="absolute right-4 top-4 opacity-10 pointer-events-none" aria-hidden>
          <Code2 size={180} strokeWidth={1} />
        </Float>

        <FadeInUp distance={14} className="mx-auto max-w-2xl text-center space-y-3 relative z-10">
          <div className="inline-flex items-center gap-1.5 bg-blue-500/20 text-blue-200 px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-wider border border-blue-400/30 shadow-xs">
            <Sparkles size={14} className="text-amber-400" />
            <span>Desenvolvimento Solo • VOLPI Saúde</span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-black tracking-tight">Sobre o Desenvolvedor</h1>

          <p className="text-xs sm:text-sm text-blue-100 leading-relaxed font-medium max-w-lg mx-auto">
            Plataforma criada e arquitetada autonomamente para promover acesso rápido e geolocalizado à saúde pública.
          </p>
        </FadeInUp>
      </div>

      <main className="mx-auto max-w-2xl px-4 sm:px-6 -mt-10 space-y-6 relative z-20">
        {/* CARD PRINCIPAL DE PERFIL */}
        <FadeInUp distance={20}>
          <ScaleOnHover scale={1.01} lift={-4}>
            <div className="overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-xl">
              {/* Capa */}
              <div className="h-32 bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-800 relative">
                <div className="absolute inset-0 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px] opacity-10" />
              </div>

              <div className="px-6 pb-6 pt-0 relative space-y-6">
                {/* Foto + Tag */}
                <div className="flex items-end justify-between -mt-16 mb-2">
                  <motion.div
                    className="relative"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ type: 'spring', stiffness: 260, damping: 18, delay: 0.2 }}
                  >
                    {avatarFailed ? (
                      // Fallback visível se a foto não carregar (antes a imagem só sumia)
                      <div
                        role="img"
                        aria-label={soloDev.fullName}
                        className="flex h-28 w-28 items-center justify-center rounded-3xl border-4 border-white bg-gradient-to-br from-blue-600 to-indigo-700 text-3xl font-black text-white shadow-2xl"
                      >
                        {initials}
                      </div>
                    ) : (
                      <img
                        src={soloDev.avatarUrl}
                        alt={soloDev.fullName}
                        onError={() => setAvatarFailed(true)}
                        className="h-28 w-28 rounded-3xl object-cover border-4 border-white shadow-2xl bg-slate-200"
                      />
                    )}
                    <div className="absolute -bottom-1 -right-1 bg-blue-600 text-white p-1.5 rounded-xl border-2 border-white shadow-md">
                      <CheckCircle2 size={16} />
                    </div>
                  </motion.div>

                  <span className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-700 text-xs font-black px-3.5 py-2 rounded-2xl border border-emerald-200 shadow-2xs">
                    <UserCheck size={16} />
                    <span>Autor & Desenvolvedor</span>
                  </span>
                </div>

                {/* Nome e cargo */}
                <div className="space-y-1">
                  <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">{soloDev.fullName}</h2>
                  <p className="text-xs sm:text-sm font-black text-blue-600">{soloDev.role}</p>
                  <p className="text-xs font-bold text-slate-400">{soloDev.nickname}</p>
                </div>

                {/* Apresentação */}
                <div className="space-y-3 bg-slate-50/80 p-5 rounded-2xl border border-slate-200/80 text-xs sm:text-sm text-slate-700 font-medium leading-relaxed">
                  <p>{soloDev.aboutMe}</p>
                  <p className="pt-2 border-t border-slate-200/60 text-slate-800 font-semibold flex items-start gap-2">
                    <ShieldCheck size={18} className="text-blue-600 shrink-0 mt-0.5" />
                    <span>{soloDev.securityFocus}</span>
                  </p>
                </div>

                {/* Pilares de atuação: entrada em cascata + elevação */}
                <div className="space-y-2.5">
                  <span className="text-[11px] font-black uppercase tracking-wider text-slate-400">
                    Pilares de Atuação:
                  </span>
                  <StaggerContainer inView stagger={0.12} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {soloDev.expertise.map((item) => {
                      const Icon = item.icon;
                      return (
                        <StaggerItem key={item.title} className="h-full">
                          <ScaleOnHover
                            scale={1.05}
                            lift={-6}
                            className="h-full p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2 hover:bg-white hover:shadow-lg transition-colors"
                          >
                            <div className={`flex h-10 w-10 items-center justify-center rounded-xl border ${item.color}`}>
                              <Icon size={20} />
                            </div>
                            <h3 className="text-xs font-extrabold text-slate-900 leading-tight">{item.title}</h3>
                            <p className="text-[11px] text-slate-500 font-medium leading-normal">{item.desc}</p>
                          </ScaleOnHover>
                        </StaggerItem>
                      );
                    })}
                  </StaggerContainer>
                </div>

                {/* Stack */}
                <div className="space-y-2.5">
                  <span className="text-[11px] font-black uppercase tracking-wider text-slate-400">
                    Tecnologias & Ferramentas:
                  </span>
                  <StaggerContainer inView stagger={0.04} className="flex flex-wrap gap-2">
                    {soloDev.skills.map((skill) => (
                      <StaggerItem
                        key={skill}
                        whileHover={{ scale: 1.08, y: -2 }}
                        className="text-xs font-extrabold bg-blue-50 text-blue-700 border border-blue-200/80 px-3.5 py-1.5 rounded-xl shadow-2xs cursor-default"
                      >
                        {skill}
                      </StaggerItem>
                    ))}
                  </StaggerContainer>
                </div>

                {/* Contato */}
                <div className="pt-3 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <motion.a
                    href={soloDev.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    {...hoverTapProps}
                    className="flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-extrabold py-3.5 px-4 rounded-2xl transition-colors shadow-md"
                  >
                    <Globe size={16} />
                    <span>Portfólio</span>
                    <ExternalLink size={12} className="opacity-60" />
                  </motion.a>

                  <motion.a
                    href={soloDev.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    {...hoverTapProps}
                    className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-extrabold py-3.5 px-4 rounded-2xl transition-colors shadow-md shadow-blue-600/20"
                  >
                    <Linkedin size={16} />
                    <span>LinkedIn</span>
                    <ExternalLink size={12} className="opacity-60" />
                  </motion.a>

                  <motion.a
                    href={soloDev.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    {...hoverTapProps}
                    className="flex items-center justify-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-extrabold py-3.5 px-4 rounded-2xl border border-slate-200 transition-colors"
                  >
                    <Github size={16} />
                    <span>GitHub</span>
                    <ExternalLink size={12} className="opacity-60" />
                  </motion.a>
                </div>
              </div>
            </div>
          </ScaleOnHover>
        </FadeInUp>

        {/* Créditos */}
        <FadeInUp distance={20}>
          <ScaleOnHover scale={1.02} lift={-3}>
            <div className="rounded-3xl border border-slate-200/90 bg-white p-5 shadow-md flex items-center gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 border border-amber-200">
                <Award size={24} />
              </div>
              <div className="space-y-0.5">
                <h3 className="text-xs font-black uppercase text-slate-400">VOLPI Saúde • Versão 2026</h3>
                <p className="text-xs sm:text-sm font-extrabold text-slate-800">
                  Projeto concebido, projetado e codificado por Victor Gonçalves Volpi.
                </p>
              </div>
            </div>
          </ScaleOnHover>
        </FadeInUp>
      </main>
    </div>
  );
}
