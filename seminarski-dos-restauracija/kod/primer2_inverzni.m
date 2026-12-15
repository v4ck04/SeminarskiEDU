% PRIMER 2: Direktno i pseudoinverzno filtriranje
clear; close all;
[f, PSF, g, gb] = napravi_degradaciju(1e-4);
f_bez_suma = inverzni_filtar(gb, PSF, 0);      % zamucena slika bez suma
f_sa_sumom = inverzni_filtar(g, PSF, 0);       % zamucena slika sa sumom
fprintf('Inverzni filter, bez suma: PSNR = %.2f dB\n', psnr_db(f_bez_suma, f));
fprintf('Inverzni filter, sa sumom: PSNR = %.2f dB\n', psnr_db(f_sa_sumom, f));
pragovi = [0.01 0.02 0.05 0.1 0.2 0.3 0.5];
p = zeros(size(pragovi));
for i = 1:numel(pragovi)
    p(i) = psnr_db(inverzni_filtar(g, PSF, pragovi(i)), f);
    fprintf('Pseudoinverzni filter, prag %.2f: PSNR = %.2f dB\n', ...
            pragovi(i), p(i));
end
[~, i_naj] = max(p);
f_pseudo = inverzni_filtar(g, PSF, pragovi(i_naj));
figure;
subplot(1,3,1), imshow(f_bez_suma), title('Inverzni, bez suma');
subplot(1,3,2), imshow(f_sa_sumom), title('Inverzni, sa sumom');
subplot(1,3,3), imshow(f_pseudo);
title(sprintf('Pseudoinverzni, prag %.2f', pragovi(i_naj)));
sacuvaj_sliku(f_bez_suma, 'p2_inverzni_bez_suma.png');
sacuvaj_sliku(f_sa_sumom, 'p2_inverzni_sa_sumom.png');
sacuvaj_sliku(f_pseudo, 'p2_pseudoinverzni.png');
upisi_tabelu('p2_pragovi.txt', [pragovi(:) p(:)]);
