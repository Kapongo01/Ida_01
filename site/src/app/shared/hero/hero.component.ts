import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

interface Slide {
  id: number;
  imageUrl: string;
  title?: string;
  subtitle?: string;
  description?: string;
  buttonText?: string;
  buttonLink?: string;
}

@Component({
  selector: 'app-hero',
  standalone: true,
  imports: [CommonModule, RouterLink],  
  templateUrl: './hero.component.html',
  styleUrls: ['./hero.component.css'] 
})
export class HeroComponent implements OnInit, OnDestroy {

  // -----------------------------
  // DADOS DO HERO
  // -----------------------------
  heroData = {
    title: 'Instituto de Desenvolvimento Agrário',
    subtitle: 'Promovendo o Desenvolvimento Sustentável do Campo',
    description:
      'Trabalhamos para fortalecer a agricultura familiar, modernizar a produção rural e garantir soberania alimentar.',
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

  // -----------------------------
  // SLIDES
  // -----------------------------
  slides: Slide[] = [
    {
      id: 1,
      imageUrl: 'assets/img/bg-img/depoimento.jpg',
      title: 'Instituto de Desenvolvimento Agrário',
      subtitle: 'Promovendo o Desenvolvimento Sustentável do Campo',
      description:
        'Trabalhamos para fortalecer a agricultura familiar, modernizar a produção rural e garantir soberania alimentar.',
      buttonText: 'Conheça Nossos Programas',
      buttonLink: '/programas'
    },
    {
      id: 2,
      imageUrl: 'assets/img/bg-img/digital.jpg',
      title: 'Agricultura Familiar',
      subtitle: 'Fortalecendo Pequenos Produtores',
      description:
        'Programas de apoio técnico e financiamento para agricultores familiares em todo o país.',
      buttonText: 'Ver Programas',
      buttonLink: '/agricultura-familiar'
    },
    {
      id: 3,
      imageUrl: 'assets/img/bg-img/agriculture-formacao.jpg',
      title: 'Investimentos no Campo',
      subtitle: 'Modernização da Produção Rural',
      description:
        'Recursos e tecnologias para aumentar a produtividade de forma sustentável.',
      buttonText: 'Saiba Mais',
      buttonLink: '/investimentos'
    }
  ];

  currentSlide = 0;
  private intervalId: any;
  autoPlayInterval = 5000;

  // -----------------------------
  // CICLO DE VIDA
  // -----------------------------
  ngOnInit(): void {
    this.startAutoPlay();
  }

  ngOnDestroy(): void {
    this.stopAutoPlay();
  }

  // -----------------------------
  // CONTROLES
  // -----------------------------
  goToSlide(index: number): void {
    this.currentSlide = index;
    this.resetAutoPlay();
  }

  prevSlide(): void {
    this.currentSlide =
      this.currentSlide === 0 ? this.slides.length - 1 : this.currentSlide - 1;
    this.resetAutoPlay();
  }

  nextSlide(): void {
    this.currentSlide =
      this.currentSlide === this.slides.length - 1 ? 0 : this.currentSlide + 1;
    this.resetAutoPlay();
  }

  // -----------------------------
  // AUTOPLAY (corrigido)
  // -----------------------------
  private startAutoPlay(): void {
    this.intervalId = setInterval(() => {
      this.currentSlide =
        this.currentSlide === this.slides.length - 1 ? 0 : this.currentSlide + 1;
    }, this.autoPlayInterval);
  }

  private stopAutoPlay(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId);
    }
  }

  private resetAutoPlay(): void {
    this.stopAutoPlay();
    this.startAutoPlay();
  }

  onMouseEnter(): void {
    this.stopAutoPlay();
  }

  onMouseLeave(): void {
    this.startAutoPlay();
  }
}
