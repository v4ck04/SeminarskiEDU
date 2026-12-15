% PRIMER 3: Globalni prag - iterativni algoritam i Otsuova metoda
clear; close all;
f = im2double(imread('novcici.png'));
[T_it, br_iter] = globalni_prag(f, 1e-3);
[T_otsu, eta] = otsu_prag(f);
T_gt = graythresh(f);                  % ugradjena funkcija (Otsu)
fprintf('Iterativni prag: T = %.4f (%.1f), %d iteracija\n', ...
        T_it, 255 * T_it, br_iter);
fprintf('Otsu (sopstveni): T = %.4f (%.0f), eta = %.3f\n', ...
        T_otsu, 255 * T_otsu, eta);
fprintf('graythresh:       T = %.4f (%.0f)\n', T_gt, 255 * T_gt);
g_it = f > T_it;
g_otsu = f > T_otsu;
% broj objekata posle popunjavanja rupa i uklanjanja malih delova
g_ciste = bwareaopen(imfill(g_otsu, 'holes'), 50);
[~, br_obj] = bwlabel(g_ciste, 8);
[~, br_unutra] = bwlabel(imclearborder(g_ciste), 8);
fprintf('Broj objekata posle Otsuovog praga: %d, od toga %d ne dodiruje ivicu\n', ...
        br_obj, br_unutra);
h = accumarray(double(im2uint8(f(:))) + 1, 1, [256 1]);
upisi_tabelu('p3_histogram.txt', h');
upisi_tabelu('p3_pragovi.txt', [T_it br_iter T_otsu eta T_gt br_obj br_unutra]);
figure;
subplot(2,2,1), imshow(f), title('Originalna slika');
subplot(2,2,2), bar(0:255, h), hold on;
plot(255 * [T_otsu T_otsu], [0 max(h)], 'r', 'LineWidth', 1.5), title('Histogram');
subplot(2,2,3), imshow(g_it), title(sprintf('Iterativni prag %.0f', 255 * T_it));
subplot(2,2,4), imshow(g_otsu), title(sprintf('Otsu %.0f', 255 * T_otsu));
sacuvaj_sliku(f, 'p3_original.png');
sacuvaj_sliku(g_it, 'p3_iterativni.png');
sacuvaj_sliku(g_otsu, 'p3_otsu.png');
sacuvaj_sliku(g_ciste, 'p3_otsu_ociscena.png');
