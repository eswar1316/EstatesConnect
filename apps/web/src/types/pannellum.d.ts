declare module "pannellum" {
  export interface PannellumViewer {
    destroy(): void;
  }

  export interface PannellumConfig {
    type: "equirectangular" | "cubemap" | "multires";
    panorama: string;
    autoLoad?: boolean;
    showControls?: boolean;
    compass?: boolean;
  }

  export function viewer(
    container: HTMLElement | string,
    config: PannellumConfig,
  ): PannellumViewer;
}
