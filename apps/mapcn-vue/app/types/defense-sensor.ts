export type SensorType = 'acoustic' | 'radar' | 'lora' | 'jammer';
export type SensorStatus = 'active' | 'inactive' | 'alert' | 'maintenance';
export type ThreatLevel = 'low' | 'medium' | 'high' | 'critical';

export interface Sensor {
  id: string;
  name: string;
  type: SensorType;
  status: SensorStatus;
  position: [number, number]; // [lng, lat]
  detectionRadius: number; // km
  color: [number, number, number, number]; // RGBA
}

export interface ThreatEvent {
  id: string;
  timestamp: number;
  position: [number, number];
  level: ThreatLevel;
  description: string;
  detectedBy: string[]; // sensor IDs
}

export interface CoverageZone {
  id: string;
  type: 'friendly' | 'adversary';
  polygon: [number, number][];
  label: string;
  color: [number, number, number, number];
}

export interface SensorNetworkStats {
  totalSensors: number;
  activeSensors: number;
  alertCount: number;
  coveragePercent: number;
}

export interface SensorTypeConfig {
  type: SensorType;
  label: string;
  icon: string;
  color: [number, number, number, number];
}

/** Props of `examples/sensor-network/ControlPanel.vue`. */
export interface SensorNetworkControlPanelProps {
  activeSensorTypes: Set<SensorType>;
  stats: SensorNetworkStats;
  sensorTypes: SensorTypeConfig[];
}

/** Events of `examples/sensor-network/ControlPanel.vue`. */
export interface SensorNetworkControlPanelEmits {
  toggleType: [type: SensorType];
}

/** Props of `examples/sensor-network/AlertPanel.vue`. */
export interface SensorNetworkAlertPanelProps {
  threats: ThreatEvent[];
}

/** Props of `examples/sensor-network/Layers.vue`. */
export interface SensorNetworkLayersProps {
  sensors: Sensor[];
  threats: ThreatEvent[];
  coverageZones: CoverageZone[];
  radiusMultiplier: number;
  pulseTime: number;
}

/** Events of `examples/sensor-network/Layers.vue`. */
export interface SensorNetworkLayersEmits {
  threatClick: [threat: ThreatEvent];
}

/** Props of `examples/sensor-network/MapContainer.vue`. */
export type SensorNetworkMapContainerProps = SensorNetworkLayersProps;

/** Props of `examples/sensor-network/TypeList.vue`. */
export interface SensorNetworkTypeListProps {
  activeSensorTypes: Set<SensorType>;
  sensorTypes: SensorTypeConfig[];
}

/** Events of `examples/sensor-network/TypeList.vue`. */
export interface SensorNetworkTypeListEmits {
  toggleType: [type: SensorType];
}

/** Props of `examples/sensor-network/StatusGrid.vue`. */
export interface SensorNetworkStatusGridProps {
  stats: SensorNetworkStats;
}
