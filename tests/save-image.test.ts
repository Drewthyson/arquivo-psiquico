import { afterEach, describe, expect, it, vi } from 'vitest';
import { saveImage } from '../src/lib/save-image';

describe('saveImage', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it('baixa o arquivo mesmo onde o navegador sabe compartilhar (Chrome e Edge no Windows)', () => {
    vi.useFakeTimers();
    const share = vi.fn(async () => {});
    const link = { href: '', download: '', click: vi.fn(), remove: vi.fn() };
    vi.stubGlobal('navigator', { canShare: () => true, share });
    vi.stubGlobal('document', { createElement: () => link, body: { appendChild: vi.fn() } });
    vi.stubGlobal('window', { setTimeout });
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:teste');
    const revoke = vi.spyOn(URL, 'revokeObjectURL').mockReturnValue();

    saveImage(new Blob(['x'], { type: 'image/png' }), 'gato.png');

    expect(share).not.toHaveBeenCalled();
    expect(link).toMatchObject({ href: 'blob:teste', download: 'gato.png' });
    expect(link.click).toHaveBeenCalledOnce();
    expect(revoke).not.toHaveBeenCalled();
    vi.runAllTimers();
    expect(revoke).toHaveBeenCalledWith('blob:teste');
  });
});
