export const tienePermiso = (item, rol) => {
  if (!rol) return false;

  if (!item.roles) return true;

  return item.roles.includes(rol);
};

export const filtrarNavegacion = (grupos, rol) => {
  return grupos
    .map((grupo) => ({
      ...grupo,
      items: grupo.items
        .filter((item) => tienePermiso(item, rol))
        .map((item) => {
          if (!item.subItems) return item;

          return {
            ...item,
            subItems: item.subItems.filter((subItem) =>
              tienePermiso(subItem, rol),
            ),
          };
        })
        .filter(
          (item) =>
            !item.subItems || item.subItems.length > 0,
        ),
    }))
    .filter((grupo) => grupo.items.length > 0);
};

export const esRutaActiva = (
  pathname,
  href,
  end = false,
) => {
  if (!href) return false;

  if (end) return pathname === href;

  return (
    pathname === href ||
    pathname.startsWith(`${href}/`)
  );
};

export const esItemActivo = (item, pathname) => {
  if (item.subItems) {
    return item.subItems.some((subItem) =>
      esRutaActiva(
        pathname,
        subItem.href,
        subItem.end,
      ),
    );
  }

  return esRutaActiva(
    pathname,
    item.href,
    item.end,
  );
};