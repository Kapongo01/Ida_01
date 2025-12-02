import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-hero',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './hero.component.html',
  styleUrls: ['./hero.component.scss']
})
export class HeroComponent {
  heroData = {
    title: 'Instituto de Desenvolvimento Agrário',
    subtitle: 'Promovendo o Desenvolvimento Sustentável do Campo',
    description: 'Trabalhamos para fortalecer a agricultura familiar, modernizar a produção rural e garantir soberania alimentar.',
    primaryButton: {
      text: 'Conheça Nossos Programas',
      link: '/programas'
    },
    secondaryButton: {
      text: 'Fale Conosco',
      link: '/contato'
    },
    stats: [
      { number: '50K+', label: 'Famílias Atendidas' },
      { number: '100+', label: 'Municípios' },
      { number: 'R$ 2Bi', label: 'Investimentos' }
    ]
  };
}
