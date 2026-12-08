<template>
  <div class="space-y-2 border-t border-border p-4">
    <div
      class="flex items-center gap-3 rounded-lg border border-border bg-card p-2.5"
    >
      <div
        class="flex size-7 items-center justify-center rounded-full bg-success/10"
      >
        <Icon name="lucide:store" class="size-3.5 text-success" />
      </div>
      <div class="flex-1">
        <div class="text-sm font-medium">Store</div>
        <div class="text-xs text-muted-foreground">Pickup location</div>
      </div>
      <Icon name="lucide:check-circle-2" class="size-4 text-success" />
    </div>

    <div class="ml-4 h-4 border-l-2 border-dashed border-border"></div>

    <div
      class="flex items-center gap-3 rounded-lg border border-border bg-card p-2.5"
    >
      <div
        class="flex size-7 items-center justify-center rounded-full bg-primary/10"
      >
        <Icon name="lucide:home" class="size-3.5 text-primary" />
      </div>
      <div class="flex-1">
        <div class="text-sm font-medium">Home</div>
        <div class="text-xs text-muted-foreground">Delivery address</div>
      </div>
      <Icon name="lucide:clock" class="size-4 text-muted-foreground" />
    </div>
  </div>
</template>
