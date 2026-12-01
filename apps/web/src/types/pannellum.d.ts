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

export interface PannellumApi {
  viewer(container: HTMLElement | string, config: PannellumConfig): PannellumViewer;
}

declare global {
  interface Window {
    pannellum?: PannellumApi;
  }
}

declare module "pannellum" {
  export interface PannellumViewer {
    destroy(): void;
  }
}
