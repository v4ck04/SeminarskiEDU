% PRIMER 5: Lucy-Richardson algoritam
clear; close all;
[f, PSF, g] = napravi_degradaciju(1e-4);
N = 300;
[~, psnr_k] = lucy_richardson(g, PSF, N, f);
[p_naj, k_naj] = max(psnr_k);
fprintf('Najbolji PSNR = %.2f dB posle %d iteracija\n', p_naj, k_naj);
for k = [10 50 100 300]
    fprintf('Posle %3d iteracija: PSNR = %.2f dB\n', k, psnr_k(k));
end
f10  = lucy_richardson(g, PSF, 10);
f_naj = lucy_richardson(g, PSF, k_naj);
f300 = lucy_richardson(g, PSF, 300);
fprintf('SSIM: 10 it. %.3f, najbolje %.3f, 300 it. %.3f\n', ...
        ssim_mera(f10, f), ssim_mera(f_naj, f), ssim_mera(f300, f));
figure; plot(1:N, psnr_k, 'b-', 'LineWidth', 1.5); grid on;
xlabel('broj iteracija'); ylabel('PSNR [dB]'); title('Lucy-Richardson');
figure;
subplot(1,3,1), imshow(f10), title('10 iteracija');
subplot(1,3,2), imshow(f_naj), title(sprintf('%d iteracija', k_naj));
subplot(1,3,3), imshow(f300), title('300 iteracija');
upisi_tabelu('p5_psnr_iter.txt', [(1:N)' psnr_k]);
sacuvaj_sliku(f10, 'p5_lr_10.png');
sacuvaj_sliku(f_naj, 'p5_lr_najbolje.png');
sacuvaj_sliku(f300, 'p5_lr_300.png');
