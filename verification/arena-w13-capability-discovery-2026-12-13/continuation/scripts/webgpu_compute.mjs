import path from 'node:path';
import { pathToFileURL } from 'node:url';

const WORK = process.env.WORK || '/tmp/arena-w13-cont';
const pkg = path.join(WORK, 'npm/node_modules/webgpu/index.js');
const { create, globals } = await import(pathToFileURL(pkg).href);
const backend = process.env.W13_BACKEND || '';
const gpu = create(backend ? [`backend=${backend}`] : []);
Object.assign(globalThis, globals);
const B = globals.GPUBufferUsage;
const M = globals.GPUMapMode;
const adapter = await gpu.requestAdapter();
if (!adapter) { console.log(JSON.stringify({status:'BLOCKED',backend:backend||'default',stage:'requestAdapter',error:'null adapter'})); process.exit(0); }
const device = await adapter.requestDevice();
const code = `
@group(0) @binding(0) var<storage, read_write> data: array<u32>;
@compute @workgroup_size(1) fn main() { data[0] = data[0] + 3u; }
`;
const module = device.createShaderModule({code});
const pipeline = device.createComputePipeline({layout:'auto',compute:{module,entryPoint:'main'}});
const input = device.createBuffer({size:4,usage:B.STORAGE|B.COPY_SRC|B.COPY_DST});
device.queue.writeBuffer(input,0,new Uint32Array([2]));
const bindGroup = device.createBindGroup({layout:pipeline.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:input}}]});
const output = device.createBuffer({size:4,usage:B.COPY_DST|B.MAP_READ});
const encoder = device.createCommandEncoder();
const pass = encoder.beginComputePass();
pass.setPipeline(pipeline); pass.setBindGroup(0,bindGroup); pass.dispatchWorkgroups(1); pass.end();
encoder.copyBufferToBuffer(input,0,output,0,4);
device.queue.submit([encoder.finish()]);
await output.mapAsync(M.READ);
const result = new Uint32Array(output.getMappedRange())[0];
output.unmap(); device.destroy();
console.log(JSON.stringify({status:result===5?'VERIFIED_SESSION_SPECIFIC':'PARTIAL',backend:backend||'default',computeResult:result,expected:5}));
process.exit(0);
