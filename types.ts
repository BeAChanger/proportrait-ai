import { CSSProperties } from 'react';

export interface SuitOption {
  id: string;
  name: string;
  image: string;
  prompt: string;
  imageStyle?: CSSProperties;
}

export interface BackgroundOption {
  id: string;
  name: string;
  image: string;
  colorClass: string; // Tailwind class for preview
  prompt: string;
}

export enum AppRoute {
  HOME = '/',
  UPLOAD = '/upload',
  EDITOR = '/editor',
  PROFILE = '/profile',
  LOGIN = '/login',
  HISTORY = '/history'
}

export interface AppState {
  originalImage: string | null;
  generatedImage: string | null;
}