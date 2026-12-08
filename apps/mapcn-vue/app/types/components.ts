import type { ExampleCategory } from '~/types/examples';

/** Props of `ComponentDemo.vue`. */
export interface ComponentDemoProps {
  class?: string;
  fullWidth?: boolean;
  code?: string;
  title?: string;
  description?: string;
  registry?: string;
}

/** Props of `PackageManagerTabs.vue`. */
export interface PackageManagerTabsProps {
  registry: string;
}

/** Props of `MapInfoSheet.vue`. */
export interface MapInfoSheetProps {
  title?: string;
}

/** Props of `component-demo/DocsPanel.vue`. */
export interface ComponentDemoDocsPanelProps {
  title?: string;
  description?: string;
  registry?: string;
  code?: string;
  highlightedHtml: string;
}

/** A source entry rendered by `content/Sources.vue`. */
export interface SourceItem {
  name: string;
  url: string;
  type?: 'dataset' | 'paper' | 'standard' | 'tool';
}

/** Props of `content/Sources.vue`. */
export interface SourcesProps {
  sources: SourceItem[];
}

/** A trip datum of `TripsDemo.client.vue`. */
export interface TripsDemoTrip {
  path: [number, number][];
  timestamps: number[];
  vendor: number;
}

/** A trip datum used by the accessors of `TripsDemo.client.vue`. */
export interface TripsDemoTripData {
  path: [number, number][];
  timestamps: number[];
  vendor: number;
}

/** A city datum of `ActiveUsersDemo.client.vue`. */
export interface ActiveUsersDemoUserData {
  coordinates: [number, number];
  weight: number;
  city: string;
}

/** Props of `active-users-demo/Popup.vue`. */
export interface ActiveUsersDemoPopupProps {
  city: ActiveUsersDemoUserData;
}

/** A delivery route of `DeliveryDemo.client.vue`. */
export interface DeliveryDemoRoute {
  source: [number, number];
  target: [number, number];
  deliveries: number;
  startTime: number;
  endTime: number;
}

/** Props of `HomeFeatureCard.vue`. */
export interface HomeFeatureCardProps {
  icon: string;
  title: string;
  description: string;
}

/** Props of `AppSidebar.vue`. */
export interface AppSidebarProps {
  categories: ExampleCategory[];
}

/** Props of `app-sidebar/Category.vue`. */
export interface AppSidebarCategoryProps {
  category: ExampleCategory;
}

/** Events of `app-sidebar/Footer.vue`. */
export interface AppSidebarFooterEmits {
  toggleTheme: [];
}

/** Props of `MapPanel.vue`. */
export interface MapPanelProps {
  title?: string;
  defaultOpen?: boolean;
  panelWidth?: string;
}

/** Props of `map-panel/ToggleButton.vue`. */
export interface MapPanelToggleButtonProps {
  expanded: boolean;
}

/** Events of `map-panel/ToggleButton.vue`. */
export interface MapPanelToggleButtonEmits {
  toggle: [];
}

/** Props of `map-panel/SheetHeader.vue`. */
export interface MapPanelSheetHeaderProps {
  title?: string;
}

/** Events of `map-panel/SheetHeader.vue`. */
export interface MapPanelSheetHeaderEmits {
  close: [];
}

/** Props of `MapDemo.client.vue`. */
export interface MapDemoProps {
  center?: [number, number];
  zoom?: number;
  showScale?: boolean;
}
