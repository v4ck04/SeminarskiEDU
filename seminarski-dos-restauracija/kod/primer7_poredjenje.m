% PRIMER 7: Poredjenje metoda za dva nivoa suma
clear; close all;
nivoi = [1e-4 1e-3];
metode = {'Pseudoinverzni filter', 'Vajner, K iz nA/fA', 'Vajner, najbolje K', ...
          'Vajner, poznati spektri', 'Tihonov (L = I)', 'CLS, iterativno gama', ...
          'Lucy-Richardson', 'TV (ADMM)'};
rez = zeros(numel(metode), 2 * numel(nivoi));
for n = 1:numel(nivoi)
    s2 = nivoi(n);
    [f, PSF, g, gb, eta] = napravi_degradaciju(s2);
    fprintf('\nsigma^2 = %.0e, PSNR degradirane slike = %.2f dB\n', ...
            s2, psnr_db(g, f));
    R = cell(numel(metode), 1);
    % pseudoinverzni: najbolji prag iz skupa
    pr = [0.05 0.1 0.2 0.3];
    pp = arrayfun(@(t) psnr_db(inverzni_filtar(g, PSF, t), f), pr);
    [~, k] = max(pp);  R{1} = inverzni_filtar(g, PSF, pr(k));
    % Vajner
    Sn = abs(fft2(eta)).^2;  Sf = abs(fft2(f)).^2;
    R{2} = vajner_filtar(g, PSF, mean(Sn(:)) / mean(Sf(:)));
    Kn = logspace(-6, 0, 61);
    pK = arrayfun(@(K) psnr_db(vajner_filtar(g, PSF, K), f), Kn);
    [~, k] = max(pK);  R{3} = vajner_filtar(g, PSF, Kn(k));
    R{4} = vajner_filtar(g, PSF, Sn ./ Sf);
    % Tihonov nultog reda: najbolje gama
    gn = logspace(-5, 1, 61);
    pg = arrayfun(@(a) psnr_db(regularizovani_filtar(g, PSF, a, 'identitet'), ...
                               f), gn);
    [~, k] = max(pg);  R{5} = regularizovani_filtar(g, PSF, gn(k), 'identitet');
    % CLS sa iterativnim izborom gama (koristi samo varijansu suma)
    R{6} = cls_iterativno(g, PSF, numel(g) * s2);
    % Lucy-Richardson: iteracija sa najvecim PSNR
    [~, pk] = lucy_richardson(g, PSF, 200, f);  [~, k] = max(pk);
    R{7} = lucy_richardson(g, PSF, k);
    % TV: najbolje lambda iz skupa
    lt = [2e-4 5e-4 1e-3 2e-3 5e-3];
    pt = arrayfun(@(l) psnr_db(tv_admm(g, PSF, l), f), lt);
    [~, k] = max(pt);  R{8} = tv_admm(g, PSF, lt(k));
    for m = 1:numel(metode)
        rez(m, 2*n-1) = psnr_db(R{m}, f);
        rez(m, 2*n)   = ssim_mera(R{m}, f);
        fprintf('%-26s PSNR = %6.2f dB  SSIM = %.3f\n', ...
                metode{m}, rez(m, 2*n-1), rez(m, 2*n));
    end
    if n == 2
        sacuvaj_sliku(g, 'p7_degradirana_jak_sum.png');
        sacuvaj_sliku(R{3}, 'p7_vajner_jak_sum.png');
        sacuvaj_sliku(R{6}, 'p7_cls_jak_sum.png');
        sacuvaj_sliku(R{8}, 'p7_tv_jak_sum.png');
    end
end
upisi_tabelu('p7_poredjenje.txt', rez);
