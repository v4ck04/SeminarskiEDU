% PRIMER 4: Uticaj suma i zagladjivanja na Otsuov prag
clear; close all;
[~, maska] = sinteticka_slika();
f = 0.3 + 0.4 * double(maska);         % objekti 0.7, pozadina 0.3
rng(0);
fs = min(max(f + 0.2 * randn(size(f)), 0), 1);
varijante = {fs, ...
             imfilter(fs, ones(5) / 25, 'replicate'), ...
             imfilter(fs, ones(9) / 81, 'replicate'), ...
             medfilt2(fs, [5 5], 'symmetric')};
nazivi = {'bez zagladjivanja', 'usrednjavanje 5x5', 'usrednjavanje 9x9', ...
          'medijan 5x5'};
rez = zeros(numel(varijante), 3);
for i = 1:numel(varijante)
    [T, eta] = otsu_prag(varijante{i});
    g = varijante{i} > T;
    greska = mean(g(:) ~= maska(:)) * 100;      % procenat pogresno klasifikovanih
    rez(i, :) = [T eta greska];
    fprintf('%-20s T = %.3f, eta = %.3f, greska = %5.2f %%\n', ...
            nazivi{i}, T, eta, greska);
    sacuvaj_sliku(varijante{i}, sprintf('p4_slika_%d.png', i));
    sacuvaj_sliku(g, sprintf('p4_prag_%d.png', i));
    h = accumarray(double(im2uint8(varijante{i}(:))) + 1, 1, [256 1]);
    upisi_tabelu(sprintf('p4_histogram_%d.txt', i), h');
end
upisi_tabelu('p4_rezultati.txt', rez);
