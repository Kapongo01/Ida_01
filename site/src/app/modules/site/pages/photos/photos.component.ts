import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

type PhotoCategory = 'all' | 'projects' | 'events' | 'training' | 'infrastructure' | 'community';

interface PhotoAlbum {
  id: number;
  title: string;
  description: string;
  category: PhotoCategory;
  coverImage: string;
  photoCount: number;
  date: string;
  featured: boolean;
  photos: string[];
}

interface Category {
  value: PhotoCategory;
  label: string;
  icon: string;
}

@Component({
  selector: 'app-photos',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './photos.component.html',
  styleUrls: ['./photos.component.scss']
})
export class PhotosComponent {
  pageData = {
    hero: {
      title: 'Galeria de Fotos',
      subtitle: 'Registos visuais do nosso trabalho e impacto nas comunidades rurais',
      backgroundImage: 'https://images.unsplash.com/photo-1542038784456-1ea8e935640e?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80'
    }
  };

  selectedCategory: PhotoCategory = 'all';
  selectedAlbum: PhotoAlbum | null = null;
  lightboxActive: boolean = false;
  currentPhotoIndex: number = 0;

  categories: Category[] = [
    { value: 'all', label: 'Todos os Álbuns', icon: '📸' },
    { value: 'projects', label: 'Projectos', icon: '🚜' },
    { value: 'events', label: 'Eventos', icon: '🎪' },
    { value: 'training', label: 'Formações', icon: '🎓' },
    { value: 'infrastructure', label: 'Infraestruturas', icon: '🏗️' },
    { value: 'community', label: 'Comunidades', icon: '👨‍👩‍👧‍👦' }
  ];

  albums: PhotoAlbum[] = [
    {
      id: 1,
      title: 'Inauguração do Centro de Formação Agrária',
      description: 'Cerimónia de inauguração do novo centro de formação em técnicas agrícolas modernas',
      category: 'infrastructure',
      coverImage: 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
      photoCount: 24,
      date: '2024-01-15',
      featured: true,
      photos: [
        'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1560493676-04071c5f467b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1586771107445-d3ca888129ff?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1585829365295-ab7cd400c167?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
      ]
    },
    {
      id: 2,
      title: 'Workshop de Agricultura Sustentável',
      description: 'Formação prática sobre técnicas de agricultura sustentável para pequenos produtores',
      category: 'training',
      coverImage: 'https://images.unsplash.com/photo-1581579438747-1dc8d17bbce4?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
      photoCount: 18,
      date: '2024-01-12',
      featured: true,
      photos: [
        'https://images.unsplash.com/photo-1581579438747-1dc8d17bbce4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1518837695005-2083093ee35b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
      ]
    },
    {
      id: 3,
      title: 'Projecto de Irrigação em Malanje',
      description: 'Implementação de sistema de irrigação em comunidades rurais da província de Malanje',
      category: 'projects',
      coverImage: 'https://images.unsplash.com/photo-1598301257982-0cf01499abb2?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
      photoCount: 32,
      date: '2024-01-10',
      featured: false,
      photos: [
        'https://images.unsplash.com/photo-1598301257982-0cf01499abb2?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
      ]
    },
    {
      id: 4,
      title: 'Feira Agrária Nacional 2024',
      description: 'Participação do IDA na maior feira agrária do país com stands e demonstrações',
      category: 'events',
      coverImage: 'https://images.unsplash.com/photo-1500595046743-cd271d694d30?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
      photoCount: 45,
      date: '2024-01-08',
      featured: false,
      photos: [
        'https://images.unsplash.com/photo-1500595046743-cd271d694d30?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
      ]
    },
    {
      id: 5,
      title: 'Visita às Comunidades Rurais do Huambo',
      description: 'Registo do trabalho desenvolvido com comunidades agrícolas tradicionais',
      category: 'community',
      coverImage: 'https://images.unsplash.com/photo-1447933601403-0c6688de566e?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
      photoCount: 28,
      date: '2024-01-05',
      featured: false,
      photos: [
        'https://images.unsplash.com/photo-1447933601403-0c6688de566e?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
      ]
    },
    {
      id: 6,
      title: 'Construção de Armazéns Comunitários',
      description: 'Desenvolvimento de infraestruturas de armazenamento para produtos agrícolas',
      category: 'infrastructure',
      coverImage: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
      photoCount: 22,
      date: '2024-01-03',
      featured: false,
      photos: [
        'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
      ]
    }
  ];

  get filteredAlbums() {
    if (this.selectedCategory === 'all') {
      return this.albums;
    }
    return this.albums.filter(album => album.category === this.selectedCategory);
  }

  getCategoryInfo(categoryValue: PhotoCategory): Category {
    return this.categories.find(cat => cat.value === categoryValue) || this.categories[0];
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-AO', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  }

  openAlbum(album: PhotoAlbum) {
    this.selectedAlbum = album;
  }

  closeAlbum() {
    this.selectedAlbum = null;
    this.lightboxActive = false;
  }

  openLightbox(photoIndex: number) {
    this.currentPhotoIndex = photoIndex;
    this.lightboxActive = true;
  }

  closeLightbox() {
    this.lightboxActive = false;
  }

  nextPhoto() {
    if (this.selectedAlbum && this.currentPhotoIndex < this.selectedAlbum.photos.length - 1) {
      this.currentPhotoIndex++;
    }
  }

  prevPhoto() {
    if (this.currentPhotoIndex > 0) {
      this.currentPhotoIndex--;
    }
  }

  downloadAlbum() {
    // Implementar download do álbum
    console.log('Download do álbum:', this.selectedAlbum?.title);
  }

  downloadPhoto() {
    // Implementar download da foto
    console.log('Download da foto:', this.currentPhotoIndex);
  }

  sharePhoto() {
    // Implementar partilha da foto
    console.log('Partilhar foto:', this.currentPhotoIndex);
  }
}
