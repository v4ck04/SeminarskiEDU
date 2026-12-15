% PRIMER 7: Razdvajanje objekata koji se dodiruju (rastojanje + watershed)
clear; close all;
% (a) sinteticka binarna slika sa sedam krugova koji se preklapaju
[x, y] = meshgrid(1:256, 1:256);
centri = [70 70; 115 85; 180 60; 200 105; 80 170; 125 190; 190 190];
r = [35 30 32 28 38 30 40];
BW = false(256);
for k = 1:size(centri, 1)
    BW = BW | ((x - centri(k, 1)).^2 + (y - centri(k, 2)).^2 <= r(k)^2);
end
[~, n_komp] = bwlabel(BW, 8);
L0 = watershed_rastojanje(BW, 0);     % bez H-minimum transformacije
L = watershed_rastojanje(BW, 1);
n0 = numel(unique(L0(L0 > 0)));
n_ws = numel(unique(L(L > 0)));
fprintf('Krugovi: %d povezanih komponenti\n', n_komp);
fprintf('Watershed: h = 0 daje %d regiona, h = 1 daje %d regiona\n', n0, n_ws);
D = bwdist(~BW);
sacuvaj_sliku(BW, 'p7_krugovi.png');
sacuvaj_sliku(D / max(D(:)), 'p7_rastojanje.png');
rng(0);                                % ponovljiv raspored boja
sacuvaj_sliku(label2rgb(L0, 'jet', 'k', 'shuffle'), 'p7_krugovi_ws0.png');
sacuvaj_sliku(label2rgb(L, 'jet', 'k', 'shuffle'), 'p7_krugovi_ws.png');
sacuvaj_sliku(BW & ~(L > 0), 'p7_linije.png');
% (b) jezgra celija na fluorescentnoj slici
f = im2double(imread('mitoza.png'));
BWc = f > otsu_prag(f);
BWc = bwareaopen(imfill(BWc, 'holes'), 20);
[~, n_c] = bwlabel(BWc, 8);
hniz = [0 0.5 1 2 3];
rez = [0 n_c];
for h = hniz
    Lc = watershed_rastojanje(BWc, h);
    n = numel(unique(Lc(Lc > 0)));
    rez = [rez; h n];
    fprintf('Jezgra: h = %.1f, broj regiona = %d\n', h, n);
end
fprintf('Jezgra: bez watershed-a %d povezanih komponenti\n', n_c);
upisi_tabelu('p7_jezgra.txt', rez);
Lc = watershed_rastojanje(BWc, 1);
sacuvaj_sliku(f, 'p7_mitoza.png');
sacuvaj_sliku(BWc, 'p7_mitoza_otsu.png');
sacuvaj_sliku(label2rgb(Lc, 'jet', 'k', 'shuffle'), 'p7_mitoza_ws.png');
