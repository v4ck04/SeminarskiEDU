% PRIMER 5: Neravnomerno osvetljenje - globalni i lokalni prag
clear; close all;
% sinteticka slika: 64 mala kruzna objekta, osvetljenje raste sleva nadesno
[x, y] = meshgrid(1:256, 1:256);
maska = false(256);
for cy = 16:32:256
    for cx = 16:32:256
        maska = maska | ((x - cx).^2 + (y - cy).^2 <= 8^2);
    end
end
osvetljenje = 0.1 + 0.6 * x / 256;     % linearna promena osvetljenja
rng(0);
f = min(max(osvetljenje + 0.25 * double(maska) + 0.04 * randn(256), 0), 1);
% (a) globalni Otsuov prag
g1 = f > otsu_prag(f);
% (b) lokalni prag: srednja vrednost u prozoru 31 x 31
g2 = lokalni_prag(f, 31, 'srednja', 0.05);
% (c) lokalni prag sa lokalnom standardnom devijacijom i srednjom vrednoscu
g3 = lokalni_prag(f, 31, 'statistika', [3 1.1]);
% (d) kompenzacija osvetljenja otvaranjem, pa globalni Otsuov prag
pozadina = imopen(f, strel('disk', 15, 0));
fk = f - pozadina;
g4 = fk > otsu_prag(fk);
G = {g1, g2, g3, g4};
nazivi = {'globalni Otsu', 'lokalna srednja vrednost', 'lokalna statistika', ...
          'kompenzacija + Otsu'};
rez = zeros(numel(G), 2);
for i = 1:numel(G)
    greska = mean(G{i}(:) ~= maska(:)) * 100;
    [~, br] = bwlabel(bwareaopen(G{i}, 20), 8);   % bez delova manjih od 20 piksela
    rez(i, :) = [greska br];
    fprintf('%-26s greska = %5.2f %%, broj objekata = %d\n', nazivi{i}, greska, br);
    sacuvaj_sliku(G{i}, sprintf('p5_rezultat_%d.png', i));
end
upisi_tabelu('p5_rezultati.txt', rez);
sacuvaj_sliku(f, 'p5_original.png');
sacuvaj_sliku(pozadina, 'p5_pozadina.png');
