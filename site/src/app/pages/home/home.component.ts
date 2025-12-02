import { Component } from '@angular/core';
import { HeroComponent } from '../../shared/hero/hero.component';
import { FeaturedComponent } from '../../shared/featured/featured.component';
import { ProjectosComponent } from '../../shared/projectos/projectos.component';
import { NewsComponent } from '../../shared/news/news.component';
import { StatsComponent } from '../../shared/stats/stats.component';
import { MissionComponent } from '../../components/mission/mission.component';
import { IniciativaComponent } from '../../components/iniciativa/iniciativa.component';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [HeroComponent, FeaturedComponent, MissionComponent, IniciativaComponent, ProjectosComponent, NewsComponent, StatsComponent],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css'
})
export class HomeComponent {

}
