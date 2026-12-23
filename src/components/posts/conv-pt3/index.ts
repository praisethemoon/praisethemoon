import Channels from './Channels';
import FlattenVolumeKernel from './FlattenVolumeKernel';
import Im2colVolume from './Im2colVolume';
import VolumeConvolution from './VolumeConvolution';
import VolumeDotProduct from './VolumeDotProduct';
// The post recalls one figure of Part II as it was, so it is taken from there.
import DotProduct from '../conv-pt2/DotProduct';

// Components of the post posts/conv-pt3.mdx.
const components = { Channels, DotProduct, FlattenVolumeKernel, Im2colVolume, VolumeConvolution, VolumeDotProduct };

export default components;
