import { Routes } from '@angular/router';
import { HomeComponent } from './pages/home/home.component';
import { ProjectComponent } from './pages/project/project.component';
import { ProgramsComponent } from './pages/programs/programs.component';
import { NewsComponent } from './shared/news/news.component';
import { VideosComponent } from './pages/videos/videos.component';
import { PhotosComponent } from './pages/photos/photos.component';
import { PartnersComponent } from './pages/partners/partners.component';
import { OrganigramaComponent } from './pages/organigrama/organigrama.component';
import { EstatutoComponent } from './pages/estatuto/estatuto.component';
import { TitularComponent } from './pages/titular/titular.component';
import { DirectivoComponent } from './pages/directivo/directivo.component';
import { HistoricoComponent } from './pages/historico/historico.component';
import { MazozoComponent } from './pages/mazozo/mazozo.component';
import { PublicacaoComponent } from './pages/publicacao/publicacao.component';
import { BoletimComponent } from './pages/boletim/boletim.component';
import { EventosComponent } from './pages/eventos/eventos.component';


export const routes: Routes = [

      { path: '', component: HomeComponent },
      { path: 'projectos', component: ProjectComponent },
      { path: 'programas', component: ProgramsComponent },
      { path: 'noticias', component: NewsComponent },
      { path: 'galeria-videos', component: VideosComponent },
      { path: 'galeria-fotos', component: PhotosComponent },
      { path: 'parceiros', component: PartnersComponent },
      { path: 'organigrama', component: OrganigramaComponent },
       { path: 'estatuto', component: EstatutoComponent },
        { path: 'titular', component: TitularComponent },
        { path: 'directivo', component: DirectivoComponent },
        { path: 'historico', component: HistoricoComponent },
        { path: 'mazozo', component: MazozoComponent },
        { path: 'publicacao', component: PublicacaoComponent },
         { path: 'boletim', component: BoletimComponent },
         { path: 'eventos', component: EventosComponent },

];


