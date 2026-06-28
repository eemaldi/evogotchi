import type { ComponentType } from 'react';
import { PetView } from '../components/pet/PetView';
import { CameraViewStub } from '../components/camera/CameraViewStub';
import type { AppView } from './viewTypes';

const viewComponents: Record<AppView, ComponentType> = {
  pet: PetView,
  camera: CameraViewStub,
};

export interface ViewRouterProps {
  view: AppView;
}

export function ViewRouter({ view }: ViewRouterProps) {
  const Component = viewComponents[view];
  return <Component />;
}
