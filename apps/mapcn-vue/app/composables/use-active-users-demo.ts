import type { PickingInfo } from '@deck.gl/core';
import type { ActiveUsersDemoUserData } from '~/types/components';

// Major cities with good global distribution
const USERS_DATA: ActiveUsersDemoUserData[] = [
  { coordinates: [-74.006, 40.7128], weight: 847, city: 'New York' },
  { coordinates: [-0.1276, 51.5074], weight: 623, city: 'London' },
  { coordinates: [139.6917, 35.6895], weight: 512, city: 'Tokyo' },
  { coordinates: [-122.4194, 37.7749], weight: 198, city: 'San Francisco' },
  { coordinates: [151.2093, -33.8688], weight: 89, city: 'Sydney' },
  { coordinates: [-46.6333, -23.5505], weight: 178, city: 'Sao Paulo' },
  { coordinates: [72.8777, 19.076], weight: 290, city: 'Mumbai' },
  { coordinates: [126.978, 37.5665], weight: 210, city: 'Seoul' },
  { coordinates: [18.4241, -33.9249], weight: 45, city: 'Cape Town' },
  { coordinates: [103.8198, 1.3521], weight: 78, city: 'Singapore' },
];

const FILL_COLOR: [number, number, number] = [64, 168, 247];
const PULSE_COLOR: [number, number, number, number] = [64, 168, 247, 90];
const MIN_RADIUS = 4;
const MAX_RADIUS = 12;
const MIN_WEIGHT = 45;
const MAX_WEIGHT = 847;

/**
 * Map style, pulsing animation, hover state and deck.gl accessors of
 * `ActiveUsersDemo.client.vue`.
 */
export function useActiveUsersDemo() {
  const { mapStyle } = useMapStyle();
  const { isHeadlessScanner } = useIsHeadlessScanner();

  const mapOptions = computed(() => ({
    container: 'active-users-map',
    style: mapStyle.value,
    center: [0, 20] as [number, number],
    zoom: 1.2,
  }));

  // Animation state for pulsing effect
  const pulseScale = ref(1);
  let animationFrame: number | null = null;
  let startTime: number | null = null;

  const animate = (timestamp: number) => {
    if (!startTime) startTime = timestamp;
    const elapsed = timestamp - startTime;

    const cycle = (elapsed % 2000) / 2000;
    const pulse = Math.sin(cycle * Math.PI * 2) * 0.4 + 1.4;
    pulseScale.value = pulse;

    animationFrame = requestAnimationFrame(animate);
  };

  onMounted(() => {
    animationFrame = requestAnimationFrame(animate);
  });

  onBeforeUnmount(() => {
    if (animationFrame) {
      cancelAnimationFrame(animationFrame);
    }
  });

  // Hover state for popup
  const hoveredCity = ref<ActiveUsersDemoUserData | null>(null);

  const handleHover = (info: PickingInfo) => {
    if (info.object) {
      hoveredCity.value = info.object as ActiveUsersDemoUserData;
    } else {
      hoveredCity.value = null;
    }
  };

  // Accessors
  const getPosition = (d: unknown) =>
    (d as ActiveUsersDemoUserData).coordinates;

  // Scale radius based on weight (user count): 4px min, 12px max
  const getRadius = (d: unknown) => {
    const weight = (d as ActiveUsersDemoUserData).weight;
    const normalized = (weight - MIN_WEIGHT) / (MAX_WEIGHT - MIN_WEIGHT);
    return MIN_RADIUS + normalized * (MAX_RADIUS - MIN_RADIUS);
  };

  // Tech Utility primary accent: oklch(0.70 0.16 254) ≈ rgb(64, 168, 247)
  // Weight ↑ → alpha ↑ for subtle data emphasis without color drift
  const getFillColor = (d: unknown): [number, number, number, number] => {
    const weight = (d as ActiveUsersDemoUserData).weight;
    const alpha = Math.min(220, 140 + (weight / MAX_WEIGHT) * 80);
    return [...FILL_COLOR, alpha];
  };

  const getPulseColor = (): [number, number, number, number] => PULSE_COLOR;

  return {
    isHeadlessScanner,
    mapStyle,
    mapOptions,
    usersData: USERS_DATA,
    pulseScale,
    hoveredCity,
    handleHover,
    getPosition,
    getRadius,
    getFillColor,
    getPulseColor,
  };
}
