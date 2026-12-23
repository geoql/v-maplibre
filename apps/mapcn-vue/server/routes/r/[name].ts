import {
  createError,
  defineEventHandler,
  getRouterParam,
  type RequestEvent,
} from 'nuxt/server';

export default defineEventHandler((event: RequestEvent) => {
  const rawName = getRouterParam(event, 'name');
  const name = rawName?.replace(/\.json$/, '');

  if (!name) {
    throw createError({
      status: 400,
      message: 'Missing name parameter',
    });
  }

  if (name === 'registry') {
    return getRegistryIndex();
  }

  const item = getRegistryItem(name);

  if (!item) {
    throw createError({
      status: 404,
      message: `Registry item "${name}" not found`,
    });
  }

  return item;
});
