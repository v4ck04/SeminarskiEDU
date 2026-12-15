% PRIMER 6: Regularizacija totalnom varijacijom (ADMM)
clear; close all;
[f, PSF, g] = napravi_degradaciju(1e-4);
lambde = [2e-5 5e-5 1e-4 2e-4 5e-4 1e-3 2e-3];
p = zeros(size(lambde));
for i = 1:numel(lambde)
    p(i) = psnr_db(tv_admm(g, PSF, lambde(i)), f);
    fprintf('TV, lambda = %.0e: PSNR = %.2f dB\n', lambde(i), p(i));
end
[p_naj, i_naj] = max(p);
f_tv = tv_admm(g, PSF, lambde(i_naj));
fprintf('Najbolje lambda = %.0e, PSNR = %.2f dB, SSIM = %.3f\n', ...
        lambde(i_naj), p_naj, ssim_mera(f_tv, f));
f_cls = regularizovani_filtar(g, PSF, 5e-3, 'laplasijan');
figure;
subplot(1,2,1), imshow(f_cls), title('CLS');
subplot(1,2,2), imshow(f_tv), title('TV (ADMM)');
upisi_tabelu('p6_psnr_lambda.txt', [lambde(:) p(:)]);
sacuvaj_sliku(f_tv, 'p6_tv.png');
sacuvaj_sliku(tv_admm(g, PSF, lambde(end)), 'p6_tv_veliko.png');
