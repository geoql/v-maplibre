<script setup lang="ts">
  import type { NodeType } from '~/types/defense-comms';

  usePageGeo({
    title: 'Tactical Comms Network - mapcn-vue Examples',
    description:
      'Tactical communications network with HQ, relay, and field unit nodes connected by signal-strength links along the Arunachal Pradesh border.',
  });

  defineOgImage('SiteDoc', {
    title: 'Tactical Comms Network',
    description:
      'Communication nodes with signal-strength links and live degradation simulation.',
    category: 'Examples',
  });

  const {
    nodes,
    links,
    activeNodeTypes,
    stats,
    nodeTypes,
    codeExample,
    toggleNodeType,
    startSimulation,
    cleanup,
  } = useCommsNetwork();
  onMounted(() => {
    startSimulation();
  });

  onUnmounted(() => {
    cleanup();
  });

  function handleToggleType(type: NodeType): void {
    toggleNodeType(type);
  }
</script>

<template>
  <ComponentDemo
    title="Tactical Comms Network"
    description="Tactical communications network with HQ, relay, and field unit nodes connected by signal-strength links along the Arunachal Pradesh border region."
    :code="codeExample"
    full-width
    class="h-full"
  >
    <div class="relative size-full min-w-0 overflow-hidden">
      <ExamplesCommsMapContainer
        :nodes="nodes"
        :links="links"
        class="size-full"
      />

      <MapPanel title="Comms">
        <ExamplesCommsControlPanel
          :active-node-types="activeNodeTypes"
          :stats="stats"
          :node-types="nodeTypes"
          :links="links"
          @toggle-type="handleToggleType"
        />
      </MapPanel>
    </div>
  </ComponentDemo>
</template>
