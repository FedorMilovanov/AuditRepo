import path from 'node:path';
import { pathToFileURL } from 'node:url';

const WORK = process.env.WORK || '/tmp/arena-w13-cont';
const pkg = path.join(WORK, 'npm/node_modules/webgpu/index.js');
const { create, globals } = await import(pathToFileURL(pkg).href);
const gpu = create(['backend=vulkan']);
Object.assign(globalThis, globals);
const adapter = await gpu.requestAdapter();
const device = await adapter.requestDevice();
const code = `
@group(0) @binding(0) var out_tex: texture_storage_2d<rgba8unorm, write>;
@compute @workgroup_size(1) fn main() { textureStore(out_tex, vec2<i32>(0,0), vec4<f32>(0.25,0.5,0.75,1.0)); }
`;
const module = device.createShaderModule({code});
const pipeline = device.createComputePipeline({layout:'auto',compute:{module,entryPoint:'main'}});
const texture = device.createTexture({size:[1,1],format:'rgba8unorm',usage:globals.GPUTextureUsage.STORAGE_BINDING|globals.GPUTextureUsage.COPY_SRC});
const bindGroup = device.createBindGroup({layout:pipeline.getBindGroupLayout(0),entries:[{binding:0,resource:texture.createView()}]});
const output = device.createBuffer({size:256,usage:globals.GPUBufferUsage.COPY_DST|globals.GPUBufferUsage.MAP_READ});
const encoder = device.createCommandEncoder();
const pass = encoder.beginComputePass(); pass.setPipeline(pipeline); pass.setBindGroup(0,bindGroup); pass.dispatchWorkgroups(1); pass.end();
encoder.copyTextureToBuffer({texture},{buffer:output,bytesPerRow:256,rowsPerImage:1},[1,1,1]);
device.queue.submit([encoder.finish()]);
await output.mapAsync(globals.GPUMapMode.READ);
const bytes = Array.from(new Uint8Array(output.getMappedRange()).slice(0,4));
output.unmap(); device.destroy();
console.log(JSON.stringify({status:bytes.join(',')==='64,128,191,255'?'VERIFIED_SESSION_SPECIFIC':'PARTIAL',backend:'vulkan',textureReadback:bytes,expected:[64,128,191,255]}));
process.exit(0);
