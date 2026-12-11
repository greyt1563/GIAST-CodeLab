/**
 * .sb3 validation. A Scratch 3 project file is a ZIP that contains project.json
 * with "targets" (sprites and the Stage) and "meta". We check this before we
 * replace anything in the editor, so a wrong file never wipes a student's work.
 */
import JSZip from 'jszip';

export const MAX_SB3_BYTES = 50 * 1024 * 1024;

export class Sb3Error extends Error {}

export async function validateSb3(data: ArrayBuffer, fileName = 'file'): Promise<{ sprites: number; hasStage: boolean }> {
  if (!/\.sb3$/i.test(fileName)) {
    throw new Sb3Error(`"${fileName}" is not a Scratch 3 project. Choose a file that ends in .sb3.`);
  }
  if (data.byteLength === 0) throw new Sb3Error('This file is empty.');
  if (data.byteLength > MAX_SB3_BYTES) throw new Sb3Error('This file is larger than 50 MB, which is too big for a lesson project.');
  const head = new Uint8Array(data.slice(0, 4));
  if (!(head[0] === 0x50 && head[1] === 0x4b)) {
    throw new Sb3Error('This file is not a valid .sb3 (it is not a ZIP archive). It may be damaged or renamed from another file type.');
  }
  let zip: JSZip;
  try {
    zip = await JSZip.loadAsync(data);
  } catch {
    throw new Sb3Error('This .sb3 file is damaged and cannot be opened.');
  }
  const entry = zip.file('project.json');
  if (!entry) throw new Sb3Error('This .sb3 file has no project.json inside. It may be a Scratch 2 (.sb2) file or a different kind of ZIP.');
  let json: { targets?: { isStage?: boolean }[]; meta?: { semver?: string } };
  try {
    json = JSON.parse(await entry.async('string'));
  } catch {
    throw new Sb3Error('The project.json inside this file is not valid. The file may be damaged.');
  }
  if (!Array.isArray(json.targets) || json.targets.length === 0) throw new Sb3Error('This project has no Stage or sprites.');
  const hasStage = json.targets.some((t) => t && t.isStage);
  if (!hasStage) throw new Sb3Error('This project has no Stage, so it is not a valid Scratch 3 project.');
  if (json.meta?.semver && !String(json.meta.semver).startsWith('3.')) {
    throw new Sb3Error(`This project was saved by an unsupported Scratch version (${json.meta.semver}).`);
  }
  return { sprites: json.targets.length - 1, hasStage };
}

export function safeFileName(name: string): string {
  return name.replace(/[^a-z0-9-_ ]/gi, '').trim().replace(/\s+/g, '-').toLowerCase() || 'project';
}
