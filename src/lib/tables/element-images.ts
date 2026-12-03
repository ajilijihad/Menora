import type { FloorElementType, TableShape } from "@/lib/tables/schema";

/** PNG assets live in `public/tables-images/`. */
export const TABLE_ELEMENT_IMAGE_DIR = "/tables-images";

export function floorElementImageSrc(type: FloorElementType): string {
  return `${TABLE_ELEMENT_IMAGE_DIR}/${type}.png`;
}

export function tableShapeImageSrc(shape: TableShape): string {
  return `${TABLE_ELEMENT_IMAGE_DIR}/table_${shape}.png`;
}

/**
 * - tile: flooring / area textures repeat
 * - cover: stretch to fill (walls, dividers, strips)
 * - contain: keep aspect (furniture, plants, lights, tables)
 */
export function floorElementImageMode(type: FloorElementType): "tile" | "cover" | "contain" {
  if (type.startsWith("floor_") || type === "area") return "tile";
  if (type === "wall" || type === "divider" || type === "light_strip") return "cover";
  return "contain";
}
