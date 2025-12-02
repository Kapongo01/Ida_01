import { Component, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';

interface Initiative {
  id: number;
  icon: string;
  title: string;
  description: string;
  features: string[];
  status: 'active' | 'completed' | 'planned';
}

@Component({
  selector: 'app-iniciativa',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './iniciativa.component.html',
  styleUrls: ['./iniciativa.component.scss']
})
export class IniciativaComponent {
  initiativesData = {
    title: 'Iniciativas Estruturantes',
    subtitle: 'O IDA implementa programas estratégicos para o desenvolvimento agrário em Angola, combinando conhecimento técnico, inovação e apoio direto aos agricultores familiares.',
    initiatives: [
      {
        id: 1,
        icon: '🌾',
        title: 'Extensão Rural',
        description: 'Apoio técnico direto às comunidades agrícolas com tecnologias adaptadas às regiões de Angola.',
        features: [
          'Assistência técnica personalizada',
          'Transferência de tecnologias adaptadas',
          'Acompanhamento contínuo nas comunidades',
          'Soluções para realidades locais'
        ],
        status: 'active'
      },
      {
        id: 2,
        icon: '🛡️',
        title: 'Segurança Alimentar',
        description: 'Programas de aumento da produção e diversificação agrícola para nutrição das famílias rurais.',
        features: [
          'Diversificação de culturas',
          'Programas de nutrição familiar',
          'Aumento da produtividade',
          'Estoque estratégico de alimentos'
        ],
        status: 'active'
      },
      {
        id: 3,
        icon: '🎓',
        title: 'Capacitação',
        description: 'Formação de técnicos e agricultores em técnicas modernas e sustentáveis de produção.',
        features: [
          'Formação de técnicos agrícolas',
          'Capacitação de agricultores familiares',
          'Workshops e treinamentos práticos',
          'Intercâmbio de conhecimentos'
        ],
        status: 'active'
      },
      {
        id: 4,
        icon: '🏗️',
        title: 'Infraestruturas Rurais',
        description: 'Desenvolvimento de acessos, irrigação e unidades de processamento agrícola.',
        features: [
          'Sistemas de irrigação modernos',
          'Estradas e acessos rurais',
          'Unidades de processamento',
          'Armazenamento e logística'
        ],
        status: 'active'
      }
    ],
    image: {
      url: 'https://images.unsplash.com/photo-1586771107445-d3ca888129ff?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2069&q=80',
      alt: 'Agricultores angolanos em atividade rural'
    },
    stats: [
      { number: '120+', label: 'Comunidades Atendidas' },
      { number: '2.500+', label: 'Agricultores Capacitados' },
      { number: '45', label: 'Projetos em Execução' },
      { number: '18', label: 'Províncias Cobertas' }
    ]
  };

  activeInitiative: number = 1;
  parallaxOffset = 0;

  @HostListener('window:scroll', [])
  onWindowScroll() {
    this.parallaxOffset = window.pageYOffset * 0.3;
  }

  setActiveInitiative(initiativeId: number) {
    this.activeInitiative = initiativeId;
  }

  getStatusBadge(status: string): string {
    const statusMap: { [key: string]: string } = {
      'active': 'Em Execução',
      'completed': 'Concluído',
      'planned': 'Planeado'
    };
    return statusMap[status] || status;
  }

  getStatusColor(status: string): string {
    const colorMap: { [key: string]: string } = {
      'active': 'green',
      'completed': 'blue',
      'planned': 'gray'
    };
    return colorMap[status] || 'gray';
  }
}
