import { registerVoxelArtElement } from './VoxelArtElement';

export * from './index';

if (typeof customElements !== 'undefined') {
  registerVoxelArtElement('voxel-art');
}
