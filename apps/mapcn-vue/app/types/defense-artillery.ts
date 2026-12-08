export type WeaponType = 'howitzer' | 'mortar' | 'mlrs';

export interface ArtilleryPosition {
  id: string;
  position: [number, number];
  weaponType: WeaponType;
  bearing: number;
  arcWidth: number;
  minRange: number;
  maxRange: number;
  label: string;
}

export interface RangeFanPolygon {
  positionId: string;
  polygon: [number, number][];
  color: [number, number, number, number];
}

export interface WeaponConfig {
  type: WeaponType;
  label: string;
  icon: string;
  minRange: number;
  maxRange: number;
  color: [number, number, number];
  defaultArcWidth: number;
}

export interface ArtilleryPositionDatum {
  lng: number;
  lat: number;
  positionId: string;
  color: [number, number, number];
  selected: boolean;
}

export interface ArtilleryLabelDatum {
  position: [number, number];
  text: string;
}

/** Props of `examples/artillery/MapContainer.vue`. */
export interface ArtilleryMapContainerProps {
  positions: ArtilleryPosition[];
  rangeFans: RangeFanPolygon[];
  selectedPositionId: string | null;
}

/** Events of `examples/artillery/MapContainer.vue`. */
export interface ArtilleryMapContainerEmits {
  mapClick: [position: [number, number]];
}

/** Props of `examples/artillery/Layers.vue`. */
export interface ArtilleryLayersProps {
  positions: ArtilleryPosition[];
  rangeFans: RangeFanPolygon[];
  selectedPositionId: string | null;
}

/** Props of `examples/artillery/ControlPanel.vue`. */
export interface ArtilleryControlPanelProps {
  positions: ArtilleryPosition[];
  selectedPositionId: string | null;
  activeWeaponType: WeaponType;
  weaponConfigs: WeaponConfig[];
}

/** Events of `examples/artillery/ControlPanel.vue`. */
export interface ArtilleryControlPanelEmits {
  selectPosition: [id: string | null];
  setWeaponType: [type: WeaponType];
  updateBearing: [bearing: number];
  removePosition: [id: string];
  clearAll: [];
}
/** Props of `examples/artillery/PositionList.vue`. */
export interface ArtilleryPositionListProps {
  positions: ArtilleryPosition[];
  selectedPositionId: string | null;
}

/** Events of `examples/artillery/PositionList.vue`. */
export interface ArtilleryPositionListEmits {
  selectPosition: [id: string];
  removePosition: [id: string];
}
