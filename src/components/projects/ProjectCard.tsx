import { Briefcase, Building, Building2, Clapperboard, Globe, GraduationCap, HeartPulse, Network, Radio, Rocket, Sprout, Wheat, type LucideIcon } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { StatusBadge } from "@/components/ui/StatusBadge";
import type { ProjectStatus } from "@/data/projects";

export const flagshipIcons = { office: Building, university: GraduationCap, jana: Rocket, cities: Network, parasatty: Sprout, media: Radio } as const;

type Props = {
  href: string;
  name: string;
  text: string;
  status: ProjectStatus;
  accent: string;
  Icon: LucideIcon;
  open: string;
};

// Project card shared by the home ecosystem block, the projects index and the president page.
export function ProjectCard({ href, name, text, status, accent, Icon, open }: Props) {
  return (
    <Link href={href} className="card card-link flex h-full flex-col overflow-hidden">
      <span className="card-glow" aria-hidden />
      <span
        aria-hidden
        className="relative block h-36 overflow-hidden"
        style={{ background: `linear-gradient(135deg, color-mix(in srgb, ${accent} 78%, #0f1e45) 0%, #0f1e45 100%)` }}
      >
        <span className="absolute inset-0 opacity-30" style={{ backgroundImage: "radial-gradient(rgb(255 255 255 / 0.55) 1px, transparent 1.4px)", backgroundSize: "14px 14px" }} />
        <Icon className="absolute -bottom-5 end-3 text-white/25" size={116} strokeWidth={1.2} />
      </span>
      <span className="absolute start-4 top-4">
        <StatusBadge status={status} />
      </span>
      <span className="flex flex-1 flex-col gap-3 p-6">
        <span className="h4">{name}</span>
        <span className="text-base text-muted">{text}</span>
        <span className="mt-auto pt-3 font-heading text-sm font-semibold text-link">{open} →</span>
      </span>
    </Link>
  );
}

export const groupIcons = { business: Briefcase, cities: Building2, education: GraduationCap, culture: Clapperboard, health: HeartPulse, agro: Wheat, international: Globe } as const;
