export type NodeType = 'hq' | 'relay' | 'field';
export type LinkStatus = 'strong' | 'degraded' | 'weak' | 'down';

export interface CommNode {
  id: string;
  type: NodeType;
  label: string;
  position: [number, number];
  range: number;
  color: [number, number, number];
}

export interface CommLink {
  id: string;
  source: string;
  target: string;
  status: LinkStatus;
  signalStrength: number;
}

export interface CommNodeTypeConfig {
  type: NodeType;
  label: string;
  icon: string;
  color: [number, number, number];
  defaultRange: number;
}

export interface CommNetworkStats {
  totalNodes: number;
  activeLinks: number;
  avgSignal: number;
  downLinks: number;
}

/** Props of `examples/comms/ControlPanel.vue`. */
export interface CommsControlPanelProps {
  activeNodeTypes: Set<NodeType>;
  stats: CommNetworkStats;
  nodeTypes: CommNodeTypeConfig[];
  links: CommLink[];
}

/** Events of `examples/comms/ControlPanel.vue`. */
export interface CommsControlPanelEmits {
  toggleType: [type: NodeType];
}

/** A comms link joined with the coordinates of its two endpoints. */
export interface CommsLinkWithCoords {
  link: CommLink;
  sourcePos: [number, number];
  targetPos: [number, number];
}

/** Props of `examples/comms/Layers.vue`. */
export interface CommsLayersProps {
  nodes: CommNode[];
  links: CommLink[];
}

/** Props of `examples/comms/MapContainer.vue`. */
export interface CommsMapContainerProps {
  nodes: CommNode[];
  links: CommLink[];
}

/** Props of `examples/comms/NodeTypeList.vue`. */
export interface CommsNodeTypeListProps {
  activeNodeTypes: Set<NodeType>;
  nodeTypes: CommNodeTypeConfig[];
}

/** Events of `examples/comms/NodeTypeList.vue`. */
export interface CommsNodeTypeListEmits {
  toggleType: [type: NodeType];
}

/** Props of `examples/comms/StatsGrid.vue`. */
export interface CommsStatsGridProps {
  stats: CommNetworkStats;
}

/** Props of `examples/comms/LinkHealth.vue`. */
export interface CommsLinkHealthProps {
  links: CommLink[];
}
