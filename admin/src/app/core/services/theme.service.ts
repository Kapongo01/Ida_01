import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export interface ThemeConfig {
  name: string;
  colors: {
    primary: string;
    primaryDark: string;
    primaryLight: string;
    secondary: string;
    secondaryLight: string;
    secondaryDark: string;
    dark: string;
    darkLight: string;
    light: string;
    gray: string;
    grayDark: string;
    success: string;
    warning: string;
    danger: string;
    white: string;
  };
}

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private currentTheme = new BehaviorSubject<string>('default');
  public currentTheme$ = this.currentTheme.asObservable();

  private themes: Record<string, ThemeConfig> = {
    default: {
      name: 'Padrão',
      colors: {
        primary: '#FF6A00',
        primaryDark: '#E55A00',
        primaryLight: '#FF8C33',
        secondary: '#0052CC',
        secondaryLight: '#4A86E8',
        secondaryDark: '#003D99',
        dark: '#2D2F48',
        darkLight: '#4A4D6D',
        light: '#F8F9FA',
        gray: '#E8E8E8',
        grayDark: '#777777',
        success: '#28A745',
        warning: '#FFC107',
        danger: '#DC3545',
        white: '#FFFFFF'
      }
    },
    dark: {
      name: 'Escuro',
      colors: {
        primary: '#BB86FC',
        primaryDark: '#9B6CFA',
        primaryLight: '#D0B8FF',
        secondary: '#03DAC6',
        secondaryLight: '#66FFF5',
        secondaryDark: '#00A896',
        dark: '#121212',
        darkLight: '#1E1E1E',
        light: '#2D2D2D',
        gray: '#404040',
        grayDark: '#999999',
        success: '#4CAF50',
        warning: '#FF9800',
        danger: '#CF6679',
        white: '#FFFFFF'
      }
    },
    blue: {
      name: 'Azul',
      colors: {
        primary: '#2196F3',
        primaryDark: '#1976D2',
        primaryLight: '#64B5F6',
        secondary: '#FF4081',
        secondaryLight: '#FF79B0',
        secondaryDark: '#F50057',
        dark: '#1A237E',
        darkLight: '#283593',
        light: '#E3F2FD',
        gray: '#E8EAF6',
        grayDark: '#5C6BC0',
        success: '#4CAF50',
        warning: '#FFC107',
        danger: '#F44336',
        white: '#FFFFFF'
      }
    }
  };

  constructor() {
    // Carregar tema salvo
    const savedTheme = localStorage.getItem('app-theme') || 'default';
    this.setTheme(savedTheme);
  }

  setTheme(themeName: string) {
    if (this.themes[themeName]) {
      this.currentTheme.next(themeName);
      this.applyTheme(themeName);
      localStorage.setItem('app-theme', themeName);
    }
  }

  getThemeConfig(themeName: string): ThemeConfig {
    return this.themes[themeName] || this.themes['default'];
  }

  getAvailableThemes(): string[] {
    return Object.keys(this.themes);
  }

  private applyTheme(themeName: string) {
    const theme = this.themes[themeName];
    const root = document.documentElement;

    Object.entries(theme.colors).forEach(([key, value]) => {
      root.style.setProperty(`--${key}`, value);
    });
  }
}
