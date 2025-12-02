// file-manager.service.ts - ATUALIZADO PARA SALVAR FISICAMENTE
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class FileManagerService {
  
  private avatarsPath = 'assets/avatars/';

  /**
   * Salvar arquivo LOCALMENTE de verdade
   */
  saveAvatar(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const fileName = this.generateFileName(file);
      
      const reader = new FileReader();
      reader.onload = () => {
        try {
          // ✅ SALVAR NO localStorage (solução prática)
          this.saveToLocalStorage(fileName, reader.result as string);
          console.log('💾 Avatar salvo no localStorage:', fileName);
          resolve(fileName);
        } catch (error) {
          reject(error);
        }
      };
      reader.onerror = () => reject('Erro ao ler arquivo');
      reader.readAsDataURL(file);
    });
  }

  /**
   * ✅ SALVAR NO localStorage
   */
  private saveToLocalStorage(fileName: string, dataUrl: string): void {
    const avatars = this.getAvatarsFromStorage();
    avatars[fileName] = dataUrl;
    localStorage.setItem('user_avatars', JSON.stringify(avatars));
  }

  /**
   * ✅ CARREGAR DO localStorage
   */
  private getAvatarsFromStorage(): Record<string, string> {
    try {
      return JSON.parse(localStorage.getItem('user_avatars') || '{}');
    } catch {
      return {};
    }
  }

  /**
   * Obter URL do avatar - AGORA FUNCIONA!
   */
  getAvatarUrl(fileName: string): string {
    if (!fileName) {
      return '/assets/images/default-avatar.png';
    }

  
    // ✅ PRIMEIRO: Tentar carregar do localStorage
    const avatars = this.getAvatarsFromStorage();
    if (avatars[fileName]) {
      console.log('🖼️ Avatar carregado do localStorage:', fileName);
      return avatars[fileName];
    }

    // ✅ SEGUNDO: Tentar carregar da pasta assets (apenas para avatares padrão)
    if (fileName.includes('default')) {
      return `/assets/avatars/${fileName}`;
    }

    // ✅ FALLBACK: Avatar padrão
    console.log('🚫 Avatar não encontrado, usando padrão:', fileName);
    return '/assets/images/default-avatar.png';
  }

  /**
   * Gerar nome único
   */
  private generateFileName(file: File): string {
    const timestamp = new Date().getTime();
    const random = Math.random().toString(36).substring(2, 8);
    const extension = file.name.split('.').pop();
    return `avatar_${timestamp}_${random}.${extension}`;
  }
}