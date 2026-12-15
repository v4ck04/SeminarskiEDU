% PRIMER 4: Regularizacione metode (Tihonov i CLS filter)
clear; close all;
sigma2 = 1e-4;
[f, PSF, g] = napravi_degradaciju(sigma2);
gamaniz = logspace(-6, 1, 57);
p_lap = zeros(size(gamaniz));  p_id = zeros(size(gamaniz));
for i = 1:numel(gamaniz)
    f_lap = regularizovani_filtar(g, PSF, gamaniz(i), 'laplasijan');
    p_lap(i) = psnr_db(f_lap, f);
    f_id = regularizovani_filtar(g, PSF, gamaniz(i), 'identitet');
    p_id(i) = psnr_db(f_id, f);
end
[pl, il] = max(p_lap);  [pi0, ii] = max(p_id);
fprintf('CLS (Laplasijan): najbolje gama = %.2e, PSNR = %.2f dB\n', ...
        gamaniz(il), pl);
fprintf('Tihonov (L = I):  najbolje gama = %.2e, PSNR = %.2f dB\n', ...
        gamaniz(ii), pi0);
upisi_tabelu('p4_psnr_gama.txt', [gamaniz(:) p_lap(:) p_id(:)]);
% izbor gama na osnovu poznate snage suma (bez poznavanja originala)
snaga_suma = numel(g) * sigma2;   % ||eta||^2 = M*N*(sigma^2 + m^2), m = 0
[f_it, gama_it] = cls_iterativno(g, PSF, snaga_suma);
fprintf('CLS, iterativni izbor: gama = %.2e, PSNR = %.2f dB, SSIM = %.3f\n', ...
        gama_it, psnr_db(f_it, f), ssim_mera(f_it, f));
% slike za premalo, najbolje i preveliko gama
f_malo  = regularizovani_filtar(g, PSF, 1e-5, 'laplasijan');
f_naj   = regularizovani_filtar(g, PSF, gamaniz(il), 'laplasijan');
f_mnogo = regularizovani_filtar(g, PSF, 1, 'laplasijan');
fprintf('CLS gama = 1e-5: %.2f dB, gama = 1: %.2f dB\n', ...
        psnr_db(f_malo, f), psnr_db(f_mnogo, f));
fprintf('SSIM: CLS najbolje %.3f, Tihonov najbolje %.3f\n', ssim_mera(f_naj, f), ...
        ssim_mera(regularizovani_filtar(g, PSF, gamaniz(ii), 'identitet'), f));
figure;
subplot(2,2,1), imshow(f_malo), title('gama = 1e-5');
subplot(2,2,2), imshow(f_naj), title('najbolje gama');
subplot(2,2,3), imshow(f_mnogo), title('gama = 1');
subplot(2,2,4), imshow(f_it), title('iterativni izbor gama');
figure; semilogx(gamaniz, p_lap, 'b-', gamaniz, p_id, 'r--', 'LineWidth', 1.5);
grid on;
legend('CLS (Laplasijan)', 'Tihonov (L = I)');
xlabel('gama'); ylabel('PSNR [dB]');
sacuvaj_sliku(f_malo, 'p4_gama_malo.png');
sacuvaj_sliku(f_naj, 'p4_gama_najbolje.png');
sacuvaj_sliku(f_mnogo, 'p4_gama_mnogo.png');
sacuvaj_sliku(f_it, 'p4_gama_iterativno.png');
