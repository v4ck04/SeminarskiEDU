% PRIMER 6: Segmentacija rastom regiona
clear; close all;
f = im2double(imread('kamera.png'));
seme_kaput = [300 200];                % seme u kaputu fotografa
seme_nebo = [60 400];                  % seme na nebu
Tniz = [0.04 0.08 0.2];
rez = zeros(numel(Tniz) + 2, 3);
for i = 1:numel(Tniz)
    tic; [R, br] = rast_regiona(f, seme_kaput, Tniz(i), 'srednja'); t = toc;
    rez(i, :) = [Tniz(i) br t];
    fprintf('Kaput, srednja vrednost, T = %.2f: %6d piksela (%.1f s)\n', ...
            Tniz(i), br, t);
    sacuvaj_sliku(R, sprintf('p6_kaput_T%02d.png', round(100 * Tniz(i))));
end
[R, br] = rast_regiona(f, seme_kaput, 0.08, 'seme');
rez(4, :) = [0.08 br 0];
fprintf('Kaput, kriterijum semena, T = 0.08: %6d piksela\n', br);
sacuvaj_sliku(R, 'p6_kaput_seme.png');
[R, br] = rast_regiona(f, seme_nebo, 0.08, 'srednja');
rez(5, :) = [0.08 br 0];
fprintf('Nebo, srednja vrednost, T = 0.08: %6d piksela\n', br);
sacuvaj_sliku(R, 'p6_nebo.png');
upisi_tabelu('p6_rezultati.txt', rez);
% poredjenje: Otsuov prag ne razlikuje kaput od ostalih tamnih delova
g = f < otsu_prag(f);
[L, n] = bwlabel(g, 8);
fprintf('Otsu: tamnih piksela %d u %d povezanih komponenti\n', nnz(g), n);
sacuvaj_sliku(g, 'p6_otsu_tamno.png');
