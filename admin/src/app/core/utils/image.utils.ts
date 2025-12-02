export class ImageUtils {
  private static baseUrl = 'http://localhost:8000/storage/';

  static getAvatarUrl(path?: string): string {
    if (!path) {
      return '/assets/images/default-avatar.png';
    }

    if (path.startsWith('http')) {
      return path;
    }

    // Garante que não duplica "storage/"
    if (path.startsWith('avatars/')) {
      return `${this.baseUrl}${path}`;
    }

    return '/assets/images/default-avatar.png';
  }
}
