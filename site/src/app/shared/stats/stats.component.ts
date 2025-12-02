import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-stats',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './stats.component.html',
  styleUrls: ['./stats.component.scss']
})
export class StatsComponent {
  ctaData = {
    title: 'Pronto para Fazer Parte da Transformação?',
    subtitle: 'Junte-se a milhares de agricultores que já estão a colher os frutos dos nossos programas',
    button: {
      text: 'Participar nos Programas',
      link: '/participar'
    },
    secondaryButton: {
      text: 'Contactar a Equipa',
      link: '/contactos'
    }
  };
}
