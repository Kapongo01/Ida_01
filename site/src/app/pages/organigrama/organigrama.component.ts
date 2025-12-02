import { Component, OnInit, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-organigrama',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './organigrama.component.html',
  styleUrls: ['./organigrama.component.scss']
})
export class OrganigramaComponent implements OnInit, AfterViewInit {

  ngOnInit() {
    // Inicialização do componente
  }

  ngAfterViewInit() {
    this.setupOrganigramInteractions();
    this.setupViewControls();
  }

  setupOrganigramInteractions() {
    // Toggle sublevels
    const toggleButtons = document.querySelectorAll('.toggle-btn');
    toggleButtons.forEach(button => {
      button.addEventListener('click', (e) => {
        e.stopPropagation();
        const targetId = button.getAttribute('data-target');
        const target = document.getElementById(targetId!);
        if (target) {
          target.classList.toggle('active');
          button.classList.toggle('active');
        }
      });
    });

    // Zoom functionality
    const zoomInBtn = document.getElementById('zoomIn');
    const zoomOutBtn = document.getElementById('zoomOut');
    const resetBtn = document.getElementById('resetView');
    const organigramContainer = document.querySelector('.organigram-container');

    let scale = 1;

    zoomInBtn?.addEventListener('click', () => {
      if (scale < 1.5) {
        scale += 0.1;
        this.updateZoom(scale);
      }
    });

    zoomOutBtn?.addEventListener('click', () => {
      if (scale > 0.6) {
        scale -= 0.1;
        this.updateZoom(scale);
      }
    });

    resetBtn?.addEventListener('click', () => {
      scale = 1;
      this.updateZoom(scale);
    });
  }

  updateZoom(scale: number) {
    const organigramContainer = document.querySelector('.organigram-container');
    if (organigramContainer) {
      (organigramContainer as HTMLElement).style.transform = `scale(${scale})`;
    }
  }

  setupViewControls() {
    const viewButtons = document.querySelectorAll('.control-btn[data-view]');
    const views = document.querySelectorAll('.organigram-view');

    viewButtons.forEach(button => {
      button.addEventListener('click', () => {
        const viewType = button.getAttribute('data-view');

        // Update active button
        viewButtons.forEach(btn => btn.classList.remove('active'));
        button.classList.add('active');

        // Show selected view
        views.forEach(view => view.classList.remove('active'));
        const targetView = document.getElementById(`${viewType}View`);
        if (targetView) {
          targetView.classList.add('active');
        }
      });
    });
  }

  // Method to export organigram as image
  exportAsImage() {
    // Implementation for exporting the organigram as PNG
    console.log('Exporting organigram as image...');
  }

  // Method to print organigram
  printOrganigram() {
    window.print();
  }
}
