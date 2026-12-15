% PRIMER 3: Vajnerov filter
clear; close all;
sigma2 = 1e-4;
[f, PSF, g, gb, eta] = napravi_degradaciju(sigma2);
% (a) K = 0: Vajnerov filter se svodi na inverzni filter
f0 = vajner_filtar(g, PSF, 0);
% (b) parametarski filter: K = odnos prosecnih snaga suma i slike
Sn = abs(fft2(eta)).^2;   nA = mean(Sn(:));
Sf = abs(fft2(f)).^2;     fA = mean(Sf(:));
K_proc = nA / fA;
f1 = vajner_filtar(g, PSF, K_proc);
% (b2) K iz odnosa varijansi suma i slike (bez uticaja srednje vrednosti)
K_var = sigma2 / var(f(:));
f1v = vajner_filtar(g, PSF, K_var);
% (c) Vajnerov filter sa poznatim spektrima snage suma i slike
f2 = vajner_filtar(g, PSF, Sn ./ Sf);
fprintf('K = 0:            PSNR = %6.2f dB\n', psnr_db(f0, f));
fprintf('K = nA/fA = %.2e: PSNR = %6.2f dB, SSIM = %.3f\n', ...
        K_proc, psnr_db(f1, f), ssim_mera(f1, f));
fprintf('K = s2/var(f) = %.2e: PSNR = %6.2f dB, SSIM = %.3f\n', ...
        K_var, psnr_db(f1v, f), ssim_mera(f1v, f));
fprintf('K = Sn/Sf:        PSNR = %6.2f dB, SSIM = %.3f\n', ...
        psnr_db(f2, f), ssim_mera(f2, f));
% provera: ugradjena funkcija deconvwnr daje isti rezultat
f1_tb = deconvwnr(g, PSF, K_proc);
fprintf('Najveca razlika u odnosu na deconvwnr: %.2e\n', ...
        max(abs(f1(:) - f1_tb(:))));
% (d) zavisnost kvaliteta od parametra K
Kniz = logspace(-6, -1, 51);
pK = zeros(size(Kniz));
for i = 1:numel(Kniz)
    pK(i) = psnr_db(vajner_filtar(g, PSF, Kniz(i)), f);
end
[p_naj, i_naj] = max(pK);
f_naj = vajner_filtar(g, PSF, Kniz(i_naj));
fprintf('Najbolje K = %.2e, PSNR = %.2f dB, SSIM = %.3f\n', ...
        Kniz(i_naj), p_naj, ssim_mera(f_naj, f));
sacuvaj_sliku(vajner_filtar(g, PSF, Kniz(i_naj)), 'p3_k_najbolje.png');
figure; semilogx(Kniz, pK, 'b-', 'LineWidth', 1.5); grid on;
xlabel('K'); ylabel('PSNR [dB]');
title('Vajnerov filter: PSNR u zavisnosti od K');
figure;
subplot(1,3,1), imshow(f0, []), title('K = 0');
subplot(1,3,2), imshow(f1), title('K = nA/fA');
subplot(1,3,3), imshow(f2), title('K = Sn/Sf');
sacuvaj_sliku(mat2gray(f0), 'p3_k0.png');
sacuvaj_sliku(f1, 'p3_k_procena.png');
sacuvaj_sliku(f2, 'p3_k_spektri.png');
sacuvaj_sliku(f1v, 'p3_k_varijansa.png');
upisi_tabelu('p3_psnr_k.txt', [Kniz(:) pK(:)]);
% (e) ivicni efekti: zamucenje bez kruzne pretpostavke ('replicate')
[~, ~, g_rep] = napravi_degradaciju(sigma2, 'replicate');
K_naj = Kniz(i_naj);
f_bez = vajner_filtar(g_rep, PSF, K_naj);
p = 64;                                          % prosirenje simetricnim odrazom
gp = padarray(g_rep, [p p], 'symmetric');
f_pad = vajner_filtar(gp, PSF, K_naj);
f_pad = f_pad(p+1:end-p, p+1:end-p);
fprintf('Ivice: bez prosirenja PSNR = %.2f dB, sa prosirenjem PSNR = %.2f dB\n', ...
        psnr_db(f_bez, f), psnr_db(f_pad, f));
figure;
subplot(1,2,1), imshow(f_bez), title('Bez prosirenja');
subplot(1,2,2), imshow(f_pad), title('Sa simetricnim prosirenjem');
sacuvaj_sliku(f_bez, 'p3_ivice_bez.png');
sacuvaj_sliku(f_pad, 'p3_ivice_prosirenje.png');
