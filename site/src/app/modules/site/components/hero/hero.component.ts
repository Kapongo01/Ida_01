import { Component } from '@angular/core';


@Component({
  selector: 'app-hero',
  standalone: true,
  imports: [],  
  templateUrl: './hero.component.html',
  styleUrls: ['./hero.component.scss'] 
})
export class HeroComponent {
  // Componente simples sem lógica complexa
  // Apenas exibe o hero fixo
}