/** The tile that `renderSubLayers` receives from the tile layer. */
export interface TileProps {
  tile: {
    boundingBox: [[number, number], [number, number]];
  };
  data: string;
}
