import { prefetchPlants } from '../data/plantsLoader.ts';

let wizardPrefetched = false;
let dashboardPrefetched = false;
let bookPrefetched = false;
let settingsPrefetched = false;

export function prefetchWizard(): void {
  prefetchPlants();
  if (wizardPrefetched) return;
  wizardPrefetched = true;
  void import('../ui/screens/WizardScreen.tsx');
}

export function prefetchDashboard(): void {
  prefetchPlants();
  if (dashboardPrefetched) return;
  dashboardPrefetched = true;
  void import('../ui/screens/DashboardScreen.tsx');
  void import('../ui/components/PrintReport.tsx');
}

export function prefetchBook(): void {
  if (bookPrefetched) return;
  bookPrefetched = true;
  void import('../ui/screens/BookScreen.tsx');
}

export function prefetchSettings(): void {
  if (settingsPrefetched) return;
  settingsPrefetched = true;
  void import('../ui/components/SettingsModal.tsx');
}
