#!/usr/bin/env node
/* W14: software Vulkan WebGPU smoke with an approved-host SwiftShader ICD.

Run with W14_LIBDIR and VK_ICD_FILENAMES / VK_DRIVER_FILES set by run_all.sh.
This is Node Dawn, not a browser navigator.gpu implementation and not hardware
GPU access. Both an npm Chromium tarball and a PyPI SwiftShader wheel are
accepted as alternative sources for the ICD.
*/
import { createRequire } from 'node:module';
import path from 'node:path';
import { writeFileSync } from 'node:fs';

const WORK = process.env.WORK || '/tmp/arena-w14-clean';
const NODE_PREFIX = process.env.NODE_PREFIX || path.join(WORK, 'npm');
const SOURCE = process.env.W14_SWIFTSHADER_SOURCE || 'sparticuz-chromium';
const OUT = process.env.OUT || path.join(WORK, `results/swiftshader-${SOURCE}.json`);
const requireFromPrefix = createRequire(path.join(NODE_PREFIX, 'noop.js'));
const { create, globals } = requireFromPrefix('webgpu');
Object.assign(globalThis, globals);
const B = globals.GPUBufferUsage;
const M = globals.GPUMapMode;
const T = globals.GPUTextureUsage;

const receipt = {
  schemaVersion: '2026-12-13-w14-swiftshader-webgpu-1',
  source: SOURCE,
  libDir: process.env.W14_LIBDIR || null,
  icd: process.env.VK_ICD_FILENAMES || null,
  node: process.version,
  package: 'webgpu@0.6.2',
  backend: 'vulkan',
};

try {
  const gpu = create(['backend=vulkan']);
  const adapter = await gpu.requestAdapter();
  if (!adapter) throw new Error('requestAdapter returned null');
  const info = adapter.info || {};
  receipt.adapter = {
    vendor: info.vendor,
    architecture: info.architecture,
    device: info.device,
    description: info.description,
  };
  const device = await adapter.requestDevice();

  const computeCode = `
@group(0) @binding(0) var<storage, read_write> data: array<u32>;
@compute @workgroup_size(1) fn main() { data[0] = data[0] + 3u; }
`;
  const computeModule = device.createShaderModule({ code: computeCode });
  const computePipeline = device.createComputePipeline({ layout: 'auto', compute: { module: computeModule, entryPoint: 'main' } });
  const input = device.createBuffer({ size: 4, usage: B.STORAGE | B.COPY_SRC | B.COPY_DST });
  device.queue.writeBuffer(input, 0, new Uint32Array([2]));
  const bindGroup = device.createBindGroup({ layout: computePipeline.getBindGroupLayout(0), entries: [{ binding: 0, resource: { buffer: input } }] });
  const output = device.createBuffer({ size: 4, usage: B.COPY_DST | B.MAP_READ });
  const encoder = device.createCommandEncoder();
  const pass = encoder.beginComputePass();
  pass.setPipeline(computePipeline);
  pass.setBindGroup(0, bindGroup);
  pass.dispatchWorkgroups(1);
  pass.end();
  encoder.copyBufferToBuffer(input, 0, output, 0, 4);
  device.queue.submit([encoder.finish()]);
  await output.mapAsync(M.READ);
  receipt.computeResult = new Uint32Array(output.getMappedRange())[0];
  output.unmap();

  const textureCode = `
@group(0) @binding(0) var out_tex: texture_storage_2d<rgba8unorm, write>;
@compute @workgroup_size(1) fn main() { textureStore(out_tex, vec2<i32>(0,0), vec4<f32>(0.25,0.5,0.75,1.0)); }
`;
  const textureModule = device.createShaderModule({ code: textureCode });
  const texturePipeline = device.createComputePipeline({ layout: 'auto', compute: { module: textureModule, entryPoint: 'main' } });
  const texture = device.createTexture({ size: [1, 1], format: 'rgba8unorm', usage: T.STORAGE_BINDING | T.COPY_SRC });
  const textureBind = device.createBindGroup({ layout: texturePipeline.getBindGroupLayout(0), entries: [{ binding: 0, resource: texture.createView() }] });
  const textureOutput = device.createBuffer({ size: 256, usage: B.COPY_DST | B.MAP_READ });
  const textureEncoder = device.createCommandEncoder();
  const texturePass = textureEncoder.beginComputePass();
  texturePass.setPipeline(texturePipeline);
  texturePass.setBindGroup(0, textureBind);
  texturePass.dispatchWorkgroups(1);
  texturePass.end();
  textureEncoder.copyTextureToBuffer({ texture }, { buffer: textureOutput, bytesPerRow: 256, rowsPerImage: 1 }, [1, 1, 1]);
  device.queue.submit([textureEncoder.finish()]);
  await textureOutput.mapAsync(M.READ);
  receipt.textureReadback = Array.from(new Uint8Array(textureOutput.getMappedRange()).slice(0, 4));
  textureOutput.unmap();
  device.destroy();

  receipt.expectedCompute = 5;
  receipt.expectedTexture = [64, 128, 191, 255];
  receipt.status = (receipt.computeResult === 5 && receipt.textureReadback.join(',') === '64,128,191,255') ? 'VERIFIED_SESSION_SPECIFIC' : 'PARTIAL';
  receipt.limits = 'Software SwiftShader Vulkan through Node Dawn bindings; not a hardware GPU, not browser navigator.gpu, not a WebKit/Firefox engine; session-specific LD_LIBRARY_PATH / VK_ICD_FILENAMES.';
} catch (error) {
  receipt.status = 'BLOCKED';
  receipt.error = String(error && error.stack || error);
}
writeFileSync(OUT, JSON.stringify(receipt, null, 2) + '\n');
console.log(JSON.stringify(receipt));
process.exit(receipt.status === 'BLOCKED' ? 1 : 0);
