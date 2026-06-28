export type AppView = 'pet' | 'camera';

export interface ViewDescriptor {
  id: AppView;
  label: string;
}

export const APP_VIEWS: ViewDescriptor[] = [
  { id: 'pet', label: 'Pet' },
  { id: 'camera', label: 'Camera' },
];
