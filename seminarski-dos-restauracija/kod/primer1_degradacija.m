% PRIMER 1: Modelovanje degradacije g = h * f + eta
clear; close all;
sigma2 = 1e-4;                                  % varijansa suma
[f, PSF, g, gb, eta] = napravi_degradaciju(sigma2);
H = psf2otf(PSF, size(f));
% odnos snage zamucene slike i suma (BSNR) u dB
BSNR = 10 * log10(var(gb(:)) / sigma2);
fprintf('Velicina slike: %d x %d, PSF: %d x %d\n', size(f), size(PSF));
fprintf('BSNR = %.2f dB, PSNR zamucene slike = %.2f dB\n', BSNR, psnr_db(g, f));
fprintf('min |H| = %.2e, udeo |H| < 0.01: %.1f %%\n', ...
        min(abs(H(:))), 100 * mean(abs(H(:)) < 0.01));
% prikaz
figure;
subplot(2,2,1), imshow(f), title('Original');
subplot(2,2,2), imshow(PSF, []), title('PSF (pomeranje)');
subplot(2,2,3), imshow(gb), title('Zamucena slika');
subplot(2,2,4), imshow(g), title('Zamucena slika sa sumom');
figure;
subplot(1,2,1), imshow(log(1 + abs(fftshift(fft2(f)))), []), title('log|F(u,v)|');
subplot(1,2,2), imshow(log(1e-3 + abs(fftshift(H))), []), title('log|H(u,v)|');
% upis rezultata
sacuvaj_sliku(f, 'p1_original.png');
sacuvaj_sliku(imresize(PSF / max(PSF(:)), 8, 'nearest'), 'p1_psf.png');
sacuvaj_sliku(gb, 'p1_zamucena.png');
sacuvaj_sliku(g, 'p1_degradirana.png');
sacuvaj_sliku(mat2gray(log(1 + abs(fftshift(fft2(f))))), 'p1_spektar_f.png');
sacuvaj_sliku(mat2gray(log(1e-3 + abs(fftshift(H)))), 'p1_spektar_h.png');
