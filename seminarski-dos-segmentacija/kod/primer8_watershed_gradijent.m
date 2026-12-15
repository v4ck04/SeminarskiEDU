% PRIMER 8: Watershed na gradijentu i watershed kontrolisan markerima
clear; close all;
f = im2double(imread('novcici.png'));
% (a) watershed neposredno na intenzitetu gradijenta
g = sobel_gradijent(f);
L1 = watershed(g);
% (b) gradijent zagladjene slike
fs = imfilter(f, fspecial('gaussian', 9, 2), 'replicate');
gs = sobel_gradijent(fs);
L2 = watershed(gs);
% (c) potiskivanje plitkih minimuma H-minimum transformacijom
L3 = watershed(imhmin(gs, 0.1));
% (d) markeri: unutrasnji iz transformacije rastojanja, spoljasnji izmedju njih
fk = f - imopen(f, strel('disk', 35, 0));      % kompenzacija osvetljenja
BW = bwareaopen(imfill(fk > otsu_prag(fk), 'holes'), 100);
unutrasnji = imextendedmax(bwdist(~BW), 3);    % h = 3 piksela
Lm = watershed(bwdist(unutrasnji));
spoljasnji = (Lm == 0);
gm = imimposemin(gs, unutrasnji | spoljasnji);
L4 = watershed(gm);
novcici = unique(L4(unutrasnji));
novcici = novcici(novcici > 0);
[~, n_unutr] = bwlabel(unutrasnji, 8);
n = [max(L1(:)) max(L2(:)) max(L3(:)) max(L4(:))];
fprintf('Broj regiona: gradijent %d, zagladjeno %d, imhmin %d, markeri %d\n', n);
fprintf('Unutrasnjih markera: %d, regiona novcica: %d\n', n_unutr, numel(novcici));
upisi_tabelu('p8_regioni.txt', [n n_unutr numel(novcici)]);
% prikaz granica preko originalne slike
granice = (L4 == 0);
R = f;  G = f;  B = f;
R(granice) = 1;  G(granice) = 0;  B(granice) = 0;
sacuvaj_sliku(cat(3, R, G, B), 'p8_granice.png');
sacuvaj_sliku(g / max(g(:)), 'p8_gradijent.png');
sacuvaj_sliku(L1 == 0, 'p8_ws_gradijent.png');
sacuvaj_sliku(L2 == 0, 'p8_ws_zagladjeno.png');
sacuvaj_sliku(L3 == 0, 'p8_ws_hmin.png');
M = cat(3, f, f, f);
M(:, :, 2) = max(M(:, :, 2), double(unutrasnji));
M(:, :, 1) = max(M(:, :, 1), double(spoljasnji));
sacuvaj_sliku(M, 'p8_markeri.png');
